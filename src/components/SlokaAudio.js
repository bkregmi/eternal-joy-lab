import React, { useState, useEffect, useRef } from 'react';

// Global cache for synthesized base64 audio contents
const gcpAudioCache = new Map();

// Global trackers to manage singleton audio playback
let activeAudio = null;
let activeStopCallback = null;

export const stopAllAudio = () => {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
  if (activeStopCallback) {
    activeStopCallback();
    activeStopCallback = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

/**
 * Clean lines and wrap in SSML for metered Sanskrit recitations
 */
const convertToSSML = (text) => {
  let lines = [];
  if (Array.isArray(text)) {
    lines = text;
  } else if (typeof text === 'string') {
    lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  }

  const formattedLines = lines.map((line, index) => {
    // Escape special XML characters
    const cleanLine = line
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

    // Traditional metered chanting pauses:
    // Double danda gets longer pause, single danda gets medium pause
    let breakTime = '400ms';
    if (cleanLine.includes('॥')) {
      breakTime = '800ms';
    } else if (cleanLine.includes('।')) {
      breakTime = '550ms';
    } else if (index === lines.length - 1) {
      breakTime = '800ms';
    }

    return `${cleanLine}<break time="${breakTime}"/>`;
  });

  return `<speak><prosody rate="0.8" pitch="-1st">${formattedLines.join('\n')}</prosody></speak>`;
};

/**
 * Fetch synthesized audio from Google Cloud Text-to-Speech API
 */
const fetchGoogleTTS = async (text) => {
  const apiKey = import.meta.env.REACT_APP_GCP_TTS_KEY;
  if (!apiKey) {
    throw new Error('API key missing');
  }

  const ssmlText = convertToSSML(text);
  const cacheKey = typeof text === 'string' ? text : text.join('\n');

  if (gcpAudioCache.has(cacheKey)) {
    return gcpAudioCache.get(cacheKey);
  }

  const url = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`;

  // Try Wavenet first for premium voice quality
  const voicesToTry = ['sa-IN-Wavenet-A', 'sa-IN-Standard-A', 'sa-IN-Standard-C'];
  let lastError = null;

  for (const voiceName of voicesToTry) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { ssml: ssmlText },
          voice: {
            languageCode: 'sa-IN',
            name: voiceName
          },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate: 0.8
          }
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || `Voice ${voiceName} failed`);
      }

      const data = await response.json();
      if (data.audioContent) {
        gcpAudioCache.set(cacheKey, data.audioContent);
        return data.audioContent;
      }
    } catch (e) {
      console.warn(`TTS attempt with ${voiceName} failed:`, e.message);
      lastError = e;
    }
  }

  throw lastError || new Error('All TTS voice options failed');
};

export const SlokaAudioButton = ({ text, englishText }) => {
  const [playbackState, setPlaybackState] = useState('idle'); // idle | loading | playing
  const audioRef = useRef(null);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handlePlayClick = async () => {
    // If already playing this one, stop it
    if (playbackState === 'playing') {
      stopAllAudio();
      setPlaybackState('idle');
      return;
    }

    // Stop whatever else is playing right now
    stopAllAudio();

    const apiKey = import.meta.env.REACT_APP_GCP_TTS_KEY;

    if (apiKey) {
      // Use premium Google Cloud Text-to-Speech
      setPlaybackState('loading');
      try {
        const audioBase64 = await fetchGoogleTTS(text);
        const audioSrc = `data:audio/mp3;base64,${audioBase64}`;
        const audio = new Audio(audioSrc);
        audioRef.current = audio;

        activeAudio = audio;
        activeStopCallback = () => {
          setPlaybackState('idle');
        };

        audio.onended = () => {
          setPlaybackState('idle');
          activeAudio = null;
          activeStopCallback = null;
        };

        audio.onerror = (e) => {
          console.error("Audio playback error:", e);
          setPlaybackState('idle');
        };

        setPlaybackState('playing');
        audio.play();
      } catch (err) {
        console.error("Google TTS failed:", err);
        setPlaybackState('idle');
        alert("Google TTS failed. Attempting browser speech fallback...");
        runBrowserSpeechFallback();
      }
    } else {
      // Use browser SpeechSynthesis fallback
      runBrowserSpeechFallback();
    }
  };

  const runBrowserSpeechFallback = () => {
    if (!('speechSynthesis' in window)) {
      alert("Text-to-Speech is not supported in this browser.");
      return;
    }

    setPlaybackState('playing');

    // Fetch voices
    let voices = window.speechSynthesis.getVoices();

    const speakWithBestVoice = () => {
      // Search for Sanskrit or Hindi voices
      const saVoice = voices.find(v => v.lang.toLowerCase() === 'sa-in' || v.lang.toLowerCase().includes('sanskrit') || v.lang.toLowerCase().startsWith('sa'));
      const hiVoice = voices.find(v => v.lang.toLowerCase() === 'hi-in' || v.lang.toLowerCase().includes('hindi') || v.lang.toLowerCase().startsWith('hi'));

      let utteranceText = '';
      let utteranceLang = 'en-US';
      let selectedVoice = null;
      let usingTransliterationFallback = false;

      if (saVoice) {
        selectedVoice = saVoice;
        utteranceLang = saVoice.lang;
        utteranceText = Array.isArray(text) ? text.join('\n') : text;
      } else if (hiVoice) {
        selectedVoice = hiVoice;
        utteranceLang = hiVoice.lang;
        utteranceText = Array.isArray(text) ? text.join('\n') : text;
      } else {
        // If no Sanskrit/Hindi voice is installed, fall back to English transliteration with default system voice
        usingTransliterationFallback = true;
        selectedVoice = voices.find(v => v.default) || voices.find(v => v.lang.toLowerCase().startsWith('en')) || voices[0];
        utteranceLang = selectedVoice ? selectedVoice.lang : 'en-US';

        if (englishText) {
          utteranceText = Array.isArray(englishText) ? englishText.join('\n') : englishText;
        } else {
          utteranceText = Array.isArray(text) ? text.join('\n') : text;
        }
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(utteranceText);
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.lang = utteranceLang;
      // Recite slower for Sanskrit rhythm, slightly faster if reading transliterated English
      utterance.rate = usingTransliterationFallback ? 0.85 : 0.75;

      utterance.onend = () => {
        setPlaybackState('idle');
      };

      utterance.onerror = (e) => {
        console.error("Browser TTS error:", e);
        setPlaybackState('idle');
      };

      activeStopCallback = () => {
        setPlaybackState('idle');
      };

      window.speechSynthesis.speak(utterance);
    };

    if (voices.length === 0) {
      // Chrome lazy-loads voices
      const handler = () => {
        voices = window.speechSynthesis.getVoices();
        speakWithBestVoice();
        window.speechSynthesis.onvoiceschanged = null;
      };
      window.speechSynthesis.onvoiceschanged = handler;

      // Backup timeout in case voiceschanged event doesn't fire
      setTimeout(() => {
        if (voices.length === 0) {
          voices = window.speechSynthesis.getVoices();
          speakWithBestVoice();
        }
      }, 500);
    } else {
      speakWithBestVoice();
    }
  };

  return (
    <>
      <style>{`
        .sloka-audio-btn {
          background: #fffdf5;
          border: 1px solid #ff9933;
          color: #ff9933;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          box-shadow: 0 2px 5px rgba(255, 153, 51, 0.1);
          font-size: 0.9em;
          padding: 0;
        }
        .sloka-audio-btn:hover {
          background: #ff9933;
          color: #fff;
          transform: scale(1.1);
          box-shadow: 0 4px 8px rgba(255, 153, 51, 0.2);
        }
        .sloka-audio-btn:focus {
          outline: none;
        }
        .sloka-audio-btn.playing {
          background: #c92200;
          border-color: #c92200;
          color: #fff;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(201, 34, 0, 0.4); }
          70% { transform: scale(1.05); box-shadow: 0 0 0 6px rgba(201, 34, 0, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(201, 34, 0, 0); }
        }
      `}</style>
      
      <button 
        className={`sloka-audio-btn ${playbackState === 'playing' ? 'playing' : ''}`}
        onClick={handlePlayClick}
        disabled={playbackState === 'loading'}
        title={playbackState === 'playing' ? "Stop Audio" : "Listen (Sanskrit)"}
      >
        {playbackState === 'loading' ? (
          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: '12px', height: '12px' }}></span>
        ) : playbackState === 'playing' ? (
          <i className="bi bi-stop-fill"></i>
        ) : (
          <i className="bi bi-volume-up"></i>
        )}
      </button>
    </>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';

let activePlaybackStop = null;

export const stopAllAudio = () => {
  if (activePlaybackStop) {
    activePlaybackStop();
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};

const SlokaAudioButton = ({ text }) => {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const activeRef = useRef(null);
  const textToSpeak = Array.isArray(text) ? text.join(' ') : text;

  const stopPlayback = useCallback((updateState = true) => {
    const active = activeRef.current;
    if (active) {
      active.stopped = true;
      active.controller?.abort();
      active.audio?.pause();
      activeRef.current = null;
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }
    if (activePlaybackStop === stopPlayback) {
      activePlaybackStop = null;
    }
    if (updateState) setStatus('idle');
  }, []);

  useEffect(() => () => {
    if (activeRef.current) {
      stopPlayback(false);
    }
  }, [stopPlayback]);

  const play = async () => {
    stopAllAudio();
    setError('');

    const active = { stopped: false, controller: new AbortController() };
    activeRef.current = active;
    activePlaybackStop = stopPlayback;
    setStatus('loading');

    const finish = () => {
      if (active.stopped) return;
      active.stopped = true;
      activeRef.current = null;
      if (activePlaybackStop === stopPlayback) {
        activePlaybackStop = null;
      }
      setStatus('idle');
    };

    try {
      const apiKey = process.env.REACT_APP_GCP_TTS_KEY;
      if (apiKey) {
        const response = await fetch(
          `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: active.controller.signal,
            body: JSON.stringify({
              input: { text: textToSpeak },
              voice: { languageCode: 'hi-IN', name: 'hi-IN-Wavenet-A' },
              audioConfig: { audioEncoding: 'MP3' }
            })
          }
        );
        if (!response.ok) {
          const details = await response.json().catch(() => ({}));
          throw new Error(details.error?.message || `Text-to-speech request failed (${response.status}).`);
        }

        const { audioContent } = await response.json();
        if (active.stopped) return;
        const audio = new Audio(`data:audio/mp3;base64,${audioContent}`);
        active.audio = audio;
        audio.onended = finish;
        audio.onerror = () => {
          if (!active.stopped) {
            setError('Audio playback failed.');
            finish();
          }
        };
        await audio.play();
        if (!active.stopped) setStatus('playing');
        return;
      }

      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        throw new Error('Audio playback is not supported in this browser.');
      }
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'hi-IN';
      utterance.onend = finish;
      utterance.onerror = (event) => {
        if (!active.stopped) {
          setError(event.error === 'canceled' ? '' : 'Browser voice playback failed.');
          finish();
        }
      };
      active.utterance = utterance;
      setStatus('playing');
      window.speechSynthesis.speak(utterance);
    } catch (playbackError) {
      if (playbackError.name !== 'AbortError' && !active.stopped) {
        setError(playbackError.message || 'Unable to play this verse.');
        finish();
      }
    }
  };

  const handleClick = () => {
    if (status === 'playing' || status === 'loading') {
      stopPlayback();
    } else if (textToSpeak) {
      play();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!textToSpeak}
      aria-label={status === 'playing' || status === 'loading' ? 'Stop verse audio' : 'Play verse audio'}
      title={error || (status === 'loading' ? 'Loading audio' : status === 'playing' ? 'Stop audio' : 'Play audio')}
      style={{
        position: 'relative',
        border: 'none',
        borderRadius: '50%',
        width: '32px',
        height: '32px',
        background: '#ff9933',
        color: '#fff',
        cursor: textToSpeak ? 'pointer' : 'default',
        fontSize: '16px'
      }}
    >
      {status === 'playing' ? '■' : status === 'loading' ? '…' : '▶'}
      {error && (
        <span
          role="alert"
          style={{
            position: 'absolute',
            top: '36px',
            right: 0,
            width: '220px',
            padding: '6px',
            background: '#fff',
            color: '#b00020',
            border: '1px solid #b00020',
            borderRadius: '4px',
            fontSize: '12px',
            textAlign: 'left'
          }}
        >
          {error}
        </span>
      )}
    </button>
  );
};

export { SlokaAudioButton };
export default SlokaAudioButton;

import React, { useState, useEffect } from 'react';
import './PrayerViewer.css';
import { SlokaAudioButton, stopAllAudio } from './SlokaAudio';

const SlokaViewer = ({ data, pageTitle, headerAction }) => {
  const [visibility, setVisibility] = useState({
    sanskrit: true,
    english: false,
    meaning: false
  });
  const [showKeyWarning, setShowKeyWarning] = useState(true);

  useEffect(() => {
    if (pageTitle) document.title = pageTitle;
    
    // Stop all audio playback when page or data changes
    return () => {
      stopAllAudio();
    };
  }, [pageTitle, data]);

  if (!data || data.length === 0) {
    return <div className="whiteBG" style={{ padding: '20px' }}>No verses available.</div>;
  }

  const toggleVisibility = (key) => {
    setVisibility(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const pageStyle = {
    backgroundColor: '#fcfaf5',
    padding: '5px',
    minHeight: '100vh'
  };

  const controlSectionStyle = {
    background: '#fff',
    padding: '5px 10px',
    borderRadius: '12px',
    marginBottom: '5px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    display: 'flex',
    justifyContent: 'center',
    gap: '30px',
    border: '1px solid #f0e6d2'
  };

  const checkboxStyle = {
    cursor: 'pointer',
    fontWeight: 'normal',
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '1.1em',
    color: '#555',
    margin: 0
  };

  return (
    <div className="sloka-viewer-page" style={pageStyle}>
      <div className="container-fluid" style={{ padding: '0 15px' }}>
        <div className="row">
          <div className={`col-12 ${headerAction ? '' : 'text-center'}`} style={{ marginBottom: '5px' }}>
            <div className={headerAction ? 'd-flex flex-column flex-md-row align-items-center justify-content-md-between gap-2' : undefined}>
              <h1 className={headerAction ? 'text-center text-md-start' : undefined} style={{ color: '#c92200', fontSize: '2em', fontFamily: "'Georgia', serif", fontWeight: 'bold', marginTop: '5px', marginBottom: headerAction ? 0 : undefined }}>
                {pageTitle}
              </h1>
              {headerAction && <div style={{ width: '100%', maxWidth: '280px' }}>{headerAction}</div>}
            </div>
            <div className={headerAction ? 'text-center text-md-start' : undefined}>
              <div style={{ width: '80px', height: '3px', background: '#ff9933', margin: headerAction ? '5px 0' : '5px auto' }}></div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-12">
            <div className="controls" style={controlSectionStyle}>
                <label style={checkboxStyle}>
                  <input type="checkbox" style={{ marginRight: '5px' }} checked={visibility.sanskrit} onChange={() => toggleVisibility('sanskrit')} />
                  Sanskrit
                </label>
                <label style={checkboxStyle}>
                  <input type="checkbox" style={{ marginRight: '8px' }} checked={visibility.english} onChange={() => toggleVisibility('english')} />
                  Transliteration
                </label>
                <label style={checkboxStyle}>
                  <input type="checkbox" style={{ marginRight: '8px' }} checked={visibility.meaning} onChange={() => toggleVisibility('meaning')} />
                  Meaning
                </label>
              </div>

            {showKeyWarning && !process.env.REACT_APP_GCP_TTS_KEY && (
              <div className="alert alert-info alert-dismissible fade show text-center" role="alert" style={{ fontSize: '0.85em', margin: '0 0 12px 0', borderRadius: '12px', background: '#eef7fc', border: '1px solid #bce1f4', color: '#1d6f8a', position: 'relative' }}>
                <i className="bi bi-info-circle-fill me-2"></i>
                <strong>Premium Audio:</strong> To enable high-quality metered Sanskrit chanting, add your Google Cloud API key to your <code>.env</code> file. Currently falling back to browser voice.
                <button type="button" className="btn-close" onClick={() => setShowKeyWarning(false)} aria-label="Close" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', fontSize: '1.2em', color: '#1d6f8a', cursor: 'pointer', lineHeight: 1 }}><i className="bi bi-x"></i></button>
              </div>
            )}

            {data.map((item, index) => (
              <article key={item.title || index} className="prayer-item" style={{ marginBottom: '10px', border: 'none' }}>
                <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #ff9933', paddingBottom: '3px', marginBottom: '8px', fontFamily: "'Georgia', serif", fontWeight: 'bold', fontSize: '1.5em' }}>
                  {item.title}
                </h2>
                {item.slokas.map((sloka, sIdx) => (
                  <div key={`${item.title}-sloka-${sloka.id}-${sIdx}`} className="sloka-container" style={{ 
                    background: '#fff',
                    padding: '8px 45px 8px 15px', // Added padding on the right to prevent overlap with audio button
                    borderRadius: '15px',
                    marginBottom: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
                    fontFamily: "'Georgia', serif",
                    border: 'none', // Removed the internal border
                    borderLeft: '6px solid #ff9933', // Reinstated saffron border
                    position: 'relative'
                  }}>
                    {sloka.sanskrit && (
                      <div style={{ position: 'absolute', top: '8px', right: '12px', zIndex: 10 }}>
                        <SlokaAudioButton text={sloka.sanskrit} englishText={sloka.english} />
                      </div>
                    )}
                    {visibility.sanskrit && sloka.sanskrit && (
                      <div className="sanskrit" style={{ fontSize: '1.1em', color: '#c92200', textAlign: 'center', marginBottom: '3px', lineHeight: '1.4', fontWeight: 'bold' }}>
                        {sloka.sanskrit.map((line, idx) => (
                          <p key={idx} style={{ margin: '1px 0', fontSize: '1.1em' }}>{line}</p>
                        ))}
                      </div>
                    )}
                    {visibility.english && sloka.english && (
                      <div className="english" style={{ fontStyle: 'italic', textAlign: 'center', color: '#7f8c8d', marginBottom: '3px', fontSize: '1.0em' }}>
                        {sloka.english.map((line, idx) => (
                          <p key={idx} style={{ margin: '1px 0', fontSize: '0.95em' }}>{line}</p>
                        ))}
                      </div>
                    )}
                    {visibility.meaning && sloka.meaning && (
                      <div className="meaning" style={{ borderTop: '1px solid #eee', paddingTop: '3px', color: '#444', lineHeight: '1.4', fontSize: '0.9em' }}>
                        <p><strong style={{ color: '#c92200' }}>Meaning:</strong> {sloka.meaning}</p>
                      </div>
                    )}
                  </div>
                ))}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlokaViewer;
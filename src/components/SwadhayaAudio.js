import React, { useState } from 'react';
import AudioPlayer from './AudioPlayer';

const SwadhayaAudio = () => {
  const [activeTab, setActiveTab] = useState('gita-sanskrit');

  const scriptures = {
    'gita-sanskrit': { name: 'श्रीमद्भगवद्गीता (Srimad Bhagavad Gita)' },
    'bhagavatam': { name: 'श्रीमद्भागवतम् (Srimad Bhagavatam)' }
  };

  return (
    <div className="swadhaya-audio">
      <AudioPlayer
        category={activeTab}
        headerAction={
          <select
            className="form-select"
            aria-label="Choose a scripture audio collection"
            value={activeTab}
            onChange={(event) => setActiveTab(event.target.value)}
            style={{ width: '100%', maxWidth: '280px' }}
          >
            {Object.keys(scriptures).map((key) => (
              <option key={key} value={key}>{scriptures[key].name}</option>
            ))}
          </select>
        }
      />

      <div className="container whiteBG" style={{ margin: '20px 15px', padding: '20px', borderRadius: '15px', border: '1px solid #f0e6d2' }}>
        <p>Explore sacred scriptures through divine audio recordings and chantings.</p>
      </div>
    </div>
  );
};

export default SwadhayaAudio;
import React, { useEffect, useState, useMemo } from 'react';
import SlokaViewer from './SlokaViewer';
import gopiGeet from '../data/gopi-geet.json';
import govindaAdipurusha from '../data/govinda-adipurusha.json';
import gitaDhyanam from '../data/gita-dhyanam.json';
import gitaVerses from '../data/gita-selected-verses.json';

const ScripturePlaceholder = ({ pageTitle, headerAction }) => {
  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  return (
    <div className="container-fluid" style={{ padding: '10px 15px', backgroundColor: '#fcfaf5', minHeight: '100vh' }}>
      <div className="d-flex flex-column flex-md-row align-items-center justify-content-md-between gap-2">
        <h1 className="text-center text-md-start" style={{ color: '#c92200', fontSize: '2em', fontFamily: "'Georgia', serif", fontWeight: 'bold', margin: 0 }}>
          {pageTitle}
        </h1>
        <div style={{ width: '100%', maxWidth: '280px' }}>{headerAction}</div>
      </div>
      <div style={{ width: '80px', height: '3px', background: '#ff9933', margin: '8px 0 12px' }} />
      <p role="status" style={{ background: '#fff', borderLeft: '6px solid #ff9933', borderRadius: '12px', padding: '16px' }}>
        A suitable, reliable source for this text has not been selected yet. Content will be added here after the edition is verified.
      </p>
    </div>
  );
};

const SwadhayaVerses = () => {
  const [activeTab, setActiveTab] = useState('gita');

  const scriptures = useMemo(() => ({
    'gita': { 
      name: 'श्रीमद्भगवद्गीता (Srimad Bhagavad Gita)', 
      data: [...gitaDhyanam, ...gitaVerses /* , ...anotherGitaFile */], 
      title: 'श्रीमद्भगवद्गीता (Srimad Bhagavad Gita)' 
    },
    'bhagavatam': { 
      name: 'श्रीमद्भागवतम् (Srimad Bhagavatam)', 
      data: [...gopiGeet, ...govindaAdipurusha], 
      title: 'श्रीमद्भागवतम् (Srimad Bhagavatam)' 
    },
    'ramcharitmanas': {
      name: 'रामचरितमानस (Ramcharitmanas)',
      title: 'रामचरितमानस (Ramcharitmanas)',
      placeholder: true
    },
    'narada-bhakti-sutras': {
      name: 'नारदभक्तिसूत्राणि (Narada Bhakti Sutras)',
      title: 'नारदभक्तिसूत्राणि (Narada Bhakti Sutras)',
      placeholder: true
    },
  }), []);

  const scripture = scriptures[activeTab];
  const headerAction = (
    <select
      className="form-select"
      aria-label="Choose a scripture or book"
      value={activeTab}
      onChange={(event) => setActiveTab(event.target.value)}
      style={{ width: '100%', maxWidth: '280px' }}
    >
      {Object.keys(scriptures).map((key) => (
        <option key={key} value={key}>{scriptures[key].name}</option>
      ))}
    </select>
  );

  if (scripture.placeholder) {
    return (
      <ScripturePlaceholder
        pageTitle={scripture.title}
        headerAction={headerAction}
      />
    );
  }

  return (
    <div className="swadhaya-verses">
      <SlokaViewer
        data={scripture.data}
        pageTitle={scripture.title}
        headerAction={headerAction}
      />
    </div>
  );
};

export default SwadhayaVerses;
import React, { useState, useMemo } from 'react';
import SlokaViewer from './SlokaViewer';
import gopiGeet from '../data/gopi-geet.json';
import govindaAdipurusha from '../data/govinda-adipurusha.json';
import gitaDhyanam from '../data/gita-dhyanam.json';
import gitaVerses from '../data/gita-selected-verses.json';
import guruStotram from '../data/guru-stotram.json';
import hanumanChalisa from '../data/hanuman-chalisa.json';
import ramStuti from '../data/ram-stuti.json';
import vishnuSahasranamam from '../data/vishnu-sahasranama.json';
import gopalSahasranamam from '../data/gopal-sahastranam.json';
const SwadhayaVerses = () => {
  const [activeTab, setActiveTab] = useState('gita');

  const scriptures = useMemo(() => ({
    'gita': { 
      name: 'Bhagawat Gita', 
      data: [...gitaDhyanam, ...gitaVerses /* , ...anotherGitaFile */], 
      title: 'Srimad Bhagawat Gita Verses' 
    },
    'bhagavatam': { 
      name: 'Bhagavatam', 
      data: [...gopiGeet, ...govindaAdipurusha], 
      title: 'Srimad Bhagavatam Verses' 
    },
    'guru-stotram': {
      name: 'Guru Stotram',
      data: guruStotram,
      title: 'Shri Guru Stotram'
    },
    'hanuman-chalisa': {
      name: 'Hanuman Chalisa',
      data: [...hanumanChalisa, ...ramStuti],
      title: 'Hanuman Chalisa'
    },
    'vishnu-sahasranamam': {
      name: 'Vishnu Sahasranamam',
      data: vishnuSahasranamam,
      title: 'Vishnu Sahasranamam'
    },
    'gopal-sahasranamam': {
      name: 'Gopal  Sahasranamam',
      data: gopalSahasranamam,
      title: 'Gopal Sahasranamam'
    }
  }), []);

  return (
    <div className="swadhaya-verses">
      <SlokaViewer
        data={scriptures[activeTab].data}
        pageTitle={scriptures[activeTab].title}
        headerAction={
          <select
            className="form-select"
            aria-label="Choose a scripture"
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
    </div>
  );
};

export default SwadhayaVerses;
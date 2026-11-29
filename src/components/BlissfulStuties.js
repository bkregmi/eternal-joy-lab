import React, { useState } from 'react';
import SlokaViewer from './SlokaViewer';
import stutiesData from '../data/blissful-stuties.json';
import ramStutiData from '../data/ram-stuti.json';

const BlissfulStuties = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showRamStuti, setShowRamStuti] = useState(false);

  const handleSelectionChange = (event) => {
    if (event.target.value === 'ram-stuti') {
      setShowRamStuti(true);
      return;
    }

    setActiveIndex(Number(event.target.value));
    setShowRamStuti(false);
  };

  return (
    <div className="blissful-stuties">
      <SlokaViewer 
        data={showRamStuti ? ramStutiData : [stutiesData[activeIndex]]} 
        pageTitle={showRamStuti ? 'Ram Stuti' : stutiesData[activeIndex].title}
        headerAction={
          <select
            className="form-select"
            aria-label="Choose a stuti"
            value={showRamStuti ? 'ram-stuti' : activeIndex}
            onChange={handleSelectionChange}
            style={{ width: '100%', maxWidth: '280px' }}
          >
            {stutiesData.map((item, index) => (
              <option key={index} value={index}>{item.title}</option>
            ))}
            <option value="ram-stuti">Ram Stuti</option>
          </select>
        }
      />
    </div>
  );
};

export default BlissfulStuties;
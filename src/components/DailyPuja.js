import React, { useState } from 'react';
import dailyPujaData from '../data/daily-prayers.json';
import invocationSlokas from '../data/invokation-slokas.json';
import guruStotram from '../data/guru-stotram.json';
import hanumanChalisa from '../data/hanuman-chalisa.json';
import vishnuSahasranama from '../data/vishnu-sahasranama.json';
import gopalSahasranama from '../data/gopal-sahastranam.json';
import suryastakam from '../data/suryashtakam.json';
import SlokaViewer from './SlokaViewer';

const recitations = [
  { value: 'invocation', label: 'Invocation Slokas', data: invocationSlokas },
  { value: 'guru-stotram', label: 'Shri Guru Stotram', data: guruStotram },
  { value: 'hanuman-chalisa', label: 'Hanuman Chalisa', data: hanumanChalisa },
  { value: 'vishnu-sahasranama', label: 'Vishnu Sahasranama', data: vishnuSahasranama },
  { value: 'gopal-sahasranama', label: 'Gopal Sahasranama', data: gopalSahasranama },
  { value: 'suryastakam', label: 'Suryastakam', data: suryastakam },
];

const dailyPujaOptions = dailyPujaData.map((item, index) => ({
  value: `puja-${index}`,
  label: item.title,
  data: [item],
}));

const options = [
  {
    value: 'complete-puja',
    label: 'Complete Daily Puja',
    data: dailyPujaData,
  },
  ...dailyPujaOptions,
  ...recitations,
];

const DailyPuja = () => {
  const [selectedValue, setSelectedValue] = useState('complete-puja');
  const selectedOption = options.find((option) => option.value === selectedValue);

  const headerAction = (
    <select
      className="form-select"
      aria-label="Choose a daily puja or recitation"
      value={selectedValue}
      onChange={(event) => setSelectedValue(event.target.value)}
    >
      <optgroup label="Daily Puja">
        <option value="complete-puja">Complete Daily Puja</option>
        {dailyPujaOptions.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </optgroup>
      <optgroup label="Daily Recitations">
        {recitations.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </optgroup>
    </select>
  );

  return (
    <SlokaViewer
      data={selectedOption.data}
      pageTitle="दैनिक पुजा तथा नित्य पाठ (Daily Puja & Recitations)"
      headerAction={headerAction}
      centerHeader
    />
  );
};

export default DailyPuja;

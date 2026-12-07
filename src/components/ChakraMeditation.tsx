import React, { useState, useEffect, useCallback, useRef } from 'react';

interface Phase {
  name: string;
  max: number;
  color: string;
}

interface ChakraStep {
  name: string;
  description: string;
  cycles: number;
  phases: Phase[];
}

const bijaSteps: ChakraStep[] = [
  {
    name: 'Muladhara (Root)',
    description: 'Sanskrit: मूलाधार | Seed: LAM | Focus: Spine Base | Element: Earth. Focus on grounding stability and security.',
    cycles: 7,
    phases: [
      { name: 'Inhale', max: 4, color: '#e74c3c' },
      { name: 'Chant LAM', max: 8, color: '#c0392b' },
      { name: 'Silence', max: 4, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Svadhisthana (Sacral)',
    description: 'Sanskrit: स्वाधिष्ठान | Seed: VAM | Focus: Lower Abdomen | Element: Water. Focus on creativity, adaptability, and emotional flow.',
    cycles: 7,
    phases: [
      { name: 'Inhale', max: 4, color: '#e67e22' },
      { name: 'Chant VAM', max: 8, color: '#d35400' },
      { name: 'Silence', max: 4, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Manipura (Solar Plexus)',
    description: 'Sanskrit: मणिपूर | Seed: RAM | Focus: Upper Abdomen | Element: Fire. Focus on confidence, willpower, and inner strength.',
    cycles: 7,
    phases: [
      { name: 'Inhale', max: 4, color: '#f1c40f' },
      { name: 'Chant RAM', max: 8, color: '#d89e00' },
      { name: 'Silence', max: 4, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Anahata (Heart)',
    description: 'Sanskrit: अनाहत | Seed: YAM | Focus: Center of Chest | Element: Air. Focus on unconditional love, empathy, and compassion.',
    cycles: 7,
    phases: [
      { name: 'Inhale', max: 4, color: '#2ecc71' },
      { name: 'Chant YAM', max: 8, color: '#27ae60' },
      { name: 'Silence', max: 4, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Vishuddha (Throat)',
    description: 'Sanskrit: विशुद्ध | Seed: HAM | Focus: Throat | Element: Space. Focus on truth, creative expression, and clear communication.',
    cycles: 7,
    phases: [
      { name: 'Inhale', max: 4, color: '#3498db' },
      { name: 'Chant HAM', max: 8, color: '#2980b9' },
      { name: 'Silence', max: 4, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Ajna (Third Eye)',
    description: 'Sanskrit: आज्ञा | Seed: OM | Focus: Between Eyebrows | Element: Light. Focus on intuition, clarity, and inner wisdom.',
    cycles: 7,
    phases: [
      { name: 'Inhale', max: 4, color: '#3f51b5' },
      { name: 'Chant OM', max: 8, color: '#1a237e' },
      { name: 'Silence', max: 4, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Sahasrara (Crown)',
    description: 'Sanskrit: सहस्रार | Seed: AH / Silence | Focus: Crown | Element: Consciousness. Focus on spiritual liberation and union with the divine source.',
    cycles: 7,
    phases: [
      { name: 'Inhale', max: 4, color: '#9b59b6' },
      { name: 'Chant AH', max: 8, color: '#8e44ad' },
      { name: 'Silence', max: 4, color: '#7f8c8d' }
    ]
  }
];

const colorSteps: ChakraStep[] = [
  {
    name: 'Muladhara Visualization',
    description: 'Acknowledge the base of the spine. Visualize a warm, radiant red sphere of grounding light, rooting you deeply into the Earth.',
    cycles: 4,
    phases: [
      { name: 'Focus Base', max: 6, color: '#e74c3c' },
      { name: 'Red Light Glow', max: 12, color: '#c0392b' },
      { name: 'Merge & Rest', max: 6, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Svadhisthana Visualization',
    description: 'Acknowledge the lower abdomen. Visualize a gentle, warm orange pool of liquid light, dissolving all rigid blockages.',
    cycles: 4,
    phases: [
      { name: 'Focus Abdomen', max: 6, color: '#e67e22' },
      { name: 'Orange Light Flow', max: 12, color: '#d35400' },
      { name: 'Merge & Rest', max: 6, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Manipura Visualization',
    description: 'Acknowledge the solar plexus. Visualize a blazing yellow sun radiating intense warmth, clarity, and confidence.',
    cycles: 4,
    phases: [
      { name: 'Focus Plexus', max: 6, color: '#f1c40f' },
      { name: 'Yellow Sun Radiance', max: 12, color: '#d89e00' },
      { name: 'Merge & Rest', max: 6, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Anahata Visualization',
    description: 'Acknowledge the spiritual heart. Visualize a soft, luminous green lotus flower slowly unfurling, radiating pure love and gratitude.',
    cycles: 4,
    phases: [
      { name: 'Focus Heart', max: 6, color: '#2ecc71' },
      { name: 'Green Lotus Light', max: 12, color: '#27ae60' },
      { name: 'Merge & Rest', max: 6, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Vishuddha Visualization',
    description: 'Acknowledge the throat. Visualize a clear, pristine sky-blue space expanding outwards, freeing your expression and communication.',
    cycles: 4,
    phases: [
      { name: 'Focus Throat', max: 6, color: '#3498db' },
      { name: 'Sky-Blue Space', max: 12, color: '#2980b9' },
      { name: 'Merge & Rest', max: 6, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Ajna Visualization',
    description: 'Acknowledge the space between eyebrows. Visualize a steady, deep indigo flame glowing with absolute stillness, wisdom, and clarity.',
    cycles: 4,
    phases: [
      { name: 'Focus Eyebrows', max: 6, color: '#3f51b5' },
      { name: 'Indigo Flame Stillness', max: 12, color: '#1a237e' },
      { name: 'Merge & Rest', max: 6, color: '#7f8c8d' }
    ]
  },
  {
    name: 'Sahasrara Visualization',
    description: 'Acknowledge the top of the head. Visualize a majestic thousand-petaled violet lotus glowing with brilliant white-gold light.',
    cycles: 4,
    phases: [
      { name: 'Focus Crown', max: 6, color: '#9b59b6' },
      { name: 'Violet-White Light', max: 12, color: '#8e44ad' },
      { name: 'Merge & Rest', max: 6, color: '#7f8c8d' }
    ]
  }
];

const affirmationSteps: ChakraStep[] = [
  {
    name: 'Muladhara Affirmation',
    description: 'Affirmation: "I am safe, grounded, and deeply supported by the Earth." Contemplate on basic safety, survival, and belonging.',
    cycles: 3,
    phases: [
      { name: 'Stillness', max: 6, color: '#7f8c8d' },
      { name: 'Affirm: I am Safe', max: 18, color: '#e74c3c' }
    ]
  },
  {
    name: 'Svadhisthana Affirmation',
    description: 'Affirmation: "I flow with the rhythm of life, embracing joy and creative inspiration." Contemplate on adaptability and pleasure.',
    cycles: 3,
    phases: [
      { name: 'Stillness', max: 6, color: '#7f8c8d' },
      { name: 'Affirm: I Flow with Life', max: 18, color: '#e67e22' }
    ]
  },
  {
    name: 'Manipura Affirmation',
    description: 'Affirmation: "I am strong, courageous, and filled with divine purpose." Contemplate on personal power and self-belief.',
    cycles: 3,
    phases: [
      { name: 'Stillness', max: 6, color: '#7f8c8d' },
      { name: 'Affirm: I am Strong', max: 18, color: '#f1c40f' }
    ]
  },
  {
    name: 'Anahata Affirmation',
    description: 'Affirmation: "I am a vessel of unconditional love and endless compassion." Contemplate on devotion, healing, and empathy.',
    cycles: 3,
    phases: [
      { name: 'Stillness', max: 6, color: '#7f8c8d' },
      { name: 'Affirm: I Love Freely', max: 18, color: '#2ecc71' }
    ]
  },
  {
    name: 'Vishuddha Affirmation',
    description: 'Affirmation: "I speak my truth with clarity, kindness, and divine alignment." Contemplate on truth, creativity, and receptivity.',
    cycles: 3,
    phases: [
      { name: 'Stillness', max: 6, color: '#7f8c8d' },
      { name: 'Affirm: My Voice is True', max: 18, color: '#3498db' }
    ]
  },
  {
    name: 'Ajna Affirmation',
    description: 'Affirmation: "I trust my inner guidance and see everything with absolute clarity." Contemplate on wisdom, intuition, and clarity.',
    cycles: 3,
    phases: [
      { name: 'Stillness', max: 6, color: '#7f8c8d' },
      { name: 'Affirm: I trust my Vision', max: 18, color: '#3f51b5' }
    ]
  },
  {
    name: 'Sahasrara Affirmation',
    description: 'Affirmation: "I am one with the source of all existence, resting in eternal bliss." Contemplate on union, transcendence, and peace.',
    cycles: 3,
    phases: [
      { name: 'Stillness', max: 6, color: '#7f8c8d' },
      { name: 'Affirm: I am One', max: 18, color: '#9b59b6' }
    ]
  }
];

export default function ChakraMeditation() {
  const [isActive, setIsActive] = useState(false);
  const [exerciseType, setExerciseType] = useState('bija'); // 'bija', 'color', or 'affirmation'
  const [cycle, setCycle] = useState(1);
  const [mudraIndex, setMudraIndex] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [count, setCount] = useState(0);

  const typeScrollerRef = useRef<HTMLDivElement | null>(null);
  const stepScrollerRef = useRef<HTMLDivElement | null>(null);

  const scroll = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const getActiveList = (type: string) => {
    if (type === 'bija') return bijaSteps;
    if (type === 'color') return colorSteps;
    return affirmationSteps;
  };

  const activeData = getActiveList(exerciseType);

  const exerciseState = useRef({ phaseIndex, cycle, mudraIndex, exerciseType });
  useEffect(() => {
    exerciseState.current = { phaseIndex, cycle, mudraIndex, exerciseType };
  }, [phaseIndex, cycle, mudraIndex, exerciseType]);

  const speak = useCallback((text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }, []);

  const resetExercise = () => {
    setIsActive(false);
    setCycle(1);
    setMudraIndex(0);
    setPhaseIndex(0);
    setCount(0);
    window.speechSynthesis.cancel();
  };

  const currentPhases = activeData[mudraIndex].phases;
  const maxCycles = activeData[mudraIndex].cycles;

  const nextMudra = () => {
    if (mudraIndex < activeData.length - 1) {
      const nextIdx = mudraIndex + 1;
      setMudraIndex(nextIdx);
      setCycle(1);
      setPhaseIndex(0);
      setCount(1);
      speak(`Switching to ${activeData[nextIdx].name}`);
    } else {
      speak("This is the last step in the sequence.");
    }
  };

  useEffect(() => {
    if (isActive && count > 0) {
      const speechTimer = setTimeout(() => {
        const activePhases = activeData[mudraIndex].phases;
        if (count === 1) {
          speak(`${activePhases[phaseIndex].name}. 1`);
        } else {
          speak(count.toString());
        }
      }, 500);

      return () => clearTimeout(speechTimer);
    }
  }, [count, phaseIndex, isActive, speak, exerciseType, mudraIndex, activeData]);

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isActive) {
      timer = setInterval(() => {
        setCount((prevCount) => {
          let nextCount = prevCount + 1;
          const { phaseIndex: currentPhaseIdx, cycle: currentCycle, mudraIndex: currentMudraIdx, exerciseType: currentType } = exerciseState.current;
          const activeList = getActiveList(currentType);
          const activePhases = activeList[currentMudraIdx].phases;
          const currentMaxCycles = activeList[currentMudraIdx].cycles;
          let currentMax = activePhases[currentPhaseIdx].max;

          if (nextCount > currentMax) {
            nextCount = 1;
            const nextPhase = currentPhaseIdx + 1;

            if (nextPhase >= activePhases.length) {
              setPhaseIndex(0);
              if (currentCycle >= currentMaxCycles) {
                if (currentMudraIdx >= activeList.length - 1) {
                  setIsActive(false);
                  speak("All meditations complete. Relax.");
                  return 0;
                } else {
                  setMudraIndex(m => m + 1);
                  setCycle(1);
                  const nextName = activeList[currentMudraIdx + 1].name;
                  speak(`Switching to ${nextName}.`);
                }
              } else {
                setCycle((c) => c + 1);
              }
            } else {
              setPhaseIndex(nextPhase);
            }
          }
          
          return nextCount;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive]);

  return (
    <div className="chakra-meditation-page" style={{ backgroundColor: '#fcfaf5', minHeight: '100vh', padding: '20px 0' }}>
      <style>{`
        .timer-circle {
          width: 220px;
          height: 220px;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          margin: 30px auto;
          transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          border: 8px solid rgba(255,255,255,0.3);
        }
        .phase-indicator {
          display: inline-block;
          padding: 5px 15px;
          margin: 5px;
          border-radius: 15px;
          font-size: 0.9em;
          background: #fff;
          color: #777;
          border: 1px solid #eee;
          transition: all 0.3s;
        }
        .phase-indicator.active {
          transform: scale(1.1);
        }
        .p-btn { border-radius: 25px; padding: 10px 25px; font-weight: bold; transition: all 0.3s; text-transform: uppercase; letter-spacing: 1px; }
        .p-btn:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
      `}</style>
      <div className="row">
        <div className="col-md-8 offset-md-2">
          <section className="whiteBG" style={{ padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
            
            {/* Horizontal Scrolling for Category Selection */}
            <div className="section-selector-container" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              marginBottom: '30px',
              background: '#fff',
              padding: '10px',
              borderRadius: '15px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              border: '1px solid #f0e6d2'
            }}>
              <button className="btn btn-secondary" onClick={() => scroll(typeScrollerRef, 'left')} style={{ borderRadius: '50%', width: '30px', height: '30px', padding: 0 }}>&lt;</button>
              <div ref={typeScrollerRef} style={{ 
                display: 'flex', 
                overflowX: 'auto', 
                whiteSpace: 'nowrap', 
                flex: 1, 
                margin: '0 10px',
                msOverflowStyle: 'none',
                scrollbarWidth: 'none'
              }}>
                <style>{`div::-webkit-scrollbar { display: none; }`}</style>
                <button 
                  className={`btn p-btn ${exerciseType === 'bija' ? 'btn-primary' : 'btn-secondary'}`} 
                  onClick={() => { resetExercise(); setExerciseType('bija'); }}
                  style={{ 
                    marginRight: '10px', 
                    flexShrink: 0,
                    backgroundColor: exerciseType === 'bija' ? '#ff9933' : '#fff',
                    borderColor: '#ff9933',
                    color: exerciseType === 'bija' ? '#fff' : '#ff9933'
                  }}
                >Bija Chanting</button>
                <button 
                  className={`btn p-btn ${exerciseType === 'color' ? 'btn-primary' : 'btn-secondary'}`} 
                  onClick={() => { resetExercise(); setExerciseType('color'); }}
                  style={{ 
                    marginRight: '10px', 
                    flexShrink: 0,
                    backgroundColor: exerciseType === 'color' ? '#ff9933' : '#fff',
                    borderColor: '#ff9933',
                    color: exerciseType === 'color' ? '#fff' : '#ff9933'
                  }}
                >Color Visualization</button>
                <button 
                  className={`btn p-btn ${exerciseType === 'affirmation' ? 'btn-primary' : 'btn-secondary'}`} 
                  onClick={() => { resetExercise(); setExerciseType('affirmation'); }}
                  style={{ 
                    marginRight: '10px', 
                    flexShrink: 0,
                    backgroundColor: exerciseType === 'affirmation' ? '#ff9933' : '#fff',
                    borderColor: '#ff9933',
                    color: exerciseType === 'affirmation' ? '#fff' : '#ff9933'
                  }}
                >Sacred Affirmation</button>
              </div>
              <button className="btn btn-secondary" onClick={() => scroll(typeScrollerRef, 'right')} style={{ borderRadius: '50%', width: '30px', height: '30px', padding: 0 }}>&gt;</button>
            </div>

            {/* Horizontal Scrolling for Individual Chakra Selection */}
            <div className="step-selector-container" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              marginBottom: '20px',
              background: '#fcfaf5',
              padding: '5px',
              borderRadius: '15px'
            }}>
              <button className="btn btn-link btn-sm" onClick={() => scroll(stepScrollerRef, 'left')}>&lt;</button>
              <div ref={stepScrollerRef} style={{ 
                display: 'flex', 
                overflowX: 'auto', 
                whiteSpace: 'nowrap', 
                flex: 1, 
                margin: '0 10px',
                msOverflowStyle: 'none',
                scrollbarWidth: 'none'
              }}>
                {activeData.map((step, idx) => (
                  <button
                    key={idx}
                    className={`btn btn-sm ${mudraIndex === idx ? 'btn-info' : 'btn-link'}`}
                    style={{ 
                      borderRadius: '12px', 
                      padding: '4px 15px',
                      marginRight: '8px',
                      flexShrink: 0,
                      backgroundColor: mudraIndex === idx ? '#5bc0de' : 'transparent',
                      color: mudraIndex === idx ? '#fff' : '#888'
                    }}
                    onClick={() => { resetExercise(); setMudraIndex(idx); }}
                  >
                    {step.name}
                  </button>
                ))}
              </div>
              <button className="btn btn-link btn-sm" onClick={() => scroll(stepScrollerRef, 'right')}>&gt;</button>
            </div>

            <h2 className="text-center" style={{ color: '#c92200', fontFamily: "'Georgia', serif", fontWeight: 'bold', marginBottom: '25px' }}>
              {exerciseType === 'bija' ? 'Bija Mantra Chanting' : exerciseType === 'color' ? 'Color Visualization' : 'Sacred Affirmation'}
            </h2>
            
            <div className="mudra-info" style={{ 
              marginBottom: '30px', 
              padding: '20px', 
              borderLeft: `6px solid ${currentPhases[phaseIndex]?.color || '#ff9933'}`, 
              backgroundColor: '#fffdfa',
              borderRadius: '0 15px 15px 0'
            }}>
              <h4 style={{ color: currentPhases[phaseIndex]?.color || '#ff9933', marginTop: 0, fontWeight: 'bold' }}>{activeData[mudraIndex].name}</h4>
              <p style={{ fontSize: '1.1em', color: '#555', lineHeight: '1.6', margin: 0 }}>{activeData[mudraIndex].description}</p>
            </div>

            <div className={`timer-circle ${isActive ? 'active' : ''}`} style={{ backgroundColor: isActive ? currentPhases[phaseIndex].color : '#f5f5f5' }}>
              <h1 style={{ fontSize: '5em', margin: '0', color: isActive ? 'white' : '#ccc', fontWeight: 'bold' }}>
                {isActive ? count : '🕉️'}
              </h1>
              <h3 style={{ margin: '5px 0 0 0', color: isActive ? 'white' : '#999', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '1.2em' }}>
                {isActive ? currentPhases[phaseIndex].name : 'Begin'}
              </h3>
            </div>

            <div className="text-center" style={{ marginBottom: '25px' }}>
              {currentPhases.map((p, idx) => (
                <span 
                  key={idx} 
                  className={`phase-indicator ${isActive && phaseIndex === idx ? 'active' : ''}`}
                  style={isActive && phaseIndex === idx ? {
                    backgroundColor: p.color,
                    borderColor: p.color,
                    color: '#fff',
                    transform: 'scale(1.1)'
                  } : undefined}
                >
                  {p.name} ({p.max}s)
                </span>
              ))}
              <div style={{ marginTop: '15px', color: '#888', fontSize: '1.1em' }}>
                <strong>Cycle Progress: {cycle} of {maxCycles}</strong>
              </div>
            </div>

            <div className="controls" style={{ marginTop: '20px', textAlign: 'center' }}>
              {!isActive ? (
                <button className="btn btn-success btn-lg p-btn" style={{ backgroundColor: currentPhases[0]?.color || '#ff9933', borderColor: currentPhases[0]?.color || '#ff9933' }} onClick={() => {
                    setCount(1);
                    setIsActive(true);
                    speak(`Starting ${activeData[mudraIndex].name}`);
                  }}
                >
                  Start Meditation
                </button>
              ) : (
                <button className="btn btn-danger btn-lg p-btn" onClick={resetExercise}>Stop</button>
              )}
              {isActive && mudraIndex < activeData.length - 1 && (
                <button className="btn btn-info btn-lg p-btn" style={{ marginLeft: '10px' }} onClick={nextMudra}>
                  Next Chakra
                </button>
              )}
              <button className="btn btn-secondary btn-lg p-btn" style={{ marginLeft: '10px' }} onClick={resetExercise}>Reset</button>
            </div>
            
            <p className="text-center" style={{ marginTop: '30px', color: '#bbb', fontStyle: 'italic' }}>
              Keep your spine erect and eyes closed for maximum benefit.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

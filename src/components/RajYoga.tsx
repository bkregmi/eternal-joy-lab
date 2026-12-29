import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Compass, Info, MessageCircle, Sparkles } from 'lucide-react';
import Yogasana from './Yogasana';
import Pranayama from './Pranayama';
import ClassicChakraMeditation from './ChakraMeditation';
import ChakraMap from './chakra/ChakraMap';
import ChakraDetails from './chakra/ChakraDetails';
import ChakraSoundPlayer from './chakra/ChakraSoundPlayer';
import ChakraAwakeningMeditation from './chakra/ChakraAwakeningMeditation';
import PranayamaGuide from './chakra/PranayamaGuide';
import SadhanaChat from './chakra/SadhanaChat';
import { CHAKRAS_DATA } from '../data/chakras';
import './RajYoga.css';

export type RajYogaTab = 'yogasana' | 'pranayama' | 'insights' | 'meditation' | 'classic' | 'nadi-shuddhi' | 'dialogue';

interface RajYogaProps {
  initialTab?: RajYogaTab;
}

export default function RajYoga({ initialTab = 'insights' }: RajYogaProps) {
  const [activeChakraId, setActiveChakraId] = useState<number>(1);
  const [explorerTab, setExplorerTab] = useState<RajYogaTab>(initialTab);

  useEffect(() => {
    setExplorerTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    document.title = 'Raj Yoga - Eternal Bliss Lab';
  }, []);

  const activeChakra = CHAKRAS_DATA.find((c) => c.id === activeChakraId) || CHAKRAS_DATA[0];

  const renderChakraSanctuary = () => {
    const currentTab = explorerTab;

    return (
      <div className="chakra-sanctuary relative rounded-2xl bg-stone-950 text-stone-100 border border-stone-800 overflow-hidden shadow-xl">
        {/* Background glow radiating from the selected chakra */}
        <div
          className="absolute inset-x-0 top-0 h-[360px] rounded-full filter blur-[140px] opacity-15 pointer-events-none transition-all duration-1000 ease-in-out"
          style={{
            backgroundColor: activeChakra.colorHex,
            transform: 'translateY(-80px) scale(1.1)',
          }}
        />

        {/* Sanctuary Sub-Header */}
        <div className="relative z-10 border-b border-stone-900 bg-stone-950/80 backdrop-blur-md px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-center shadow-lg">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            </div>
            <div className="flex flex-col text-left">
              <h2 className="font-sans font-bold text-base leading-tight tracking-tight text-stone-100 mb-0">
                Raj Yoga
              </h2>
              <span className="text-[10px] font-mono text-stone-400 tracking-wider uppercase">
                Raja Yoga Wisdom of Swami Vivekananda
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-stone-900/60 border border-stone-800 px-3.5 py-2 rounded-xl backdrop-blur-sm">
            <div className="flex flex-col text-right">
              <span className="text-[9px] font-mono text-stone-500 uppercase tracking-widest">Active Center</span>
              <span className={`font-sans font-bold text-xs tracking-wider uppercase ${activeChakra.textColor}`}>
                {activeChakra.name} ({activeChakra.sanskritName})
              </span>
            </div>
            <div
              className="w-3 h-3 rounded-full animate-pulse transition-all duration-500"
              style={{
                backgroundColor: activeChakra.colorHex,
                boxShadow: `0 0 10px ${activeChakra.colorHex}`,
              }}
            />
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="relative z-10 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Subtle Body & Spine Map */}
          <div className="lg:col-span-4 flex flex-col">
            <ChakraMap
              chakras={CHAKRAS_DATA}
              activeChakraId={activeChakraId}
              onSelectChakra={setActiveChakraId}
            />
          </div>

          {/* Right Column: Interactive Explorer Panels */}
          <div className="lg:col-span-8 flex flex-col space-y-5">
            <div className="flex bg-stone-900/50 p-1.5 rounded-2xl border border-stone-800 backdrop-blur-md overflow-x-auto no-scrollbar gap-1">
                <button
                  type="button"
                  onClick={() => setExplorerTab('yogasana')}
                  className={`flex-1 min-w-[105px] py-2.5 px-3 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'yogasana'
                      ? 'bg-stone-950 text-stone-100 border border-stone-800/80 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  style={currentTab === 'yogasana' ? { borderBottom: `2px solid ${activeChakra.colorHex}` } : {}}
                >
                  <span>Yogasana</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerTab('pranayama')}
                  className={`flex-1 min-w-[105px] py-2.5 px-3 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'pranayama'
                      ? 'bg-stone-950 text-stone-100 border border-stone-800/80 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  style={currentTab === 'pranayama' ? { borderBottom: `2px solid ${activeChakra.colorHex}` } : {}}
                >
                  <span>Pranayama</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerTab('insights')}
                  className={`flex-1 min-w-[115px] py-2.5 px-3 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'insights'
                      ? 'bg-stone-950 text-stone-100 border border-stone-800/80 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  style={currentTab === 'insights' ? { borderBottom: `2px solid ${activeChakra.colorHex}` } : {}}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Yoga Insights</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerTab('meditation')}
                  className={`flex-1 min-w-[125px] py-2.5 px-3 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'meditation'
                      ? 'bg-stone-950 text-stone-100 border border-stone-800/80 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  style={currentTab === 'meditation' ? { borderBottom: `2px solid ${activeChakra.colorHex}` } : {}}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Guided Awakening</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerTab('classic')}
                  className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'classic'
                      ? 'bg-stone-950 text-stone-100 border border-stone-800/80 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  style={currentTab === 'classic' ? { borderBottom: `2px solid ${activeChakra.colorHex}` } : {}}
                >
                  <span>Bija & Color</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerTab('nadi-shuddhi')}
                  className={`flex-1 min-w-[115px] py-2.5 px-3 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'nadi-shuddhi'
                      ? 'bg-stone-950 text-stone-100 border border-stone-800/80 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  style={currentTab === 'nadi-shuddhi' ? { borderBottom: `2px solid ${activeChakra.colorHex}` } : {}}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Nadi Shuddhi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerTab('dialogue')}
                  className={`flex-1 min-w-[105px] py-2.5 px-3 rounded-xl font-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'dialogue'
                      ? 'bg-stone-950 text-stone-100 border border-stone-800/80 shadow-md'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                  style={currentTab === 'dialogue' ? { borderBottom: `2px solid ${activeChakra.colorHex}` } : {}}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Ask Guru</span>
                </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {currentTab === 'yogasana' && (
                  <div className="raj-yoga-practice-panel">
                    <Yogasana />
                  </div>
                )}

                {currentTab === 'pranayama' && (
                  <div className="raj-yoga-practice-panel">
                    <Pranayama />
                  </div>
                )}

                {currentTab === 'insights' && (
                  <div className="space-y-5">
                    <ChakraDetails activeChakra={activeChakra} />
                    <ChakraSoundPlayer activeChakra={activeChakra} />
                  </div>
                )}

                {currentTab === 'meditation' && (
                  <ChakraAwakeningMeditation
                    chakras={CHAKRAS_DATA}
                    activeChakraId={activeChakraId}
                    onSelectChakra={setActiveChakraId}
                  />
                )}

                {currentTab === 'classic' && (
                  <div className="raj-yoga-bija-panel">
                    <ClassicChakraMeditation />
                  </div>
                )}

                {currentTab === 'nadi-shuddhi' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch font-sans">
                    <PranayamaGuide activeChakra={activeChakra} />
                    <div className="flex flex-col gap-5 justify-between">
                      <ChakraSoundPlayer activeChakra={activeChakra} />
                      <div className="bg-stone-900/40 border border-stone-800 rounded-2xl p-5 text-left flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-3">
                          <Info className={`w-4 h-4 ${activeChakra.textColor}`} />
                          <h5 className="font-sans font-semibold text-stone-200 text-xs uppercase tracking-wider mb-0">
                            Nerve Purification (Nadi Shuddhi)
                          </h5>
                        </div>
                        <p className="text-[11px] text-stone-400 leading-relaxed font-sans mb-3">
                          Vivekananda explains that the nervous system is a net of currents. If these channels (nadis) are blocked with waste or mental impurities, the Prana cannot travel smoothly, resulting in physical and mental agitation.
                        </p>
                        <p className="text-[11px] text-stone-400 leading-relaxed font-sans mb-0">
                          Practicing box breathing alongside the exact solfeggio tone activates a harmonic resonance inside the spine, easing the mental currents and preparing the mind for deep dhyana (meditation).
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {currentTab === 'dialogue' && <SadhanaChat activeChakra={activeChakra} />}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="raj-yoga-page" style={{ backgroundColor: '#fcfaf5', minHeight: '100vh', padding: '0 0 15px' }}>
      {renderChakraSanctuary()}
    </div>
  );
}

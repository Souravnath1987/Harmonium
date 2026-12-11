import { useCallback, useEffect, useState } from 'react';
import { harmoniumEngine } from './audio/harmoniumEngine';
import { HarmoniumKeyboard } from './components/HarmoniumKeyboard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PortraitOverlay } from './components/PortraitOverlay';
import { TopControlBar } from './components/TopControlBar';
import { SaptakId, SoundMode } from './data/musicData';

export default function App() {
  const [soundMode, setSoundMode] = useState<SoundMode>('harmonium');
  const [scaleSemitone, setScaleSemitone] = useState<number>(0); // C / সাদা ১
  const [saptak, setSaptak] = useState<SaptakId>('madhya');
  const [activeSwaraIndex, setActiveSwaraIndex] = useState<number | null>(null);
  const [pumpTrigger, setPumpTrigger] = useState<number>(0);

  useEffect(() => {
    return () => {
      harmoniumEngine.dispose();
    };
  }, []);

  const handleSoundModeChange = useCallback((mode: SoundMode) => {
    setSoundMode(mode);
    harmoniumEngine.setSoundMode(mode);
  }, []);

  const handleScaleChange = useCallback((semitone: number) => {
    setScaleSemitone(semitone);
    harmoniumEngine.setScale(semitone);
  }, []);

  const handleSaptakChange = useCallback((nextSaptak: SaptakId) => {
    setSaptak(nextSaptak);
    harmoniumEngine.setSaptak(nextSaptak);
  }, []);

  const handleSwaraSelect = useCallback((swaraIndex: number) => {
    setActiveSwaraIndex(swaraIndex);
    setPumpTrigger((prev) => prev + 1);
    harmoniumEngine.latchSwara(swaraIndex);
  }, []);

  const handleStopNote = useCallback(() => {
    setActiveSwaraIndex(null);
    harmoniumEngine.stopNote();
  }, []);

  // Keyboard shortcuts: A-K (or 1-8) play Shuddha Swaras, W/E/T/Y/U play Komal & Kari Swaras, Escape/Space stops
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      const keyMap: Record<string, number> = {
        '1': 0,
        '2': 2,
        '3': 4,
        '4': 5,
        '5': 7,
        '6': 9,
        '7': 11,
        '8': 12,
        a: 0, // সা
        w: 1, // কোমল রে
        s: 2, // রে
        e: 3, // কোমল গা
        d: 4, // গা
        f: 5, // মা
        t: 6, // কড়ি মা
        g: 7, // পা
        y: 8, // কোমল ধা
        h: 9, // ধা
        u: 10, // কোমল নি
        j: 11, // নি
        k: 12, // সা̇
      };

      const lower = e.key.toLowerCase();
      if (lower in keyMap) {
        e.preventDefault();
        handleSwaraSelect(keyMap[lower]);
      } else if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        handleStopNote();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSwaraSelect, handleStopNote]);

  return (
    <div className="studio-backdrop relative flex h-dvh w-screen items-center justify-center overflow-hidden p-2 sm:p-4 lg:p-6">
      <PortraitOverlay />

      <main className="harmonium-cabinet relative flex h-full w-full max-w-[1440px] max-h-[780px] flex-col overflow-hidden rounded-xl border-2 border-[#c89d54]/55 shadow-[0_30px_80px_rgba(0,0,0,0.9),0_0_0_2px_rgba(45,21,9,0.95),inset_0_1px_0_rgba(250,224,168,0.38)] sm:rounded-2xl">
        {/* Antique Brass Corner Brackets */}
        <span
          className="pointer-events-none absolute left-0 top-0 z-30 h-4 w-4 rounded-tl-xl border-l-[3px] border-t-[3px] border-[#e2b969]/85 sm:h-5 sm:w-5 sm:rounded-tl-2xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-0 top-0 z-30 h-4 w-4 rounded-tr-xl border-r-[3px] border-t-[3px] border-[#e2b969]/85 sm:h-5 sm:w-5 sm:rounded-tr-2xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 left-0 z-30 h-4 w-4 rounded-bl-xl border-b-[3px] border-l-[3px] border-[#e2b969]/85 sm:h-5 sm:w-5 sm:rounded-bl-2xl"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 right-0 z-30 h-4 w-4 rounded-br-xl border-b-[3px] border-r-[3px] border-[#e2b969]/85 sm:h-5 sm:w-5 sm:rounded-br-2xl"
          aria-hidden="true"
        />

        <TopControlBar
          soundMode={soundMode}
          onSoundModeChange={handleSoundModeChange}
          scaleSemitone={scaleSemitone}
          onScaleChange={handleScaleChange}
          saptak={saptak}
          onSaptakChange={handleSaptakChange}
          isNoteSustaining={activeSwaraIndex !== null}
          pumpTrigger={pumpTrigger}
          onStopNote={handleStopNote}
        />

        <HarmoniumKeyboard
          scaleSemitone={scaleSemitone}
          soundMode={soundMode}
          activeSwaraIndex={activeSwaraIndex}
          onSwaraSelect={handleSwaraSelect}
        />
      </main>

      <OfflineIndicator />
    </div>
  );
}

import { ChevronDown, VolumeX } from 'lucide-react';
import { SAPTAKS, SCALES, SaptakId, SoundMode } from '../data/musicData';
import { HarmoniumBellows } from './HarmoniumBellows';
import { PWAInstallButton } from './PWAInstallButton';

interface TopControlBarProps {
  soundMode: SoundMode;
  onSoundModeChange: (mode: SoundMode) => void;
  scaleSemitone: number;
  onScaleChange: (semitone: number) => void;
  saptak: SaptakId;
  onSaptakChange: (saptak: SaptakId) => void;
  isNoteSustaining: boolean;
  pumpTrigger: number;
  onStopNote: () => void;
}

export function TopControlBar({
  soundMode,
  onSoundModeChange,
  scaleSemitone,
  onScaleChange,
  saptak,
  onSaptakChange,
  isNoteSustaining,
  pumpTrigger,
  onStopNote,
}: TopControlBarProps) {
  return (
    <header className="relative z-10 flex shrink-0 flex-col bg-gradient-to-b from-[#341a0c]/98 via-[#221007]/96 to-[#170b05]/98">
      {/* Centered Gilded Rosewood Title Crown */}
      <div className="relative flex flex-col items-center justify-center px-4 py-1.5 text-center sm:py-2">
        <h1 className="font-display text-xl font-bold leading-tight tracking-wide text-[#f8e0a4] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] sm:text-3xl lg:text-4xl">
          Sourav&apos;s Harmonium
        </h1>
        <p className="font-bengali mt-0.5 text-[11px] font-medium tracking-wide text-[#dec08a] sm:text-xs lg:text-sm">
          (দাঁড়িয়ে আছো তুমি আমার গানের ওপারে)
        </p>
      </div>

      {/* Entire Upper End: Full-Width Animated Bellows & Real Hand Pumping Air */}
      <HarmoniumBellows isPumping={isNoteSustaining} pumpTrigger={pumpTrigger} />

      {/* Sleek Teak & Carved Jali Control Rail below Bellows */}
      <div className="relative flex items-center justify-between gap-2 px-3 py-1.5 sm:gap-4 sm:px-5 sm:py-2 lg:px-6">
        {/* Subtle Carved Brass Jali Backdrop behind the control strip */}
        <div
          className="harmonium-jali-grill pointer-events-none absolute inset-x-3 inset-y-1 rounded-lg opacity-35 sm:inset-x-5"
          aria-hidden="true"
        />
        {isNoteSustaining && (
          <div
            className="jali-air-glow pointer-events-none absolute inset-x-3 inset-y-1 rounded-lg bg-gradient-to-r from-[#d89b3c]/20 via-[#f2c46b]/18 to-[#d89b3c]/20 sm:inset-x-5"
            aria-hidden="true"
          />
        )}

        {/* Sound Mode Toggle */}
        <div
          className="relative z-10 flex shrink-0 items-center rounded-lg border border-[#c89d54]/35 bg-[#110804]/92 p-0.5 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)] sm:p-1"
          role="group"
          aria-label="Sound Mode"
        >
          <button
            type="button"
            onClick={() => onSoundModeChange('harmonium')}
            aria-pressed={soundMode === 'harmonium'}
            className={`font-bengali whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 ease-out sm:px-4 sm:text-xs lg:text-sm ${
              soundMode === 'harmonium'
                ? 'bg-gradient-to-b from-[#e0b869] via-[#c79846] to-[#9b6e26] text-[#1a0d05] shadow-[0_1px_4px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,244,212,0.55)]'
                : 'text-[#d8c3a0] hover:text-[#f7e9cc]'
            }`}
          >
            আসল হারমোনিয়াম
          </button>
          <button
            type="button"
            onClick={() => onSoundModeChange('nature')}
            aria-pressed={soundMode === 'nature'}
            className={`font-bengali whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 ease-out sm:px-4 sm:text-xs lg:text-sm ${
              soundMode === 'nature'
                ? 'bg-gradient-to-b from-[#e0b869] via-[#c79846] to-[#9b6e26] text-[#1a0d05] shadow-[0_1px_4px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,244,212,0.55)]'
                : 'text-[#d8c3a0] hover:text-[#f7e9cc]'
            }`}
          >
            প্রাকৃতিক ধ্বনি
          </button>
        </div>

        {/* Scale & Saptak (Madhya / Tara) */}
        <div className="relative z-10 flex shrink-0 items-center gap-2 sm:gap-3">
          <label className="relative flex items-center">
            <span className="sr-only">Scale স্কেল</span>
            <select
              value={scaleSemitone}
              onChange={(e) => onScaleChange(Number(e.target.value))}
              aria-label="Scale স্কেল"
              className="font-bengali h-8 cursor-pointer appearance-none rounded-lg border border-[#c89d54]/40 bg-[#140905]/95 pl-3 pr-8 text-[11px] font-semibold text-[#f3e3c3] shadow-[inset_0_2px_4px_rgba(0,0,0,0.75)] transition-colors duration-200 hover:border-[#e0b86c]/70 focus:border-[#e4bd72] focus:outline-none sm:h-9 sm:pl-3.5 sm:pr-9 sm:text-xs lg:text-sm"
            >
              {SCALES.map((sc) => (
                <option
                  key={sc.semitone}
                  value={sc.semitone}
                  className="bg-[#1b0e08] text-[#f3e3c3]"
                >
                  {sc.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#d4a656] sm:h-4 sm:w-4"
              aria-hidden="true"
            />
          </label>

          <div
            className="flex items-center rounded-lg border border-[#c89d54]/35 bg-[#110804]/92 p-0.5 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)] sm:p-1"
            role="group"
            aria-label="Saptak সপ্তক"
          >
            {SAPTAKS.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => onSaptakChange(sp.id)}
                aria-pressed={saptak === sp.id}
                title={sp.english}
                className={`font-bengali whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3 py-1 text-[11px] font-semibold transition-all duration-200 ease-out sm:px-4 sm:text-xs lg:text-sm ${
                  saptak === sp.id
                    ? 'bg-[#c89d54]/32 text-[#f9e5b9] shadow-[inset_0_0_0_1px_rgba(222,182,102,0.55)]'
                    : 'text-[#bba484] hover:text-[#f0dfc0]'
                }`}
              >
                {sp.bengali}
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Install & Classic Brass-Ringed Stop Button */}
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onStopNote}
            className={`flex h-8 whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[11px] font-semibold transition-all duration-200 ease-out sm:h-9 sm:gap-2 sm:px-4 sm:text-xs lg:text-sm ${
              isNoteSustaining
                ? 'border-[#e49678]/85 bg-gradient-to-b from-[#9c2b20] via-[#7f1f16] to-[#5a140e] text-[#fff1ed] shadow-[0_3px_10px_rgba(143,40,30,0.5),inset_0_1px_0_rgba(255,214,200,0.35)]'
                : 'border-[#8a584c]/45 bg-gradient-to-b from-[#2c1510] to-[#1e0e0b] text-[#cca99d] shadow-[inset_0_1px_0_rgba(255,220,200,0.1)] hover:border-[#c26858]/65 hover:text-[#f5dad2]'
            }`}
          >
            <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="font-bengali">থামুন</span>
          </button>
        </div>
      </div>
    </header>
  );
}

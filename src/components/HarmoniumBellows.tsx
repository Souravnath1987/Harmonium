import { useState } from 'react';

interface HarmoniumBellowsProps {
  isPumping: boolean;
  pumpTrigger: number;
}

/**
 * Full-width Kolkata Harmonium pleated bellows (বেলো) spanning the entire upper
 * edge of the cabinet, with a photorealistic human left hand resting on the
 * teak bellows board and pumping air smoothly whenever any switch is active.
 */
export function HarmoniumBellows({ isPumping, pumpTrigger }: HarmoniumBellowsProps) {
  const [manualPulse, setManualPulse] = useState(false);

  const handleManualPump = () => {
    if (isPumping) return;
    setManualPulse(true);
    window.setTimeout(() => setManualPulse(false), 540);
  };

  const activeClass = isPumping
    ? 'bellows-is-pumping'
    : manualPulse
      ? 'bellows-manual-pulse'
      : 'bellows-idle';

  return (
    <button
      type="button"
      onClick={handleManualPump}
      aria-label={isPumping ? 'Harmonium bellows pumping air' : 'Harmonium bellows'}
      title={isPumping ? 'বেলো হাওয়া দিচ্ছে' : 'বেলো — ক্লিক করে হাওয়া দিন'}
      className={`group relative block h-[82px] w-full shrink-0 cursor-pointer overflow-hidden border-y border-[#c89d54]/40 bg-gradient-to-b from-[#0b0502] via-[#150a05] to-[#211007] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e2b969] sm:h-[108px] lg:h-[128px] ${activeClass}`}
    >
      {/* Warm ambient stage glow inside the recessed bellows bay */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_50%_100%,rgba(196,136,52,0.16),transparent_72%)]"
        aria-hidden="true"
      />

      {/* Warm golden airflow shimmer along the inner sound-chamber when pumping */}
      <div
        className={`pointer-events-none absolute inset-x-8 bottom-2 h-7 rounded-full bg-gradient-to-r from-transparent via-[#efb95a]/32 to-transparent blur-md transition-opacity duration-300 ${
          isPumping ? 'jali-air-glow opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />

      {/* Re-key only when transitioning idle -> active so continuous playing never jerks */}
      <div
        key={isPumping ? `pump-${pumpTrigger > 0 ? 1 : 0}` : 'rest'}
        className="relative h-full w-full"
      >
        {/* 1. Anchored Full-Width Base Teak Sill (bottom 12% of deck) */}
        <div
          className="pointer-events-none absolute inset-x-3 bottom-0 z-20 flex h-[12%] items-center justify-between rounded-t-sm border-t border-[#d8ab5a]/55 bg-gradient-to-b from-[#5d3017] via-[#3d1d0c] to-[#231006] px-4 shadow-[0_-2px_8px_rgba(0,0,0,0.75)] sm:inset-x-6 sm:px-8"
          aria-hidden="true"
        >
          <span className="harmonium-brass-screw h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
          <span className="harmonium-brass-screw hidden h-1.5 w-1.5 rounded-full sm:block sm:h-2 sm:w-2" />
          <span className="harmonium-brass-screw h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
        </div>

        {/* 2. Full-Width 5-Fold Pleated Accordion Bellows (exact 52% height, scales smoothly from bottom) */}
        <div
          className="bellows-pleats pointer-events-none absolute inset-x-4 bottom-[11%] z-10 h-[52%] sm:inset-x-8"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
          >
            <defs>
              <linearGradient id="widePleatCrimson" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3c0b0e" />
                <stop offset="10%" stopColor="#77191f" />
                <stop offset="35%" stopColor="#94232a" />
                <stop offset="50%" stopColor="#a62a32" />
                <stop offset="65%" stopColor="#94232a" />
                <stop offset="90%" stopColor="#73181e" />
                <stop offset="100%" stopColor="#38090c" />
              </linearGradient>
              <linearGradient id="widePleatLinen" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7a6447" />
                <stop offset="12%" stopColor="#dfcba6" />
                <stop offset="50%" stopColor="#f4e6ca" />
                <stop offset="88%" stopColor="#d8c098" />
                <stop offset="100%" stopColor="#735d41" />
              </linearGradient>
              <linearGradient id="widePleatShade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Fold 5 (bottom) */}
            <polygon points="10,100 990,100 998,86 2,86" fill="url(#widePleatCrimson)" />
            <polygon points="2,86 998,86 988,80 12,80" fill="url(#widePleatLinen)" />

            {/* Fold 4 */}
            <polygon points="12,80 988,80 998,66 2,66" fill="url(#widePleatCrimson)" />
            <polygon points="2,66 998,66 988,60 12,60" fill="url(#widePleatLinen)" />

            {/* Fold 3 */}
            <polygon points="12,60 988,60 998,46 2,46" fill="url(#widePleatCrimson)" />
            <polygon points="2,46 998,46 988,40 12,40" fill="url(#widePleatLinen)" />

            {/* Fold 2 */}
            <polygon points="12,40 988,40 998,26 2,26" fill="url(#widePleatCrimson)" />
            <polygon points="2,26 998,26 988,20 12,20" fill="url(#widePleatLinen)" />

            {/* Fold 1 (top) */}
            <polygon points="12,20 988,20 996,6 4,6" fill="url(#widePleatCrimson)" />
            <polygon points="4,6 996,6 988,0 12,0" fill="url(#widePleatLinen)" />

            {/* Top inner shadow cast by wooden bellows lid */}
            <rect x="0" y="0" width="1000" height="18" fill="url(#widePleatShade)" />

            {/* Traditional Kolkata gold-braided side bindings */}
            <line x1="16" y1="0" x2="16" y2="100" stroke="#e2b969" strokeWidth="3" strokeOpacity="0.45" />
            <line x1="984" y1="0" x2="984" y2="100" stroke="#e2b969" strokeWidth="3" strokeOpacity="0.45" />
          </svg>
        </div>

        {/* 3. Full-Width Moving Top Teak Bellows Board + Brass Clips + Real Person's Hand */}
        <div
          className="bellows-flap-layer pointer-events-none absolute inset-0 z-30"
          aria-hidden="true"
        >
          {/* Polished Burma Teak Top Flap Board (locked to top edge of pleats at bottom: 61%) */}
          <div className="absolute inset-x-2.5 bottom-[61%] flex h-[15%] items-center justify-between rounded-[4px] border border-[#dfa952]/70 bg-gradient-to-b from-[#8b4b24] via-[#5a2c12] to-[#2e1407] px-4 shadow-[0_6px_14px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,232,184,0.45)] sm:inset-x-5 sm:px-7">
            {/* Left Brass Locking Clip */}
            <span className="h-2.5 w-6 rounded-[2px] border border-[#fff0c2]/45 bg-gradient-to-b from-[#f7dea0] via-[#c7943e] to-[#775218] shadow-[0_1px_3px_rgba(0,0,0,0.8)] sm:h-3 sm:w-8" />
            {/* Right Brass Locking Clip */}
            <span className="h-2.5 w-6 rounded-[2px] border border-[#fff0c2]/45 bg-gradient-to-b from-[#f7dea0] via-[#c7943e] to-[#775218] shadow-[0_1px_3px_rgba(0,0,0,0.8)] sm:h-3 sm:w-8" />
          </div>

          {/* Grounded Contact Shadow directly beneath the real hand on the teak wood flap */}
          <div className="absolute bottom-[60%] left-[4%] h-2.5 w-[160px] rounded-full bg-black/70 blur-[4px] sm:left-[6%] sm:w-[225px] lg:left-[8%] lg:w-[270px]" />

          {/* Real Person's Hand (Photorealistic Transparent Cutout) Entering Naturally from Left */}
          <div className="bellows-hand absolute bottom-[52%] left-[-4px] h-[46%] sm:left-0 sm:h-[48%]">
            <img
              src="/bellows-hand.png"
              alt="Real human hand pumping harmonium bellows"
              referrerPolicy="no-referrer"
              draggable={false}
              className="block h-full w-auto max-w-none select-none object-contain drop-shadow-[0_6px_9px_rgba(0,0,0,0.72)]"
            />
          </div>
        </div>

        {/* 4. Subtle Animated Airflow Streamlines Along Right Side While Pumping */}
        {isPumping && (
          <div
            className="bellows-air-waves pointer-events-none absolute right-8 bottom-[20%] z-20 flex items-center sm:right-14"
            aria-hidden="true"
          >
            <svg viewBox="0 0 80 28" className="h-5 w-14 sm:h-6 sm:w-20">
              <path
                d="M 10 8 Q 40 20 70 8"
                fill="none"
                stroke="#f4ca78"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
              <path
                d="M 18 16 Q 40 26 62 16"
                fill="none"
                stroke="#f4ca78"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeOpacity="0.4"
              />
            </svg>
          </div>
        )}
      </div>
    </button>
  );
}

import {
  SWARAS,
  SoundMode,
  SwaraInfo,
  getWindowedKeyboardKeys,
} from '../data/musicData';

interface HarmoniumKeyboardProps {
  scaleSemitone: number;
  soundMode: SoundMode;
  activeSwaraIndex: number | null;
  onSwaraSelect: (swaraIndex: number) => void;
}

function SwaraGlyph({
  swara,
  isBlackKey,
  isPressed,
}: {
  swara: SwaraInfo;
  isBlackKey: boolean;
  isPressed: boolean;
}) {
  const isVikrit = swara.variant !== 'shuddha';

  const glyphColor = isBlackKey
    ? isPressed
      ? 'text-[#f8d787]'
      : isVikrit
        ? 'text-[#f2d298]'
        : 'text-[#f4ead7]'
    : isPressed
      ? 'text-[#5a2c08]'
      : isVikrit
        ? 'text-[#7c2d12]'
        : 'text-[#281609]';

  const markColor = isBlackKey
    ? isPressed
      ? 'bg-[#f8d787]'
      : 'bg-[#e2b668]'
    : isPressed
      ? 'bg-[#6e3308]'
      : 'bg-[#9a3412]';

  return (
    <span className="relative inline-flex flex-col items-center">
      {swara.variant === 'tivra' && (
        <span
          className={`mb-0.5 h-2.5 w-[2.5px] rounded-full sm:h-3 ${markColor}`}
          aria-hidden="true"
        />
      )}
      <span
        className={`font-bengali font-bold leading-none ${
          isBlackKey
            ? 'text-base sm:text-xl md:text-2xl'
            : 'text-xl sm:text-2xl md:text-3xl'
        } ${glyphColor}`}
      >
        {swara.bengali}
      </span>
      {swara.variant === 'komal' && (
        <span
          className={`mt-1 h-[2.5px] w-5 rounded-full sm:w-6 ${markColor}`}
          aria-hidden="true"
        />
      )}
    </span>
  );
}

export function HarmoniumKeyboard({
  scaleSemitone,
  soundMode,
  activeSwaraIndex,
  onSwaraSelect,
}: HarmoniumKeyboardProps) {
  // All 12 Swaras (7 Shuddha + 4 Komal + 1 Kari/Tivra) + Upper Sa (সা̇) for the selected scale
  const activeMidiMap = new Map<number, SwaraInfo>();
  for (const swara of SWARAS) {
    activeMidiMap.set(scaleSemitone + swara.semitoneOffset, swara);
  }

  const { whiteKeys, blackKeys, whiteCount } = getWindowedKeyboardKeys(scaleSemitone);

  return (
    <section
      className="relative flex min-h-0 flex-1 flex-col"
      aria-label="Indian Harmonium Keyboard"
    >
      {/* Brass Rail + Authentic Deep Crimson Velvet Felt Strip */}
      <div
        className="relative z-20 h-[2px] shrink-0 bg-gradient-to-r from-[#5a3b14] via-[#e2ba6d]/80 to-[#5a3b14]"
        aria-hidden="true"
      />
      <div
        className="relative z-20 h-2.5 shrink-0 bg-gradient-to-b from-[#4f0b0e] via-[#8c191e] to-[#560d11] shadow-[0_4px_8px_rgba(0,0,0,0.82)] sm:h-3"
        aria-hidden="true"
      />

      {/* Recessed Keybed Cavity Framed by Authentic Burma Teak Side Cheeks */}
      <div className="relative flex min-h-0 flex-1 items-stretch bg-[#0b0704]">
        {/* Left Wooden Harmonium Cheek */}
        <div
          className="harmonium-wood-cheek flex w-3 shrink-0 flex-col items-center justify-between py-3 sm:w-5"
          aria-hidden="true"
        >
          <span className="harmonium-brass-screw h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
          <span className="harmonium-brass-screw h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col bg-[#0a0604] px-1 pt-0.5 sm:px-1.5">
          <div className="relative flex min-h-0 flex-1 overflow-hidden rounded-b-lg bg-[#0d0805] pb-1 shadow-[inset_0_10px_20px_rgba(0,0,0,0.88)] sm:rounded-b-xl">
          {/* Wide Ivory White Keys */}
          <div className="flex h-full w-full gap-[3px] sm:gap-[4px]">
            {whiteKeys.map((key) => {
              const swara = activeMidiMap.get(key.midiOffset);
              const isEnabled = Boolean(swara);
              const isPressed = isEnabled && swara !== undefined && activeSwaraIndex === swara.index;
              const subLabel = swara
                ? soundMode === 'nature'
                  ? swara.creatureShortBengali
                  : swara.variantLabelBengali
                : undefined;

              return (
                <button
                  key={key.midiOffset}
                  type="button"
                  disabled={!isEnabled}
                  aria-disabled={!isEnabled}
                  aria-pressed={isEnabled ? isPressed : undefined}
                  aria-label={
                    swara
                      ? `${swara.fullBengali} ${swara.latin} (${
                          soundMode === 'nature' ? swara.creatureEnglish : key.noteName
                        })`
                      : `${key.noteName} inactive`
                  }
                  tabIndex={isEnabled ? 0 : -1}
                  onPointerDown={
                    isEnabled && swara
                      ? (e) => {
                          e.preventDefault();
                          onSwaraSelect(swara.index);
                        }
                      : undefined
                  }
                  onKeyDown={
                    isEnabled && swara
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSwaraSelect(swara.index);
                          }
                        }
                      : undefined
                  }
                  className={`relative flex h-[calc(100%-7px)] flex-1 flex-col items-center justify-end rounded-b-[8px] pb-3 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#c89d54] sm:rounded-b-[10px] sm:pb-4.5 ${
                    isEnabled
                      ? isPressed
                        ? 'ivory-key-pressed cursor-pointer'
                        : 'ivory-key-active cursor-pointer'
                      : 'ivory-key-disabled cursor-not-allowed'
                  }`}
                >
                  {isPressed && (
                    <span
                      className="pointer-events-none absolute inset-x-2.5 bottom-1.5 h-1 rounded-full bg-gradient-to-r from-[#b97e24] via-[#f4cf78] to-[#b97e24]"
                      aria-hidden="true"
                    />
                  )}

                  {swara && (
                    <div className="pointer-events-none flex flex-col items-center gap-1 px-1 text-center sm:gap-1.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-full border sm:h-3 sm:w-3 ${
                          isPressed
                            ? 'switch-led-on border-[#86efac]/90'
                            : 'switch-led-off border-[#8a7657]/70'
                        }`}
                        aria-hidden="true"
                      />
                      <SwaraGlyph swara={swara} isBlackKey={false} isPressed={isPressed} />
                      {subLabel && (
                        <span
                          className={`font-bengali max-w-full truncate text-[10px] font-semibold leading-tight sm:text-xs ${
                            isPressed
                              ? 'text-[#733c0f]'
                              : swara.variant !== 'shuddha' && soundMode === 'harmonium'
                                ? 'text-[#9a3412]'
                                : 'text-[#6c4823]'
                          }`}
                        >
                          {subLabel}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Wide Matte-Ebony Black Keys */}
          {blackKeys.map((key) => {
            const swara = activeMidiMap.get(key.midiOffset);
            const isEnabled = Boolean(swara);
            const isPressed = isEnabled && swara !== undefined && activeSwaraIndex === swara.index;
            const leftPercent = ((key.whiteIndex + 1) / whiteCount) * 100;
            const subLabel = swara
              ? soundMode === 'nature'
                ? swara.creatureShortBengali
                : swara.variantLabelBengali
              : undefined;

            return (
              <button
                key={key.midiOffset}
                type="button"
                disabled={!isEnabled}
                aria-disabled={!isEnabled}
                aria-pressed={isEnabled ? isPressed : undefined}
                aria-label={
                  swara
                    ? `${swara.fullBengali} ${swara.latin} (${
                        soundMode === 'nature' ? swara.creatureEnglish : key.noteName
                      })`
                    : `${key.noteName} inactive`
                }
                tabIndex={isEnabled ? 0 : -1}
                style={{
                  left: `${leftPercent}%`,
                  width: `${(0.66 / whiteCount) * 100}%`,
                }}
                onPointerDown={
                  isEnabled && swara
                    ? (e) => {
                        e.preventDefault();
                        onSwaraSelect(swara.index);
                      }
                    : undefined
                }
                onKeyDown={
                  isEnabled && swara
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSwaraSelect(swara.index);
                        }
                      }
                    : undefined
                }
                className={`absolute top-0 z-10 flex h-[59%] -translate-x-1/2 flex-col items-center justify-end rounded-b-[7px] pb-2.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#e6be72] sm:rounded-b-[8px] sm:pb-3.5 ${
                  isEnabled
                    ? isPressed
                      ? 'ebony-key-pressed cursor-pointer'
                      : 'ebony-key-active cursor-pointer'
                    : 'ebony-key-disabled cursor-not-allowed'
                }`}
              >
                {isPressed && (
                  <span
                    className="pointer-events-none absolute inset-x-2 bottom-1.5 h-1 rounded-full bg-[#f0c76b]"
                    aria-hidden="true"
                  />
                )}

                {swara && (
                  <div className="pointer-events-none flex w-full flex-col items-center gap-1 px-0.5 text-center sm:gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full border sm:h-2.5 sm:w-2.5 ${
                        isPressed
                          ? 'switch-led-on border-[#86efac]/90'
                          : 'switch-led-off border-[#594b3a]/70'
                      }`}
                      aria-hidden="true"
                    />
                    <SwaraGlyph swara={swara} isBlackKey={true} isPressed={isPressed} />
                    {subLabel && (
                      <span
                        className={`font-bengali max-w-full truncate text-[9px] font-medium leading-tight sm:text-[11px] ${
                          isPressed
                            ? 'text-[#f3cc73]'
                            : swara.variant !== 'shuddha' && soundMode === 'harmonium'
                              ? 'text-[#dfb56b]'
                              : 'text-[#c9b086]'
                        }`}
                      >
                        {subLabel}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
          </div>

          {/* Polished Teak Front Key-Guard Rail */}
          <div
            className="h-2.5 shrink-0 bg-gradient-to-b from-[#4d2612] via-[#34180a] to-[#1e0d05] shadow-[inset_0_1px_0_rgba(247,214,150,0.3)] sm:h-3.5"
            aria-hidden="true"
          />
        </div>

        {/* Right Wooden Harmonium Cheek */}
        <div
          className="harmonium-wood-cheek flex w-3 shrink-0 flex-col items-center justify-between py-3 sm:w-5"
          aria-hidden="true"
        >
          <span className="harmonium-brass-screw h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
          <span className="harmonium-brass-screw h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2" />
        </div>
      </div>
    </section>
  );
}

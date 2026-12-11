import { RotateCw } from 'lucide-react';

export function PortraitOverlay() {
  return (
    <div
      className="portrait-guard fixed inset-0 z-50 flex-col items-center justify-center bg-[#140b06] px-8 text-center"
      role="alert"
      aria-live="polite"
    >
      <div className="flex max-w-xs flex-col items-center gap-5 rounded-xl border border-[#c89d54]/35 bg-[#23130a]/95 px-8 py-9 shadow-2xl">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#d6ae66]/45 bg-[#351e10] text-[#e8c682]">
          <RotateCw className="h-7 w-7" strokeWidth={1.6} />
        </div>
        <div className="space-y-2">
          <h2 className="font-bengali text-xl font-semibold text-[#f6e8cc]">
            ল্যান্ডস্কেপ মোডে ঘোরান
          </h2>
          <p className="text-sm leading-relaxed text-[#cbb695]">
            Rotate your device to Landscape to play the full Indian Harmonium keyboard.
          </p>
        </div>
      </div>
    </div>
  );
}

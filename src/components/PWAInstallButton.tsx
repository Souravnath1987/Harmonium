import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) return null;

  const handleClick = async () => {
    if (isIOS) {
      setShowIOSModal(true);
    } else {
      await promptInstall();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Install Swar Harmonium App"
        className="flex h-8 whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#c89d54]/45 bg-[#1b0f08]/90 px-2.5 text-[11px] font-semibold text-[#ecd5a8] transition-all duration-200 ease-out hover:border-[#e0b86c]/75 hover:bg-[#2a170c] hover:text-[#fff1d4] sm:h-9 sm:px-3.5 sm:text-xs lg:text-sm"
      >
        <Download className="h-4 w-4 text-[#d8af62]" aria-hidden="true" />
        <span className="font-bengali">ইনস্টল</span>
      </button>

      {showIOSModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-xl border border-[#c89d54]/45 bg-[#1d0f08] p-5 text-[#f4ead7] shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowIOSModal(false)}
              aria-label="Close install instructions"
              className="absolute right-3.5 top-3.5 cursor-pointer rounded-md p-1 text-[#bfa582] transition-colors hover:bg-[#321b0f] hover:text-[#f7e9cc]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h3
              id="ios-install-title"
              className="font-bengali pr-6 text-base font-semibold text-[#f3d9a4]"
            >
              অ্যাপ হিসেবে ইনস্টল করুন
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#cbb597]">
              Install Swar Harmonium on your home screen for offline fullscreen play:
            </p>

            <ol className="mt-3.5 space-y-2.5 text-xs text-[#eadbc2]">
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#c89d54]/40 bg-[#2d180d] font-mono text-[11px] font-semibold text-[#e6c278]">
                  1
                </span>
                <span className="flex items-center gap-1.5">
                  Tap the Safari <Share className="inline h-3.5 w-3.5 text-[#d8af62]" aria-hidden="true" /> <strong>Share</strong> button
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#c89d54]/40 bg-[#2d180d] font-mono text-[11px] font-semibold text-[#e6c278]">
                  2
                </span>
                <span>
                  Scroll down and tap <strong>Add to Home Screen</strong>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#c89d54]/40 bg-[#2d180d] font-mono text-[11px] font-semibold text-[#e6c278]">
                  3
                </span>
                <span>
                  Tap <strong>Add</strong> in the top-right corner
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSModal(false)}
              className="mt-4 w-full cursor-pointer rounded-lg bg-gradient-to-b from-[#d8af62] to-[#a67c35] py-2 text-xs font-semibold text-[#1c0f06] transition-opacity hover:opacity-95"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

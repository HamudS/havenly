"use client";

import Link from "next/link";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-[#FAF9F7] dark:bg-dark-bg transition-colors duration-200 font-inter">
      {/* Icon */}
      <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 bg-[#a8c2b5]/20 dark:bg-[#a8c2b5]/30">
        <span
          className="material-symbols-outlined text-[#5c7a6b] dark:text-[#a8c2b5]"
          style={{ fontSize: "40px" }}
        >
          cloud_off
        </span>
      </div>

      {/* Message */}
      <h1 className="text-2xl font-semibold mb-3 text-center text-[#4A4A4A] dark:text-dark-text-primary">
        You&apos;re offline
      </h1>

      <p className="text-center mb-8 max-w-sm text-[#757575] dark:text-dark-text-secondary">
        Don&apos;t worry - your data is safe. We&apos;ll sync everything when you&apos;re back
        online.
      </p>

      {/* Reassurance */}
      <div className="rounded-xl p-5 mb-8 max-w-sm w-full bg-[#a8c2b5]/15 dark:bg-[#a8c2b5]/20">
        <div className="flex items-start gap-3">
          <span
            className="material-symbols-outlined mt-0.5 text-[#5c7a6b] dark:text-[#a8c2b5]"
            style={{ fontSize: "20px" }}
          >
            favorite
          </span>
          <div>
            <p className="font-medium mb-1 text-[#4A4A4A] dark:text-dark-text-primary">
              Remember
            </p>
            <p className="text-sm text-[#757575] dark:text-dark-text-secondary">
              You&apos;re doing an amazing job. Take a breath - your baby is lucky to
              have you.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={handleRetry}
          className="w-full py-4 rounded-xl font-medium transition-all active:scale-[0.98] bg-[#a8c2b5] text-[#1a2e25] hover:bg-[#97b3a4]"
        >
          Try Again
        </button>

        <Link href="/" className="w-full">
          <button className="w-full py-4 rounded-xl font-medium transition-all active:scale-[0.98] bg-transparent text-[#5c7a6b] dark:text-[#a8c2b5] border border-[#e0e0e0] dark:border-dark-border hover:bg-[#e8e5e1]/50 dark:hover:bg-dark-elevated">
            Go to Home
          </button>
        </Link>
      </div>

      {/* Tips */}
      <div className="mt-12 text-center">
        <p className="text-xs mb-2 text-[#9e9e9e] dark:text-dark-text-muted">
          Tips while offline:
        </p>
        <ul className="text-xs space-y-1 text-[#757575] dark:text-dark-text-secondary">
          <li>• Check your WiFi or mobile data</li>
          <li>• Move to an area with better signal</li>
          <li>• Try again in a few moments</li>
        </ul>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style={{ 
        backgroundColor: "#FAF9F7",
        fontFamily: "'Inter', sans-serif" 
      }}
    >
      {/* Icon */}
      <div 
        className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
        style={{ backgroundColor: "rgba(168, 194, 181, 0.2)" }}
      >
        <span 
          className="material-symbols-outlined"
          style={{ fontSize: "40px", color: "#5c7a6b" }}
        >
          cloud_off
        </span>
      </div>

      {/* Message */}
      <h1 
        className="text-2xl font-semibold mb-3 text-center"
        style={{ color: "#4A4A4A" }}
      >
        You're offline
      </h1>
      
      <p 
        className="text-center mb-8 max-w-sm"
        style={{ color: "#757575" }}
      >
        Don't worry - your data is safe. We'll sync everything when you're back online.
      </p>

      {/* Reassurance */}
      <div 
        className="rounded-xl p-5 mb-8 max-w-sm w-full"
        style={{ backgroundColor: "rgba(168, 194, 181, 0.15)" }}
      >
        <div className="flex items-start gap-3">
          <span 
            className="material-symbols-outlined mt-0.5"
            style={{ fontSize: "20px", color: "#5c7a6b" }}
          >
            favorite
          </span>
          <div>
            <p 
              className="font-medium mb-1"
              style={{ color: "#4A4A4A" }}
            >
              Remember
            </p>
            <p 
              className="text-sm"
              style={{ color: "#757575" }}
            >
              You're doing an amazing job. Take a breath - your baby is lucky to have you.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={handleRetry}
          className="w-full py-4 rounded-xl font-medium transition-all active:scale-98"
          style={{ 
            backgroundColor: "#a8c2b5",
            color: "#1a2e25"
          }}
        >
          Try Again
        </button>
        
        <Link href="/" className="w-full">
          <button
            className="w-full py-4 rounded-xl font-medium transition-all active:scale-98"
            style={{ 
              backgroundColor: "transparent",
              color: "#5c7a6b",
              border: "1.5px solid #e0e0e0"
            }}
          >
            Go to Home
          </button>
        </Link>
      </div>

      {/* Tips */}
      <div className="mt-12 text-center">
        <p 
          className="text-xs mb-2"
          style={{ color: "#9e9e9e" }}
        >
          Tips while offline:
        </p>
        <ul 
          className="text-xs space-y-1"
          style={{ color: "#757575" }}
        >
          <li>• Check your WiFi or mobile data</li>
          <li>• Move to an area with better signal</li>
          <li>• Try again in a few moments</li>
        </ul>
      </div>
    </div>
  );
}

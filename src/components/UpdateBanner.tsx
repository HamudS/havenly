"use client";

import { useState, useEffect } from "react";
import { usePWA } from "@/hooks/usePWA";

export function UpdateBanner() {
  const { isUpdateAvailable, applyUpdate } = usePWA();
  const [mounted, setMounted] = useState(false);

  // Only render after mounting to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render on server or before mount
  if (!mounted || !isUpdateAvailable) {
    return null;
  }

  return (
    <div 
      className="fixed top-0 left-0 right-0 z-50 p-3"
      style={{ 
        backgroundColor: "#5c7a6b",
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 12px)"
      }}
    >
      <div className="max-w-md mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span 
            className="material-symbols-outlined"
            style={{ fontSize: "20px", color: "white" }}
          >
            system_update
          </span>
          <p className="text-sm text-white">
            A new version is available
          </p>
        </div>
        
        <button
          onClick={applyUpdate}
          className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all active:scale-95"
          style={{ 
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            color: "white"
          }}
        >
          Update
        </button>
      </div>
    </div>
  );
}

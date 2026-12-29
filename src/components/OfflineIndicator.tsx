"use client";

import { useEffect, useState } from "react";
import { usePWA } from "@/hooks/usePWA";

export function OfflineIndicator() {
  const { isOnline } = usePWA();
  const [mounted, setMounted] = useState(false);

  // Only render after mounting to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render anything on server or before mount
  if (!mounted || isOnline) {
    return null;
  }

  return (
    <div 
      className="fixed bottom-4 left-4 right-4 z-40 pointer-events-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div 
        className="max-w-xs mx-auto rounded-full px-4 py-2 flex items-center justify-center gap-2 shadow-lg pointer-events-auto"
        style={{ 
          backgroundColor: "#757575",
        }}
      >
        <span 
          className="material-symbols-outlined"
          style={{ fontSize: "18px", color: "white" }}
        >
          cloud_off
        </span>
        <span className="text-sm text-white font-medium">
          You&apos;re offline
        </span>
      </div>
    </div>
  );
}

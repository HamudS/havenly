"use client";

import { useState, useEffect } from "react";
import { usePWA } from "@/hooks/usePWA";

export function InstallBanner() {
  const { isInstallable, isInstalled, promptInstall } = usePWA();
  const [isDismissed, setIsDismissed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Only render after mounting to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    // Check if user has dismissed the banner before
    const dismissed = localStorage.getItem("havenly-install-dismissed");
    if (dismissed) {
      setIsDismissed(true);
      return;
    }

    // Show banner after a delay if installable
    if (isInstallable && !isInstalled) {
      const timer = setTimeout(() => setIsVisible(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [isInstallable, isInstalled, mounted]);

  const handleInstall = async () => {
    const installed = await promptInstall();
    if (installed) {
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
    localStorage.setItem("havenly-install-dismissed", "true");
  };

  // Don't render on server or before mount
  if (!mounted || !isVisible || isDismissed || isInstalled) {
    return null;
  }

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 p-4 animate-slide-up"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 16px)" }}
    >
      <div 
        className="max-w-md mx-auto rounded-2xl p-4 shadow-lg border"
        style={{ 
          backgroundColor: "white",
          borderColor: "#e8e5e1"
        }}
      >
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "rgba(168, 194, 181, 0.2)" }}
          >
            <span 
              className="material-symbols-outlined"
              style={{ fontSize: "24px", color: "#5c7a6b" }}
            >
              install_mobile
            </span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 
              className="font-semibold text-sm mb-1"
              style={{ color: "#4A4A4A" }}
            >
              Install Havenly
            </h3>
            <p 
              className="text-xs mb-3"
              style={{ color: "#757575" }}
            >
              Add to your home screen for quick access, even offline.
            </p>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleInstall}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
                style={{ 
                  backgroundColor: "#a8c2b5",
                  color: "#1a2e25"
                }}
              >
                Install
              </button>
              <button
                onClick={handleDismiss}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
                style={{ 
                  backgroundColor: "transparent",
                  color: "#757575"
                }}
              >
                Not now
              </button>
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={handleDismiss}
            className="p-1 rounded-full transition-colors hover:bg-gray-100"
            aria-label="Dismiss"
          >
            <span 
              className="material-symbols-outlined"
              style={{ fontSize: "20px", color: "#9e9e9e" }}
            >
              close
            </span>
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

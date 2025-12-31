"use client";

import { RequireAuth } from "@/components/AuthGuard";
import { useState, useCallback } from "react";
import Link from "next/link";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { Navbar } from "@/components/Navbar";
import { useCurrentState, useEventsHistory, useLogEvent } from "@/hooks/useEvents";
import type { EventLog } from "@/types";

function DashboardContent() {
  const [confirmedButton, setConfirmedButton] = useState<string | null>(null);

  // Use React Query hooks for data fetching
  const { data: stateData, isLoading: stateLoading, error: stateError } = useCurrentState();
  const { data: recentEvents = [], isLoading: eventsLoading, error: eventsError } = useEventsHistory(5);
  const logEventMutation = useLogEvent();

  const napState = stateData?.napState || { isActive: false };
  const isLoading = stateLoading || eventsLoading;
  const error = stateError || eventsError;

  const handleEventLog = useCallback(async (eventType: "feed" | "nap_start" | "nap_end" | "cry") => {
    // Don't allow multiple clicks while mutation is pending
    if (logEventMutation.isPending) return;
    
    logEventMutation.mutate(eventType, {
      onSuccess: (data) => {
        if (data?.success) {
          setConfirmedButton(eventType);
          setTimeout(() => setConfirmedButton(null), 1200);
        }
      }
    });
  }, [logEventMutation]);

  const formatTimeAgo = (timestamp: Date | string) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMins = Math.floor((now.getTime() - then.getTime()) / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} mins ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return `${Math.floor(diffHours / 24)} day${Math.floor(diffHours / 24) > 1 ? "s" : ""} ago`;
  };

  const getEventDescription = (event: EventLog) => {
    switch (event.type) {
      case "feed": return "Fed baby";
      case "nap_start": return "Started nap";
      case "nap_end": return event.duration ? `Nap for ${event.duration} mins` : "Nap ended";
      case "cry": return "Brief fussiness";
      default: return "Activity logged";
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case "feed": return "water_drop";
      case "nap_start":
      case "nap_end": return "bedtime";
      case "cry": return "sentiment_dissatisfied";
      default: return "circle";
    }
  };

  const logButtons = [
    { type: "feed" as const, icon: "restaurant", label: "Feed" },
    { type: "nap_start" as const, icon: "bedtime", label: "Nap", disabled: napState.isActive },
    { type: "nap_end" as const, icon: "wb_sunny", label: "Wake", disabled: !napState.isActive },
    { type: "cry" as const, icon: "mood", label: "Fussy" },
  ];

  const isPending = logEventMutation.isPending;

  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-dark-bg transition-colors duration-200" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Navbar showBack={false} />
      {error && (
        <ErrorDisplay 
          error={{
            message: error instanceof Error ? error.message : String(error),
            type: 'error',
            isVisible: true
          }} 
          position="top" 
        />
      )}

      {/* Main */}
      <main className="px-6 pb-10">
        <div className="max-w-[960px] mx-auto">
          {/* Welcome */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold mb-2 text-[#4A4A4A] dark:text-dark-text-primary">
              How's today going?
            </h1>
            <p className="text-[#757575] dark:text-dark-text-secondary">Track moments, get peace of mind.</p>
          </div>

          {/* Nap Active */}
          {napState.isActive && (
            <div className="flex items-center gap-3 p-4 rounded-xl mb-6 bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20">
              <span className="material-symbols-outlined text-[#a8c2b5]">bedtime</span>
              <div className="flex-1">
                <p className="font-medium text-sm text-[#4A4A4A] dark:text-dark-text-primary">Nap in progress</p>
                <p className="text-xs text-[#757575] dark:text-dark-text-secondary">
                  {napState.startTime ? formatTimeAgo(napState.startTime) : "Started"}
                </p>
              </div>
            </div>
          )}

          {/* Log Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
            {logButtons.map((btn) => {
              const isConfirmed = confirmedButton === btn.type;
              const isButtonPending = isPending && logEventMutation.variables === btn.type;
              const isDisabled = btn.disabled || isPending;
              return (
                <button
                  key={btn.type}
                  onClick={() => !isDisabled && handleEventLog(btn.type)}
                  disabled={isDisabled}
                  className={`flex flex-col items-center gap-3 py-5 sm:py-6 rounded-xl transition-all ${
                    isDisabled ? "opacity-30 cursor-not-allowed" : "active:scale-95 cursor-pointer hover:shadow-md hover:-translate-y-0.5"
                  } ${isConfirmed 
                    ? "bg-[#a8c2b5]/15 dark:bg-[#a8c2b5]/25 border-[1.5px] border-[#a8c2b5]" 
                    : "bg-[#a8c2b5]/8 dark:bg-dark-elevated border-[1.5px] border-[#e0e0e0] dark:border-dark-border"
                  }`}
                  style={{ minHeight: "120px" }}
                >
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center aspect-square ${
                    isConfirmed ? "bg-[#a8c2b5]" : "bg-white dark:bg-dark-card"
                  }`}>
                    <span 
                      className={`material-symbols-outlined ${isButtonPending ? "animate-pulse" : ""}`}
                      style={{ color: isConfirmed ? "white" : "#a8c2b5", fontSize: "26px" }}
                    >
                      {isConfirmed ? "check" : isButtonPending ? "hourglass_empty" : btn.icon}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-[#4A4A4A] dark:text-dark-text-primary">
                    {isConfirmed ? "Done!" : isButtonPending ? "Saving..." : btn.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Reassurance */}
          <Link href="/reassurance?generate=true">
            <div className="flex items-center gap-4 p-5 rounded-xl mb-8 transition-all hover:shadow-md bg-[#a8c2b5]">
              <span className="material-symbols-outlined text-[#1a2e25]" style={{ fontSize: "28px" }}>auto_awesome</span>
              <div className="flex-1">
                <p className="font-semibold text-[#1a2e25]">Is today normal?</p>
                <p className="text-sm text-[#1a2e25]/70">Get gentle reassurance</p>
              </div>
              <span className="material-symbols-outlined text-[#1a2e25]/70">chevron_right</span>
            </div>
          </Link>

          {/* Recent Activity - Original Timeline Style */}
          <div className="rounded-xl p-5 bg-white dark:bg-dark-card border border-[#e8e5e1] dark:border-dark-border">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#757575] dark:text-dark-text-secondary">
                Recent Activity
              </h3>
              <Link href="/history" className="text-xs font-medium text-[#a8c2b5]">
                View all
              </Link>
            </div>

            {isLoading ? (
              // Skeleton loader
              <div className="flex flex-col gap-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#e8e5e1] dark:bg-dark-border" />
                    <div className="flex-1">
                      <div className="h-4 bg-[#e8e5e1] dark:bg-dark-border rounded w-24 mb-2" />
                      <div className="h-3 bg-[#e8e5e1] dark:bg-dark-border rounded w-16" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentEvents.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 aspect-square bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20">
                  <span className="material-symbols-outlined text-[#a8c2b5]" style={{ fontSize: "24px" }}>
                    favorite
                  </span>
                </div>
                <h3 className="font-semibold mb-1 text-[#4A4A4A] dark:text-dark-text-primary">
                  You're just getting started
                </h3>
                <p className="text-sm text-[#757575] dark:text-dark-text-secondary">
                  Tap any button above to log your baby's activities.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-0">
                {recentEvents.slice(0, 3).map((event, index) => (
                  <div
                    key={event.id}
                    className="grid grid-cols-[32px_1fr] gap-x-4"
                  >
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 p-1.5 rounded-full z-10 flex items-center justify-center aspect-square bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20">
                        <span className="material-symbols-outlined text-[#a8c2b5]" style={{ fontSize: "18px" }}>
                          {getEventIcon(event.type)}
                        </span>
                      </div>
                      {index < recentEvents.slice(0, 3).length - 1 && (
                        <div className="w-0.5 grow my-1 rounded-full bg-[#a8c2b5]/20 dark:bg-[#a8c2b5]/30" />
                      )}
                    </div>
                    <div className={index < recentEvents.slice(0, 3).length - 1 ? "pb-5 pt-0.5" : "pt-0.5"}>
                      <p className="font-semibold text-sm text-[#4A4A4A] dark:text-dark-text-primary">
                        {getEventDescription(event)}
                      </p>
                      <p className="text-xs mt-0.5 text-[#757575] dark:text-dark-text-secondary">
                        {formatTimeAgo(event.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}

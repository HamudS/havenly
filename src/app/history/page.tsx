"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { ReassuranceDisclaimer } from "@/components/MedicalDisclaimer";

interface Event {
  id: string;
  type: "feed" | "nap_start" | "nap_end" | "cry";
  timestamp: string;
  notes?: string;
  duration?: number;
  metadata?: {
    feeding_type?: string;
    intensity?: string;
  };
}

interface Moment {
  id: string;
  category: "feed" | "sleep" | "cry" | "uncertain";
  text_snapshot: string;
  timestamp: string;
  preset_id?: string;
}

interface SavedReassurance {
  id: string;
  reassurance: string;
  explanation?: string;
  suggestionTitle?: string;
  suggestionDescription?: string;
  babyAgeWeeks: number;
  feedsLast24h: number;
  napsLast24h: number;
  criesLast24h: number;
  createdAt: string;
}

interface GroupedEvents {
  [date: string]: Event[];
}

interface GroupedReassurances {
  [date: string]: SavedReassurance[];
}

interface GroupedMoments {
  [date: string]: Moment[];
}

function HistoryContent() {
  const [events, setEvents] = useState<Event[]>([]);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [reassurances, setReassurances] = useState<SavedReassurance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "moments" | "events" | "reassurances"
  >("moments");
  const [filter, setFilter] = useState<string>("all");
  const [expandedReassurance, setExpandedReassurance] = useState<string | null>(
    null,
  );

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // First get baby ID
      const babyRes = await fetch("/api/baby/profile");
      let babyId = null;
      if (babyRes.ok) {
        const babyData = await babyRes.json();
        babyId = babyData.baby?.id;
      }

      const [eventsRes, reassurancesRes, momentsRes] = await Promise.all([
        fetch("/api/events/history?limit=100"),
        fetch("/api/reassurance/history"),
        babyId
          ? fetch(`/api/moments/history?babyId=${babyId}&limit=100`)
          : Promise.resolve(null),
      ]);

      if (!eventsRes.ok) throw new Error("Failed to fetch events");

      const eventsData = await eventsRes.json();
      setEvents(eventsData.events || []);

      if (reassurancesRes.ok) {
        const reassurancesData = await reassurancesRes.json();
        setReassurances(reassurancesData.reassurances || []);
      }

      if (momentsRes && momentsRes.ok) {
        const momentsData = await momentsRes.json();
        setMoments(momentsData.moments || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const groupEventsByDate = (events: Event[]): GroupedEvents => {
    return events.reduce((groups, event) => {
      const date = new Date(event.timestamp).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      });
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(event);
      return groups;
    }, {} as GroupedEvents);
  };

  const groupReassurancesByDate = (
    items: SavedReassurance[],
  ): GroupedReassurances => {
    return items.reduce((groups, item) => {
      const date = new Date(item.createdAt).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      });
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(item);
      return groups;
    }, {} as GroupedReassurances);
  };

  const groupMomentsByDate = (items: Moment[]): GroupedMoments => {
    return items.reduce((groups, item) => {
      const date = new Date(item.timestamp).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      });
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(item);
      return groups;
    }, {} as GroupedMoments);
  };

  const getMomentCategoryDetails = (category: string) => {
    switch (category) {
      case "feed":
        return {
          icon: "🍼",
          label: "Feeding",
          colorClass: "text-[#b5653b] dark:text-peach",
          bgClass: "hv-tile-feed",
        };
      case "sleep":
        return {
          icon: "😴",
          label: "Sleep",
          colorClass: "text-[#6b5bb0] dark:text-lavender",
          bgClass: "hv-tile-sleep",
        };
      case "cry":
        return {
          icon: "😢",
          label: "Crying",
          colorClass: "text-[#a3505f] dark:text-rose-300",
          bgClass: "hv-tile-cry",
        };
      case "uncertain":
        return {
          icon: "🌱",
          label: "Uncertain",
          colorClass: "text-sage-ink",
          bgClass: "hv-tile-uncertain",
        };
      default:
        return {
          icon: "💭",
          label: "Moment",
          colorClass: "text-sage-ink",
          bgClass: "hv-tile-uncertain",
        };
    }
  };

  const formatTime = (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getEventDetails = (event: Event) => {
    switch (event.type) {
      case "feed":
        return {
          icon: "local_drink",
          label: "Feed",
          sublabel: event.metadata?.feeding_type || "Feeding logged",
          colorClass: "text-[#b5653b] dark:text-peach",
          bgClass: "hv-tile-feed",
        };
      case "nap_start":
        return {
          icon: "bedtime",
          label: "Nap Started",
          sublabel: "Sleep time began",
          colorClass: "text-[#6b5bb0] dark:text-lavender",
          bgClass: "hv-tile-sleep",
        };
      case "nap_end":
        return {
          icon: "wb_sunny",
          label: "Woke Up",
          sublabel: event.duration
            ? `Slept ${event.duration} min`
            : "Nap ended",
          colorClass: "text-[#6b5bb0] dark:text-lavender",
          bgClass: "hv-tile-sleep",
        };
      case "cry":
        return {
          icon: "sentiment_sad",
          label: "Cry",
          sublabel: event.metadata?.intensity || "Cry logged",
          colorClass: "text-[#a3505f] dark:text-rose-300",
          bgClass: "hv-tile-cry",
        };
      default:
        return {
          icon: "radio_button_checked",
          label: "Event",
          sublabel: "Activity logged",
          colorClass: "text-sage-ink",
          bgClass: "hv-tile-uncertain",
        };
    }
  };

  const filteredEvents =
    filter === "all"
      ? events
      : events.filter((e) => {
          if (filter === "sleep")
            return e.type === "nap_start" || e.type === "nap_end";
          if (filter === "feed") return e.type === "feed";
          if (filter === "cry") return e.type === "cry";
          return true;
        });

  const groupedEvents = groupEventsByDate(filteredEvents);
  const groupedReassurances = groupReassurancesByDate(reassurances);
  const groupedMoments = groupMomentsByDate(moments);
  const eventDateKeys = Object.keys(groupedEvents);
  const reassuranceDateKeys = Object.keys(groupedReassurances);
  const momentDateKeys = Object.keys(groupedMoments);

  const isToday = (dateString: string): boolean => {
    const today = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    return dateString === today;
  };

  // Parse reassurance to get headline
  const parseReassurance = (text: string) => {
    if (!text) return { headline: "", supporting: "" };
    let cleanText = text.replace(/\n\n\*[^*]+\*$/, "").trim();
    cleanText = cleanText.replace(/\*Please remember[^*]+\*/gi, "").trim();
    const sentences = cleanText.split(/(?<=[.!?])\s+/);
    if (sentences.length <= 2) {
      return { headline: cleanText, supporting: "" };
    }
    const headline = sentences.slice(0, 2).join(" ");
    const supporting = sentences.slice(2).join(" ");
    return { headline, supporting };
  };

  if (loading) {
    return (
      <div className="bg-transparent dark:bg-transparent min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-sage/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-sage-ink text-2xl animate-pulse">
              history
            </span>
          </div>
          <p className="text-muted dark:text-dark-text-secondary text-base">
            Loading your log...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-transparent dark:bg-transparent min-h-screen flex flex-col font-inter transition-colors duration-200">
      <Navbar />

      {/* Tab Switcher */}
      <div className="w-full px-4 pt-4">
        <div className="max-w-[640px] mx-auto">
          <div role="tablist" aria-label="History sections" className="hv-card !rounded-full p-1 grid grid-cols-3 gap-1">
            {([
              { id: "moments", label: "Moments", short: "Moments", icon: "chat_bubble", count: moments.length },
              { id: "events", label: "Activity", short: "Activity", icon: "timeline", count: 0 },
              { id: "reassurances", label: "Reassurances", short: "Saved", icon: "favorite", count: reassurances.length },
            ] as const).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-label={tab.label}
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 min-w-0 px-2 py-2.5 rounded-full text-[13px] font-semibold transition-all ${
                    active
                      ? "hv-btn-primary"
                      : "text-muted dark:text-dark-text-secondary hover:bg-sage/10"
                  }`}
                >
                  <span className="hidden sm:inline-flex" aria-hidden="true">
                    <span className="material-symbols-outlined text-lg">{tab.icon}</span>
                  </span>
                  <span className="truncate sm:hidden">{tab.short}</span>
                  <span className="truncate hidden sm:inline">{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      className={`text-[11px] leading-none px-1.5 py-1 rounded-full ${
                        active ? "bg-white/25" : "bg-sage/15 text-sage-ink"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Tabs (only for events) */}
      {activeTab === "events" && (
        <div className="w-full">
          <div className="max-w-[640px] mx-auto px-5 pt-3">
            <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
              {[
                { id: "all", label: "All" },
                { id: "sleep", label: "Sleep" },
                { id: "feed", label: "Feeds" },
                { id: "cry", label: "Cries" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    filter === tab.id
                      ? "bg-ink dark:bg-dark-text-primary text-white dark:text-dark-bg"
                      : "bg-white dark:bg-dark-elevated text-muted dark:text-dark-text-secondary hover:bg-line dark:hover:bg-dark-border"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[640px] mx-auto px-5 py-6">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Moments Tab - Primary view per requirements */}
        {activeTab === "moments" && (
          <>
            {moments.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-sage/10 dark:bg-sage/20 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-sage-ink text-3xl">
                    favorite
                  </span>
                </div>
                <h2 className="text-ink dark:text-dark-text-primary text-lg font-semibold mb-2">
                  Your moments
                </h2>
                <p className="text-muted dark:text-dark-text-secondary text-sm mb-6">
                  A gentle look at your experiences. Start capturing moments to
                  see them here.
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full hv-btn-primary font-semibold"
                >
                  <span className="material-symbols-outlined text-lg">
                    chat_bubble
                  </span>
                  <span>Capture a Moment</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Header per design spec */}
                <div className="text-center mb-6">
                  <h2 className="text-ink dark:text-dark-text-primary text-[1.9rem] font-semibold mb-1">
                    Your <span className="hv-gradient-text italic">moments</span>
                  </h2>
                  <p className="text-muted dark:text-dark-text-secondary text-sm">
                    A gentle look at your experiences
                  </p>
                </div>

                {momentDateKeys.map((date) => (
                  <div key={date}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="size-8 rounded-xl hv-tile-uncertain flex items-center justify-center text-sage-ink">
                        <span className="material-symbols-outlined text-lg">
                          calendar_today
                        </span>
                      </div>
                      <h2 className="text-ink dark:text-dark-text-primary text-lg font-semibold">
                        {isToday(date) ? "Today" : date}
                      </h2>
                    </div>
                    <div className="space-y-3 pl-4">
                      {groupedMoments[date].map((moment, index) => {
                        const details = getMomentCategoryDetails(
                          moment.category,
                        );
                        return (
                          <div
                            key={moment.id}
                            className="relative flex items-start gap-4 hv-card !rounded-3xl p-4 transition-transform hover:-translate-y-0.5"
                          >
                            {index < groupedMoments[date].length - 1 && (
                              <div className="absolute left-[38px] top-[62px] w-0.5 h-[calc(100%-24px)] rounded-full bg-sage/15"></div>
                            )}
                            <div
                              className={`size-11 rounded-2xl ${details.bgClass} flex items-center justify-center flex-shrink-0`}
                            >
                              <span className="text-xl">{details.icon}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <span
                                  className={`text-xs font-semibold uppercase tracking-wider ${details.colorClass}`}
                                >
                                  {details.label}
                                </span>
                                <span className="text-subtle dark:text-dark-text-muted text-sm font-medium">
                                  {formatTime(moment.timestamp)}
                                </span>
                              </div>
                              <p className="text-ink dark:text-dark-text-primary text-sm leading-relaxed">
                                {moment.text_snapshot}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Events Tab */}
        {activeTab === "events" && (
          <>
            {filteredEvents.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-sage/10 dark:bg-sage/20 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-sage-ink text-3xl">
                    event_note
                  </span>
                </div>
                <h2 className="text-ink dark:text-dark-text-primary text-lg font-semibold mb-2">
                  No events yet
                </h2>
                <p className="text-muted dark:text-dark-text-secondary text-sm mb-6">
                  Start logging to see your baby&apos;s day here.
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full hv-btn-primary font-semibold"
                >
                  <span className="material-symbols-outlined text-lg">add</span>
                  <span>Log an Event</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-8">
                {eventDateKeys.map((date) => (
                  <div key={date}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="size-8 rounded-xl hv-tile-uncertain flex items-center justify-center text-sage-ink">
                        <span className="material-symbols-outlined text-lg">
                          calendar_today
                        </span>
                      </div>
                      <h2 className="text-ink dark:text-dark-text-primary text-lg font-semibold">
                        {isToday(date) ? "Today" : date}
                      </h2>
                    </div>
                    <div className="space-y-3 pl-4">
                      {groupedEvents[date].map((event, index) => {
                        const details = getEventDetails(event);
                        return (
                          <div
                            key={event.id}
                            className="relative flex items-start gap-4 hv-card !rounded-3xl p-4 transition-transform hover:-translate-y-0.5"
                          >
                            {index < groupedEvents[date].length - 1 && (
                              <div className="absolute left-[38px] top-[62px] w-0.5 h-[calc(100%-24px)] rounded-full bg-sage/15"></div>
                            )}
                            <div
                              className={`size-11 rounded-2xl ${details.bgClass} flex items-center justify-center flex-shrink-0`}
                            >
                              <span
                                className={`material-symbols-outlined text-xl ${details.colorClass}`}
                              >
                                {details.icon}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h3 className="text-ink dark:text-dark-text-primary text-base font-semibold">
                                  {details.label}
                                </h3>
                                <span className="text-subtle dark:text-dark-text-muted text-sm font-medium">
                                  {formatTime(event.timestamp)}
                                </span>
                              </div>
                              <p className="text-muted dark:text-dark-text-secondary text-sm">
                                {details.sublabel}
                              </p>
                              {event.notes && (
                                <p className="text-subtle dark:text-dark-text-muted text-xs mt-2 italic">
                                  &quot;{event.notes}&quot;
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Reassurances Tab */}
        {activeTab === "reassurances" && (
          <>
            {reassurances.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-sage/10 dark:bg-sage/20 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-sage-ink text-3xl">
                    favorite
                  </span>
                </div>
                <h2 className="text-ink dark:text-dark-text-primary text-lg font-semibold mb-2">
                  No reassurances yet
                </h2>
                <p className="text-muted dark:text-dark-text-secondary text-sm mb-6">
                  Get your first reassurance to see it saved here.
                </p>
                <Link
                  href="/reassurance"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full hv-btn-primary font-semibold"
                >
                  <span className="material-symbols-outlined text-lg">
                    auto_awesome
                  </span>
                  <span>Get Reassurance</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-8">
                {reassuranceDateKeys.map((date) => (
                  <div key={date}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="size-8 rounded-xl hv-tile-uncertain flex items-center justify-center text-sage-ink">
                        <span className="material-symbols-outlined text-lg">
                          calendar_today
                        </span>
                      </div>
                      <h2 className="text-ink dark:text-dark-text-primary text-lg font-semibold">
                        {isToday(date) ? "Today" : date}
                      </h2>
                    </div>
                    <div className="space-y-3 pl-4">
                      {groupedReassurances[date].map((item) => {
                        const { headline } = parseReassurance(item.reassurance);
                        const isExpanded = expandedReassurance === item.id;
                        return (
                          <div
                            key={item.id}
                            className="hv-card overflow-hidden"
                          >
                            <button
                              onClick={() =>
                                setExpandedReassurance(
                                  isExpanded ? null : item.id,
                                )
                              }
                              className="w-full flex items-start gap-4 p-4 text-left hover:bg-white/40 dark:hover:bg-white/5 transition-colors"
                            >
                              <div className="size-11 rounded-2xl hv-tile-uncertain flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-xl text-sage-ink">
                                  favorite
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <h3 className="text-ink dark:text-dark-text-primary text-base font-semibold">
                                    Reassurance
                                  </h3>
                                  <span className="text-subtle dark:text-dark-text-muted text-sm font-medium">
                                    {formatTime(item.createdAt)}
                                  </span>
                                </div>
                                <p className="text-muted dark:text-dark-text-secondary text-sm line-clamp-2">
                                  {headline}
                                </p>
                              </div>
                              <span
                                className={`material-symbols-outlined text-muted dark:text-dark-text-secondary transition-transform ${isExpanded ? "rotate-180" : ""}`}
                              >
                                expand_more
                              </span>
                            </button>

                            {isExpanded && (
                              <div className="px-4 pb-4 border-t border-line dark:border-dark-border">
                                <div className="pt-4 space-y-4">
                                  {/* Full reassurance */}
                                  <div>
                                    <p className="text-ink dark:text-dark-text-primary text-[15px] leading-relaxed">
                                      {item.reassurance}
                                    </p>
                                  </div>

                                  {/* Explanation */}
                                  {item.explanation && (
                                    <div className="bg-cream/80 dark:bg-dark-elevated rounded-[1.1rem] p-3.5">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-sage-ink text-lg">
                                          help_outline
                                        </span>
                                        <span className="text-xs font-semibold text-muted dark:text-dark-text-secondary uppercase">
                                          Why this happens
                                        </span>
                                      </div>
                                      <p className="text-ink dark:text-dark-text-primary text-sm leading-relaxed">
                                        {item.explanation}
                                      </p>
                                    </div>
                                  )}

                                  {/* Suggestion */}
                                  {item.suggestionTitle && (
                                    <div className="bg-cream/80 dark:bg-dark-elevated rounded-[1.1rem] p-3.5">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-sage-ink text-lg">
                                          lightbulb
                                        </span>
                                        <span className="text-xs font-semibold text-muted dark:text-dark-text-secondary uppercase">
                                          Suggestion
                                        </span>
                                      </div>
                                      <p className="text-ink dark:text-dark-text-primary text-sm font-medium mb-1">
                                        {item.suggestionTitle}
                                      </p>
                                      {item.suggestionDescription && (
                                        <p className="text-muted dark:text-dark-text-secondary text-sm">
                                          {item.suggestionDescription}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  {/* Context stats */}
                                  <div className="flex items-center gap-4 pt-2 text-xs text-subtle dark:text-dark-text-muted">
                                    <span>Baby: {item.babyAgeWeeks} weeks</span>
                                    <span>•</span>
                                    <span>{item.feedsLast24h} feeds</span>
                                    <span>•</span>
                                    <span>{item.napsLast24h} naps</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Saved reassurances carry the same medical disclaimer */}
            {reassurances.length > 0 && (
              <ReassuranceDisclaimer className="mt-6" />
            )}
          </>
        )}
      </main>

      {/* Floating Add Button */}
      <Link
        href="/dashboard"
        className="fixed bottom-6 right-6 size-14 rounded-2xl hv-hero-action flex items-center justify-center transition-all active:scale-95"
        aria-label="Add a moment"
      >
        <span className="material-symbols-outlined text-white text-2xl relative z-10">
          add
        </span>
      </Link>

      <div className="h-24"></div>
    </div>
  );
}

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="bg-transparent dark:bg-transparent min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-sage/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-sage-ink text-2xl animate-pulse">
              history
            </span>
          </div>
          <p className="text-muted dark:text-dark-text-secondary text-base">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}

export default function HistoryPage() {
  return (
    <AuthWrapper>
      <HistoryContent />
    </AuthWrapper>
  );
}

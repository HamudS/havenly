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
          colorClass: "text-[#6e8579]",
          bgClass: "bg-[#a8c2b5]/15",
        };
      case "sleep":
        return {
          icon: "😴",
          label: "Sleep",
          colorClass: "text-[#7d7293]",
          bgClass: "bg-[#ebe7f3]",
        };
      case "cry":
        return {
          icon: "😢",
          label: "Crying",
          colorClass: "text-[#8c7979]",
          bgClass: "bg-[#f5e8e8]",
        };
      case "uncertain":
        return {
          icon: "🌱",
          label: "Uncertain",
          colorClass: "text-[#6b7c6e]",
          bgClass: "bg-[#e6ddd3]/50",
        };
      default:
        return {
          icon: "💭",
          label: "Moment",
          colorClass: "text-[#a8c2b5]",
          bgClass: "bg-[#a8c2b5]/10",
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
          colorClass: "text-[#6e8579]",
          bgClass: "bg-[#a8c2b5]/15",
        };
      case "nap_start":
        return {
          icon: "bedtime",
          label: "Nap Started",
          sublabel: "Sleep time began",
          colorClass: "text-[#7d7293]",
          bgClass: "bg-[#ebe7f3]",
        };
      case "nap_end":
        return {
          icon: "wb_sunny",
          label: "Woke Up",
          sublabel: event.duration
            ? `Slept ${event.duration} min`
            : "Nap ended",
          colorClass: "text-[#7d7293]",
          bgClass: "bg-[#ebe7f3]",
        };
      case "cry":
        return {
          icon: "sentiment_sad",
          label: "Cry",
          sublabel: event.metadata?.intensity || "Cry logged",
          colorClass: "text-[#8c7979]",
          bgClass: "bg-[#f5e8e8]",
        };
      default:
        return {
          icon: "radio_button_checked",
          label: "Event",
          sublabel: "Activity logged",
          colorClass: "text-[#a8c2b5]",
          bgClass: "bg-[#a8c2b5]/10",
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
      <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[#a8c2b5] text-2xl animate-pulse">
              history
            </span>
          </div>
          <p className="text-[#757575] dark:text-dark-text-secondary text-base">
            Loading your log...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex flex-col font-inter transition-colors duration-200">
      <Navbar />

      {/* Tab Switcher */}
      <div className="w-full bg-white/50 dark:bg-dark-card/50 border-b border-[#e8e5e1] dark:border-dark-border">
        <div className="max-w-[960px] mx-auto px-5 py-3">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("moments")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === "moments"
                  ? "bg-[#a8c2b5] text-white shadow-sm"
                  : "bg-white dark:bg-dark-elevated text-[#757575] dark:text-dark-text-secondary hover:bg-[#a8c2b5]/10"
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                chat_bubble
              </span>
              <span>Moments</span>
              {moments.length > 0 && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === "moments"
                      ? "bg-white/20"
                      : "bg-[#a8c2b5]/20 text-[#a8c2b5]"
                  }`}
                >
                  {moments.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("events")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === "events"
                  ? "bg-[#a8c2b5] text-white shadow-sm"
                  : "bg-white dark:bg-dark-elevated text-[#757575] dark:text-dark-text-secondary hover:bg-[#a8c2b5]/10"
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                timeline
              </span>
              <span>Activity</span>
            </button>
            <button
              onClick={() => setActiveTab("reassurances")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === "reassurances"
                  ? "bg-[#a8c2b5] text-white shadow-sm"
                  : "bg-white dark:bg-dark-elevated text-[#757575] dark:text-dark-text-secondary hover:bg-[#a8c2b5]/10"
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                favorite
              </span>
              <span>Reassurances</span>
              {reassurances.length > 0 && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === "reassurances"
                      ? "bg-white/20"
                      : "bg-[#a8c2b5]/20 text-[#a8c2b5]"
                  }`}
                >
                  {reassurances.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs (only for events) */}
      {activeTab === "events" && (
        <div className="w-full bg-white/30 dark:bg-dark-card/30 border-b border-[#e8e5e1]/50 dark:border-dark-border/50">
          <div className="max-w-[960px] mx-auto px-5 py-2">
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
                      ? "bg-[#4A4A4A] dark:bg-dark-text-primary text-white dark:text-dark-bg"
                      : "bg-white dark:bg-dark-elevated text-[#757575] dark:text-dark-text-secondary hover:bg-[#e8e5e1] dark:hover:bg-dark-border"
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
      <main className="flex-1 w-full max-w-[960px] mx-auto px-5 py-6">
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
                <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-[#a8c2b5] text-3xl">
                    favorite
                  </span>
                </div>
                <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-lg font-semibold mb-2">
                  Your moments
                </h2>
                <p className="text-[#757575] dark:text-dark-text-secondary text-sm mb-6">
                  A gentle look at your experiences. Start capturing moments to
                  see them here.
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#a8c2b5] text-white font-medium hover:bg-[#97b3a4] transition-colors"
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
                  <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-xl font-semibold mb-1">
                    Your moments
                  </h2>
                  <p className="text-[#757575] dark:text-dark-text-secondary text-sm">
                    A gentle look at your experiences
                  </p>
                </div>

                {momentDateKeys.map((date) => (
                  <div key={date}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="size-8 rounded-full bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 flex items-center justify-center text-[#a8c2b5]">
                        <span className="material-symbols-outlined text-lg">
                          calendar_today
                        </span>
                      </div>
                      <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-base font-semibold">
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
                            className="relative flex items-start gap-4 bg-white dark:bg-dark-card rounded-xl p-4 shadow-[0_2px_10px_-2px_rgba(74,74,74,0.08)] dark:shadow-dark-card hover:shadow-md transition-shadow"
                          >
                            {index < groupedMoments[date].length - 1 && (
                              <div className="absolute left-[38px] top-[60px] w-0.5 h-[calc(100%-20px)] bg-[#e8e5e1] dark:bg-dark-border"></div>
                            )}
                            <div
                              className={`size-11 rounded-full ${details.bgClass} dark:opacity-80 flex items-center justify-center flex-shrink-0`}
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
                                <span className="text-[#9a9a9a] dark:text-dark-text-muted text-sm font-medium">
                                  {formatTime(moment.timestamp)}
                                </span>
                              </div>
                              <p className="text-[#4A4A4A] dark:text-dark-text-primary text-sm leading-relaxed">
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
                <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-[#a8c2b5] text-3xl">
                    event_note
                  </span>
                </div>
                <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-lg font-semibold mb-2">
                  No events yet
                </h2>
                <p className="text-[#757575] dark:text-dark-text-secondary text-sm mb-6">
                  Start logging to see your baby&apos;s day here.
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#a8c2b5] text-white font-medium hover:bg-[#97b3a4] transition-colors"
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
                      <div className="size-8 rounded-full bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 flex items-center justify-center text-[#a8c2b5]">
                        <span className="material-symbols-outlined text-lg">
                          calendar_today
                        </span>
                      </div>
                      <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-base font-semibold">
                        {isToday(date) ? "Today" : date}
                      </h2>
                    </div>
                    <div className="space-y-3 pl-4">
                      {groupedEvents[date].map((event, index) => {
                        const details = getEventDetails(event);
                        return (
                          <div
                            key={event.id}
                            className="relative flex items-start gap-4 bg-white dark:bg-dark-card rounded-xl p-4 shadow-[0_2px_10px_-2px_rgba(74,74,74,0.08)] dark:shadow-dark-card hover:shadow-md transition-shadow"
                          >
                            {index < groupedEvents[date].length - 1 && (
                              <div className="absolute left-[38px] top-[60px] w-0.5 h-[calc(100%-20px)] bg-[#e8e5e1] dark:bg-dark-border"></div>
                            )}
                            <div
                              className={`size-11 rounded-full ${details.bgClass} dark:opacity-80 flex items-center justify-center flex-shrink-0`}
                            >
                              <span
                                className={`material-symbols-outlined text-xl ${details.colorClass}`}
                              >
                                {details.icon}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h3 className="text-[#4A4A4A] dark:text-dark-text-primary text-base font-semibold">
                                  {details.label}
                                </h3>
                                <span className="text-[#9a9a9a] dark:text-dark-text-muted text-sm font-medium">
                                  {formatTime(event.timestamp)}
                                </span>
                              </div>
                              <p className="text-[#757575] dark:text-dark-text-secondary text-sm">
                                {details.sublabel}
                              </p>
                              {event.notes && (
                                <p className="text-[#9a9a9a] dark:text-dark-text-muted text-xs mt-2 italic">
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
                <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-[#a8c2b5] text-3xl">
                    favorite
                  </span>
                </div>
                <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-lg font-semibold mb-2">
                  No reassurances yet
                </h2>
                <p className="text-[#757575] dark:text-dark-text-secondary text-sm mb-6">
                  Get your first reassurance to see it saved here.
                </p>
                <Link
                  href="/reassurance"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#a8c2b5] text-white font-medium hover:bg-[#97b3a4] transition-colors"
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
                      <div className="size-8 rounded-full bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 flex items-center justify-center text-[#a8c2b5]">
                        <span className="material-symbols-outlined text-lg">
                          calendar_today
                        </span>
                      </div>
                      <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-base font-semibold">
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
                            className="bg-white dark:bg-dark-card rounded-xl shadow-[0_2px_10px_-2px_rgba(74,74,74,0.08)] dark:shadow-dark-card overflow-hidden"
                          >
                            <button
                              onClick={() =>
                                setExpandedReassurance(
                                  isExpanded ? null : item.id,
                                )
                              }
                              className="w-full flex items-start gap-4 p-4 text-left hover:bg-[#FAF9F7] dark:hover:bg-dark-elevated transition-colors"
                            >
                              <div className="size-11 rounded-full bg-[#a8c2b5]/15 dark:bg-[#a8c2b5]/25 flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-xl text-[#a8c2b5]">
                                  favorite
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <h3 className="text-[#4A4A4A] dark:text-dark-text-primary text-base font-semibold">
                                    Reassurance
                                  </h3>
                                  <span className="text-[#9a9a9a] dark:text-dark-text-muted text-sm font-medium">
                                    {formatTime(item.createdAt)}
                                  </span>
                                </div>
                                <p className="text-[#757575] dark:text-dark-text-secondary text-sm line-clamp-2">
                                  {headline}
                                </p>
                              </div>
                              <span
                                className={`material-symbols-outlined text-[#757575] dark:text-dark-text-secondary transition-transform ${isExpanded ? "rotate-180" : ""}`}
                              >
                                expand_more
                              </span>
                            </button>

                            {isExpanded && (
                              <div className="px-4 pb-4 border-t border-[#e8e5e1] dark:border-dark-border">
                                <div className="pt-4 space-y-4">
                                  {/* Full reassurance */}
                                  <div>
                                    <p className="text-[#4A4A4A] dark:text-dark-text-primary text-[15px] leading-relaxed">
                                      {item.reassurance}
                                    </p>
                                  </div>

                                  {/* Explanation */}
                                  {item.explanation && (
                                    <div className="bg-[#FAF9F7] dark:bg-dark-elevated rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-[#a8c2b5] text-lg">
                                          help_outline
                                        </span>
                                        <span className="text-xs font-semibold text-[#757575] dark:text-dark-text-secondary uppercase">
                                          Why this happens
                                        </span>
                                      </div>
                                      <p className="text-[#4A4A4A] dark:text-dark-text-primary text-sm leading-relaxed">
                                        {item.explanation}
                                      </p>
                                    </div>
                                  )}

                                  {/* Suggestion */}
                                  {item.suggestionTitle && (
                                    <div className="bg-[#FAF9F7] dark:bg-dark-elevated rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-[#a8c2b5] text-lg">
                                          lightbulb
                                        </span>
                                        <span className="text-xs font-semibold text-[#757575] dark:text-dark-text-secondary uppercase">
                                          Suggestion
                                        </span>
                                      </div>
                                      <p className="text-[#4A4A4A] dark:text-dark-text-primary text-sm font-medium mb-1">
                                        {item.suggestionTitle}
                                      </p>
                                      {item.suggestionDescription && (
                                        <p className="text-[#757575] dark:text-dark-text-secondary text-sm">
                                          {item.suggestionDescription}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  {/* Context stats */}
                                  <div className="flex items-center gap-4 pt-2 text-xs text-[#9a9a9a] dark:text-dark-text-muted">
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
        className="fixed bottom-6 right-6 size-14 rounded-full bg-[#a8c2b5] flex items-center justify-center shadow-[0_4px_20px_-2px_rgba(168,194,181,0.5)] hover:bg-[#97b3a4] hover:shadow-[0_6px_25px_-2px_rgba(168,194,181,0.6)] transition-all active:scale-95"
      >
        <span className="material-symbols-outlined text-white text-2xl">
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
      <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[#a8c2b5] text-2xl animate-pulse">
              history
            </span>
          </div>
          <p className="text-[#757575] dark:text-dark-text-secondary text-base">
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

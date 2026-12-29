"use client";

import { RequireAuth } from "@/components/AuthGuard";
import { useState, useCallback } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { CategorySelectionModal } from "@/components/CategorySelectionModal";
import { SentenceSelectionModal } from "@/components/SentenceSelectionModal";
import { MomentSubmissionModal } from "@/components/MomentSubmissionModal";
import { AgeContextCard } from "@/components/AgeContextCard";
import { useBabyProfile } from "@/hooks/useBabyProfile";
import { useRecentMoments } from "@/hooks/useMoments";
import type { MomentCategory, PresetSentence } from "@/types";

function DashboardContent() {
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showSentenceModal, setShowSentenceModal] = useState(false);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<MomentCategory | null>(null);
  const [selectedSentence, setSelectedSentence] =
    useState<PresetSentence | null>(null);
  const [momentText, setMomentText] = useState("");

  // Fetch baby profile
  const { data: babyProfileData } = useBabyProfile();
  const babyId = babyProfileData?.baby?.id || null;

  // Fetch recent moments
  const { data: recentMoments = [], isLoading: momentsLoading } =
    useRecentMoments(babyId, 5);

  const handleOpenCategoryModal = useCallback(() => {
    setShowCategoryModal(true);
  }, []);

  const handleCloseCategoryModal = useCallback(() => {
    setShowCategoryModal(false);
  }, []);

  const handleCategorySelect = useCallback((category: MomentCategory) => {
    setSelectedCategory(category);
    setShowCategoryModal(false);
    setShowSentenceModal(true);
  }, []);

  const handleCloseSentenceModal = useCallback(() => {
    setShowSentenceModal(false);
  }, []);

  const handleSentenceSelect = useCallback((sentence: PresetSentence) => {
    setSelectedSentence(sentence);
    setMomentText(sentence.text);
    setShowSentenceModal(false);
    setShowSubmissionModal(true);
  }, []);

  const handleCustomText = useCallback(() => {
    setSelectedSentence(null);
    setMomentText("");
    setShowSentenceModal(false);
    setShowSubmissionModal(true);
  }, []);

  const handleCloseSubmissionModal = useCallback(() => {
    setShowSubmissionModal(false);
  }, []);

  const handleSubmissionSuccess = useCallback(() => {
    // Reset state after successful submission
    setSelectedCategory(null);
    setSelectedSentence(null);
    setMomentText("");
  }, []);

  const formatTimeAgo = (timestamp: Date | string) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMins = Math.floor((now.getTime() - then.getTime()) / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} mins ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return `${Math.floor(diffHours / 24)} day${Math.floor(diffHours / 24) > 1 ? "s" : ""} ago`;
  };

  const getCategoryIcon = (category: MomentCategory) => {
    switch (category) {
      case "feed":
        return "🍼";
      case "sleep":
        return "😴";
      case "cry":
        return "😢";
      case "uncertain":
        return "🌱";
      default:
        return "💭";
    }
  };

  const getCategoryLabel = (category: MomentCategory) => {
    switch (category) {
      case "feed":
        return "Feeding";
      case "sleep":
        return "Sleep";
      case "cry":
        return "Crying";
      case "uncertain":
        return "Uncertain";
      default:
        return "Moment";
    }
  };

  const babyName = babyProfileData?.baby?.name;
  const hour = new Date().getHours();
  const greeting =
    hour < 5 ? "Hello, night owl" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const tileClass = (category: MomentCategory) =>
    category === "feed"
      ? "hv-tile-feed"
      : category === "sleep"
        ? "hv-tile-sleep"
        : category === "cry"
          ? "hv-tile-cry"
          : "hv-tile-uncertain";

  return (
    <div className="min-h-screen bg-transparent dark:bg-transparent transition-colors duration-200 font-inter">
      <Navbar showBack={false} />

      {/* Main */}
      <main className="px-5 pb-12">
        <div className="max-w-[560px] mx-auto">
          {/* Welcome Message */}
          <div className="mb-7 mt-7 hv-fade-up">
            <p className="hv-eyebrow mb-4">
              <span className="material-symbols-outlined text-[16px]">favorite</span>
              {greeting}
              {babyName ? ` to you and ${babyName}` : ""}
            </p>
            <h1 className="text-[2.15rem] leading-[1.1] font-semibold text-ink dark:text-dark-text-primary">
              Whatever happened, <span className="hv-gradient-text italic">you&apos;re not alone.</span>
            </h1>
            <p className="text-base text-muted dark:text-dark-text-secondary mt-3">
              We&apos;re here to help you make sense of it
            </p>
          </div>

          {/* Primary Action Button - "What just happened?" */}
          <button
            onClick={handleOpenCategoryModal}
            className="hv-hero-action w-full mb-4 rounded-[2rem] p-6 text-left transition-transform active:scale-[0.98] cursor-pointer hv-fade-up hv-delay-1"
          >
            <div className="relative z-10 flex items-end justify-between gap-4 min-h-[128px]">
              <div className="flex flex-col gap-3">
                <span className="size-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>
                    chat_bubble
                  </span>
                </span>
                <span>
                  <span className="block font-display text-2xl font-semibold tracking-tight">
                    What just happened?
                  </span>
                  <span className="block text-sm text-white/85 mt-1">
                    Tell us in a tap, and get calm, clear guidance
                  </span>
                </span>
              </div>
              <span className="size-11 shrink-0 rounded-full bg-white text-sage-ink dark:text-[#2b4e40] flex items-center justify-center shadow-lg">
                <span className="material-symbols-outlined">arrow_forward</span>
              </span>
            </div>
          </button>

          {/* Secondary Action Button - "Is today okay?" */}
          <Link
            href="/reassurance?secondary=true"
            className="hv-card mb-8 flex items-center gap-4 px-5 py-4 transition-transform active:scale-[0.98] hover:scale-[1.01] hv-fade-up hv-delay-2"
          >
            <span className="size-11 rounded-2xl hv-tile-sleep flex items-center justify-center text-lavender">
              <span className="material-symbols-outlined" style={{ fontSize: "24px" }}>
                auto_awesome
              </span>
            </span>
            <span className="flex-1">
              <span className="block text-base font-semibold text-ink dark:text-dark-text-primary">Is today okay?</span>
              <span className="block text-sm text-muted dark:text-dark-text-secondary">A gentle look at the whole day</span>
            </span>
            <span className="material-symbols-outlined text-muted dark:text-dark-text-secondary">chevron_right</span>
          </Link>

          {/* Age Context Card - Passive, zero-input reassurance */}
          <div className="mb-8 hv-fade-up hv-delay-3">
            <AgeContextCard />
          </div>

          {/* Recent Moments Timeline */}
          <div className="hv-card p-5 hv-fade-up hv-delay-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted dark:text-dark-text-secondary">
                Recent Moments
              </h3>
              <Link
                href="/history"
                className="text-sm font-semibold text-sage-ink inline-flex items-center gap-1"
              >
                View all
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>
            </div>

            {/* Loading State */}
            {momentsLoading && (
              <div className="flex flex-col gap-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-line dark:bg-dark-border" />
                    <div className="flex-1">
                      <div className="h-4 bg-line dark:bg-dark-border rounded w-3/4 mb-2" />
                      <div className="h-3 bg-line dark:bg-dark-border rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!momentsLoading && recentMoments.length === 0 && (
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 aspect-square hv-tile-uncertain">
                  <span
                    className="material-symbols-outlined text-sage-ink"
                    style={{ fontSize: "24px" }}
                  >
                    favorite
                  </span>
                </div>
                <h3 className="font-semibold mb-1 text-ink dark:text-dark-text-primary">
                  You&apos;re just getting started
                </h3>
                <p className="text-sm text-muted dark:text-dark-text-secondary">
                  Tap &quot;What just happened?&quot; above to capture your first moment.
                </p>
              </div>
            )}

            {/* Moments Timeline */}
            {!momentsLoading && recentMoments.length > 0 && (
              <ul className="flex flex-col gap-2">
                {recentMoments.slice(0, 3).map((moment) => (
                  <li
                    key={moment.id}
                    className="flex items-start gap-4 rounded-2xl p-2 -mx-2"
                  >
                    <div
                      className={`w-11 h-11 shrink-0 rounded-2xl flex items-center justify-center text-xl ${tileClass(moment.category)}`}
                    >
                      {getCategoryIcon(moment.category)}
                    </div>
                    <div className="min-w-0 pt-0.5">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-sage-ink">
                          {getCategoryLabel(moment.category)}
                        </span>
                        <span className="text-xs text-muted dark:text-dark-text-secondary">
                          {formatTimeAgo(moment.timestamp)}
                        </span>
                      </div>
                      {moment.textSnapshot && (
                        <p className="text-sm text-ink dark:text-dark-text-primary leading-relaxed">
                          {moment.textSnapshot}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>

      {/* Category Selection Modal */}
      <CategorySelectionModal
        isOpen={showCategoryModal}
        onClose={handleCloseCategoryModal}
        onSelectCategory={handleCategorySelect}
      />

      {/* Sentence Selection Modal */}
      <SentenceSelectionModal
        isOpen={showSentenceModal}
        category={selectedCategory}
        onClose={handleCloseSentenceModal}
        onSelectSentence={handleSentenceSelect}
        onCustomText={handleCustomText}
      />

      {/* Moment Submission Modal */}
      <MomentSubmissionModal
        isOpen={showSubmissionModal}
        category={selectedCategory}
        presetId={selectedSentence?.id}
        initialText={momentText}
        babyId={babyId}
        onClose={handleCloseSubmissionModal}
        onSuccess={handleSubmissionSuccess}
      />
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

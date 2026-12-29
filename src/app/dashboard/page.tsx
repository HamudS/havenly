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

  return (
    <div
      className="min-h-screen bg-[#FAF9F7] dark:bg-dark-bg transition-colors duration-200"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <Navbar showBack={false} />

      {/* Main */}
      <main className="px-6 pb-10">
        <div className="max-w-[960px] mx-auto">
          {/* Welcome Message */}
          <div className="text-center mb-8 mt-4">
            <h1 className="text-3xl font-semibold mb-3 text-[#4A4A4A] dark:text-dark-text-primary">
              What just happened?
            </h1>
            <p className="text-base text-[#757575] dark:text-dark-text-secondary">
              We&apos;re here to help you make sense of it
            </p>
          </div>

          {/* Primary Action Button - "What just happened?" */}
          <button
            onClick={handleOpenCategoryModal}
            className="w-full mb-4 rounded-2xl transition-all active:scale-[0.98] cursor-pointer hover:shadow-lg bg-[#a8c2b5] text-white"
            style={{ height: "160px" }}
          >
            <div className="flex flex-col items-center justify-center gap-3">
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "48px" }}
              >
                chat_bubble
              </span>
              <span className="text-xl font-semibold tracking-tight">
                What just happened?
              </span>
            </div>
          </button>

          {/* Secondary Action Button - "Is today okay?" */}
          <Link href="/reassurance?secondary=true">
            <button className="w-full mb-8 rounded-2xl transition-all active:scale-[0.98] cursor-pointer hover:shadow-md bg-white dark:bg-dark-card border-2 border-[#a8c2b5]/30 text-[#4A4A4A] dark:text-dark-text-primary py-6">
              <div className="flex items-center justify-center gap-3">
                <span
                  className="material-symbols-outlined text-[#a8c2b5]"
                  style={{ fontSize: "28px" }}
                >
                  auto_awesome
                </span>
                <span className="text-base font-semibold">Is today okay?</span>
              </div>
            </button>
          </Link>

          {/* Age Context Card - Passive, zero-input reassurance */}
          <div className="mb-8">
            <AgeContextCard />
          </div>

          {/* Recent Moments Timeline */}
          <div className="rounded-xl p-5 bg-white dark:bg-dark-card border border-[#e8e5e1] dark:border-dark-border">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#757575] dark:text-dark-text-secondary">
                Recent Moments
              </h3>
              <Link
                href="/history"
                className="text-xs font-medium text-[#a8c2b5]"
              >
                View all
              </Link>
            </div>

            {/* Loading State */}
            {momentsLoading && (
              <div className="flex flex-col gap-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#e8e5e1] dark:bg-dark-border" />
                    <div className="flex-1">
                      <div className="h-4 bg-[#e8e5e1] dark:bg-dark-border rounded w-3/4 mb-2" />
                      <div className="h-3 bg-[#e8e5e1] dark:bg-dark-border rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!momentsLoading && recentMoments.length === 0 && (
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 aspect-square bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20">
                  <span
                    className="material-symbols-outlined text-[#a8c2b5]"
                    style={{ fontSize: "24px" }}
                  >
                    favorite
                  </span>
                </div>
                <h3 className="font-semibold mb-1 text-[#4A4A4A] dark:text-dark-text-primary">
                  You&apos;re just getting started
                </h3>
                <p className="text-sm text-[#757575] dark:text-dark-text-secondary">
                  Tap &quot;What just happened?&quot; above to capture your first moment.
                </p>
              </div>
            )}

            {/* Moments Timeline */}
            {!momentsLoading && recentMoments.length > 0 && (
              <div className="flex flex-col gap-0">
                {recentMoments.slice(0, 3).map((moment, index) => (
                  <div
                    key={moment.id}
                    className="grid grid-cols-[40px_1fr] gap-x-4"
                  >
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full z-10 flex items-center justify-center text-xl bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20">
                        {getCategoryIcon(moment.category)}
                      </div>
                      {index < recentMoments.slice(0, 3).length - 1 && (
                        <div className="w-0.5 grow my-1 rounded-full bg-[#a8c2b5]/20 dark:bg-[#a8c2b5]/30" />
                      )}
                    </div>
                    <div
                      className={
                        index < recentMoments.slice(0, 3).length - 1
                          ? "pb-5 pt-1"
                          : "pt-1"
                      }
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#a8c2b5]">
                          {getCategoryLabel(moment.category)}
                        </span>
                        <span className="text-xs text-[#757575] dark:text-dark-text-secondary">
                          {formatTimeAgo(moment.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-[#4A4A4A] dark:text-dark-text-primary leading-relaxed">
                        {moment.textSnapshot}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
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

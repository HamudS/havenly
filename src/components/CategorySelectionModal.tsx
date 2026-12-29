"use client";

import { useCallback, useEffect } from "react";
import type { MomentCategory } from "@/types";

interface CategorySelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory: (category: MomentCategory) => void;
}

interface CategoryOption {
  id: MomentCategory;
  emoji: string;
  tile: string;
  label: string;
}

const categories: CategoryOption[] = [
  { id: "feed", emoji: "🍼", label: "Feeding moment", tile: "hv-tile-feed" },
  { id: "sleep", emoji: "😴", label: "Sleep / nap moment", tile: "hv-tile-sleep" },
  { id: "cry", emoji: "😢", label: "Crying / fussiness", tile: "hv-tile-cry" },
  { id: "uncertain", emoji: "🌱", label: "Something feels off / I'm unsure", tile: "hv-tile-uncertain" },
];

export function CategorySelectionModal({
  isOpen,
  onClose,
  onSelectCategory,
}: CategorySelectionModalProps) {
  const handleCategoryClick = useCallback(
    (category: MomentCategory) => {
      onSelectCategory(category);
    },
    [onSelectCategory],
  );

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  // Handle escape key to close modal
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1a1824]/40 backdrop-blur-md transition-opacity"
      onClick={handleBackdropClick}
    >
      <div className="absolute bottom-0 left-0 right-0 bg-cream dark:bg-dark-card rounded-t-[2.25rem] p-6 pt-3 pb-8 shadow-[0_-20px_60px_-20px_rgba(38,36,46,0.45)] border-t border-white/70 dark:border-dark-border sm:max-w-[640px] sm:mx-auto animate-slide-up">
        <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-line dark:bg-dark-border" aria-hidden="true" />
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-semibold text-ink dark:text-dark-text-primary">
            What just happened?
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-line dark:hover:bg-dark-border transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-muted dark:text-dark-text-secondary">
              close
            </span>
          </button>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-1 gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className="flex items-center gap-4 p-5 rounded-2xl bg-white/85 dark:bg-dark-elevated border-2 border-transparent shadow-sm hover:border-sage/40 hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
              style={{ minHeight: "80px" }}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl ${category.tile}`}>
                {category.emoji}
              </div>
              <span className="text-base font-medium text-ink dark:text-dark-text-primary text-left flex-1">
                {category.label}
              </span>
              <span className="material-symbols-outlined text-sage-ink">
                chevron_right
              </span>
            </button>
          ))}
        </div>

        {/* Gentle close hint */}
        <p className="text-center text-xs text-muted dark:text-dark-text-secondary mt-6">
          Take your time
        </p>
      </div>
    </div>
  );
}

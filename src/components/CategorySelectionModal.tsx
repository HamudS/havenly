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
  label: string;
}

const categories: CategoryOption[] = [
  { id: "feed", emoji: "🍼", label: "Feeding moment" },
  { id: "sleep", emoji: "😴", label: "Sleep / nap moment" },
  { id: "cry", emoji: "😢", label: "Crying / fussiness" },
  { id: "uncertain", emoji: "🌱", label: "Something feels off / I'm unsure" },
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
    [onSelectCategory]
  );

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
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
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm transition-opacity"
      onClick={handleBackdropClick}
    >
      <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-dark-card rounded-t-3xl p-6 pb-8 shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary">
            What just happened?
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e8e5e1] dark:hover:bg-dark-border transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-[#757575] dark:text-dark-text-secondary">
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
              className="flex items-center gap-4 p-5 rounded-2xl bg-[#a8c2b5]/8 dark:bg-dark-elevated border-2 border-transparent hover:border-[#a8c2b5]/30 hover:bg-[#a8c2b5]/12 active:scale-[0.98] transition-all cursor-pointer"
              style={{ minHeight: "80px" }}
            >
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-3xl bg-white dark:bg-dark-card">
                {category.emoji}
              </div>
              <span className="text-base font-medium text-[#4A4A4A] dark:text-dark-text-primary text-left flex-1">
                {category.label}
              </span>
              <span className="material-symbols-outlined text-[#a8c2b5]">
                chevron_right
              </span>
            </button>
          ))}
        </div>

        {/* Gentle close hint */}
        <p className="text-center text-xs text-[#757575] dark:text-dark-text-secondary mt-6">
          Take your time
        </p>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import type { MomentCategory, PresetSentence } from "@/types";

interface SentenceSelectionModalProps {
  isOpen: boolean;
  category: MomentCategory | null;
  onClose: () => void;
  onSelectSentence: (sentence: PresetSentence) => void;
  onCustomText: () => void;
}

const categoryConfig = {
  feed: { emoji: "🍼", label: "Feeding moment" },
  sleep: { emoji: "😴", label: "Sleep / nap moment" },
  cry: { emoji: "😢", label: "Crying / fussiness" },
  uncertain: { emoji: "🌱", label: "Something feels off" },
};

export function SentenceSelectionModal({
  isOpen,
  category,
  onClose,
  onSelectSentence,
  onCustomText,
}: SentenceSelectionModalProps) {
  const [sentences, setSentences] = useState<PresetSentence[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch sentences when category changes
  useEffect(() => {
    if (!category || !isOpen) return;

    const fetchSentences = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/sentences/${category}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch sentences");
        }

        setSentences(data.sentences || []);
      } catch (err) {
        console.error("Error fetching sentences:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load sentences",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchSentences();
  }, [category, isOpen]);

  const handleSentenceClick = useCallback(
    (sentence: PresetSentence) => {
      onSelectSentence(sentence);
    },
    [onSelectSentence],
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

  if (!isOpen || !category) return null;

  const config = categoryConfig[category];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm transition-opacity"
      onClick={handleBackdropClick}
    >
      <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-dark-card rounded-t-3xl p-6 pb-8 shadow-2xl animate-slide-up max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{config.emoji}</span>
            <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary">
              {config.label}
            </h2>
          </div>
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

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col gap-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-20 bg-[#e8e5e1] dark:bg-dark-border rounded-2xl"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="text-center py-8">
            <p className="text-[#757575] dark:text-dark-text-secondary mb-4">
              {error}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl bg-[#a8c2b5] text-white font-medium hover:bg-[#97b3a4] transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {/* Sentence Cards */}
        {!isLoading && !error && sentences.length > 0 && (
          <>
            <div className="flex flex-col gap-3 mb-4">
              {sentences.map((sentence) => (
                <button
                  key={sentence.id}
                  onClick={() => handleSentenceClick(sentence)}
                  className="p-5 rounded-2xl bg-[#a8c2b5]/8 dark:bg-dark-elevated border-2 border-transparent hover:border-[#a8c2b5]/30 hover:bg-[#a8c2b5]/12 active:scale-[0.98] transition-all cursor-pointer text-left"
                  style={{ minHeight: "72px" }}
                >
                  <p className="text-base text-[#4A4A4A] dark:text-dark-text-primary leading-relaxed">
                    {sentence.text}
                  </p>
                </button>
              ))}
            </div>

            {/* Custom Text Option - Minimal */}
            <button
              onClick={onCustomText}
              className="w-full p-4 rounded-xl text-sm text-[#757575] dark:text-dark-text-secondary hover:text-[#4A4A4A] dark:hover:text-dark-text-primary hover:bg-[#e8e5e1] dark:hover:bg-dark-border transition-colors"
            >
              Or write your own
            </button>
          </>
        )}

        {/* Empty State */}
        {!isLoading && !error && sentences.length === 0 && (
          <div className="text-center py-8">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20">
              <span
                className="material-symbols-outlined text-[#a8c2b5]"
                style={{ fontSize: "24px" }}
              >
                edit_note
              </span>
            </div>
            <p className="text-[#757575] dark:text-dark-text-secondary mb-4">
              No preset sentences available
            </p>
            <button
              onClick={onCustomText}
              className="px-6 py-3 rounded-xl bg-[#a8c2b5] text-white font-medium hover:bg-[#97b3a4] transition-colors"
            >
              Write your own
            </button>
          </div>
        )}

        {/* Gentle hint */}
        <p className="text-center text-xs text-[#757575] dark:text-dark-text-secondary mt-4">
          Choose what feels right
        </p>
      </div>
    </div>
  );
}

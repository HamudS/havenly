"use client";

import { useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { MomentCategory } from "@/types";
import { useCreateMoment } from "@/hooks/useMoments";

interface MomentSubmissionModalProps {
  isOpen: boolean;
  category: MomentCategory | null;
  presetId?: string;
  initialText: string;
  babyId: string | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const categoryConfig = {
  feed: { emoji: "🍼", label: "Feeding moment" },
  sleep: { emoji: "😴", label: "Sleep / nap moment" },
  cry: { emoji: "😢", label: "Crying / fussiness" },
  uncertain: { emoji: "🌱", label: "Something feels off" },
};

export function MomentSubmissionModal({
  isOpen,
  category,
  presetId,
  initialText,
  babyId,
  onClose,
  onSuccess,
}: MomentSubmissionModalProps) {
  const [text, setText] = useState(initialText);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();
  const createMomentMutation = useCreateMoment();

  // Update text when initialText changes
  useEffect(() => {
    setText(initialText);
    setIsEditing(false);
  }, [initialText]);

  // Handle escape key to close modal (when not submitting)
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !createMomentMutation.isPending) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, createMomentMutation.isPending]);

  const handleSubmit = useCallback(async () => {
    if (!category || !babyId || !text.trim()) return;

    createMomentMutation.mutate(
      {
        babyId,
        category,
        presetId,
        textSnapshot: text.trim(),
      },
      {
        onSuccess: (data) => {
          onClose();
          if (onSuccess) {
            onSuccess();
          }
          // Navigate to reassurance page with moment data directly
          // Using encodeURIComponent to safely pass the text
          const params = new URLSearchParams({
            momentId: data.moment.id,
            category: category,
            text: text.trim(),
          });
          router.push(`/reassurance?${params.toString()}`);
        },
        onError: (error) => {
          console.error("Failed to create moment:", error);
          // Error will be shown in the UI via mutation state
        },
      },
    );
  }, [
    category,
    babyId,
    text,
    presetId,
    createMomentMutation,
    onClose,
    onSuccess,
    router,
  ]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget && !createMomentMutation.isPending) {
        onClose();
      }
    },
    [onClose, createMomentMutation.isPending],
  );

  if (!isOpen || !category) return null;

  const config = categoryConfig[category];
  const canSubmit = text.trim().length > 0 && !createMomentMutation.isPending;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1a1824]/40 backdrop-blur-md transition-opacity"
      onClick={handleBackdropClick}
    >
      <div className="absolute bottom-0 left-0 right-0 bg-cream dark:bg-dark-card rounded-t-[2.25rem] p-6 pt-3 pb-8 shadow-[0_-20px_60px_-20px_rgba(38,36,46,0.45)] border-t border-white/70 dark:border-dark-border sm:max-w-[640px] sm:mx-auto animate-slide-up">
        <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-line dark:bg-dark-border" aria-hidden="true" />
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl size-12 rounded-2xl bg-white dark:bg-dark-elevated shadow-sm flex items-center justify-center">{config.emoji}</span>
            <h2 className="font-display text-2xl font-semibold text-ink dark:text-dark-text-primary">
              {config.label}
            </h2>
          </div>
          {!createMomentMutation.isPending && (
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-line dark:hover:bg-dark-border transition-colors"
              aria-label="Close"
            >
              <span className="material-symbols-outlined text-muted dark:text-dark-text-secondary">
                close
              </span>
            </button>
          )}
        </div>

        {/* Text Display/Edit */}
        <div className="mb-6">
          {isEditing ? (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full p-4 rounded-2xl bg-white/90 dark:bg-dark-elevated border-2 border-sage/40 text-ink dark:text-dark-text-primary resize-none focus:outline-none focus:border-sage transition-colors"
              rows={4}
              maxLength={500}
              placeholder="How are you feeling?"
              autoFocus
            />
          ) : (
            <div
              onClick={() => setIsEditing(true)}
              className="p-5 rounded-2xl bg-white/85 dark:bg-dark-elevated border-2 border-transparent shadow-sm hover:border-sage/40 cursor-text transition-colors"
            >
              <p className="text-base text-ink dark:text-dark-text-primary leading-relaxed">
                {text}
              </p>
              <p className="text-xs text-muted dark:text-dark-text-secondary mt-3">
                Tap to edit (optional)
              </p>
            </div>
          )}
        </div>

        {/* Error Message */}
        {createMomentMutation.isError && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-600 dark:text-red-400">
              {createMomentMutation.error?.message ||
                "Failed to save moment. Please try again."}
            </p>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`w-full py-5 rounded-full font-semibold text-lg transition-all ${
            canSubmit
              ? "hv-btn-primary active:scale-[0.98] cursor-pointer"
              : "bg-line dark:bg-dark-border text-muted dark:text-dark-text-secondary cursor-not-allowed"
          }`}
        >
          {createMomentMutation.isPending ? (
            <span className="flex items-center justify-center gap-2">
              <span className="material-symbols-outlined animate-spin">
                progress_activity
              </span>
              Saving...
            </span>
          ) : (
            "Get reassurance"
          )}
        </button>

        {/* Gentle hint */}
        <p className="text-center text-xs text-muted dark:text-dark-text-secondary mt-4">
          We&apos;re here to help you make sense of it
        </p>
      </div>
    </div>
  );
}

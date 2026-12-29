"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { FooterDisclaimer } from "@/components/MedicalDisclaimer";

const heroImages = ["/hero1.png", "/hero2.png", "/hero3.png"];

const howItWorksSteps = [
  {
    icon: "touch_app",
    title: "Log with one tap",
    description: "Quickly track feeds, naps, and fussy moments without interrupting your day.",
    tile: "hv-tile-feed",
    iconClass: "text-peach",
  },
  {
    icon: "psychology",
    title: "Get personalized insights",
    description: "Our AI analyzes your baby's patterns and compares them to what's typical for their age.",
    tile: "hv-tile-sleep",
    iconClass: "text-lavender",
  },
  {
    icon: "favorite",
    title: "Feel reassured",
    description: "Receive gentle, judgment-free guidance that helps you feel confident as a parent.",
    tile: "hv-tile-uncertain",
    iconClass: "text-sage-ink",
  },
];

export default function Home() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 6000); // Change image every 6 seconds

    return () => clearInterval(interval);
  }, []);

  // Close modal on escape key and trap focus
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowHowItWorks(false);
    };
    
    const trapFocus = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      
      const modal = document.querySelector('[role="dialog"]');
      if (!modal) return;
      
      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
      
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    };
    
    if (showHowItWorks) {
      document.addEventListener("keydown", handleEscape);
      document.addEventListener("keydown", trapFocus);
      document.body.style.overflow = "hidden";
      
      // Focus the close button when modal opens
      setTimeout(() => {
        const closeButton = document.querySelector('[aria-label="Close dialog"]') as HTMLElement;
        closeButton?.focus();
      }, 100);
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", trapFocus);
      document.body.style.overflow = "";
    };
  }, [showHowItWorks]);

  return (
    <>
      <style jsx global>{`
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>

      <div className="relative flex min-h-screen w-full flex-col font-inter overflow-x-hidden">
        {/* Navigation */}
        <div className="w-full flex justify-center pt-5 px-5 md:px-10 z-10">
          <div className="w-full max-w-[1040px] flex items-center justify-between">
            <div className="flex items-center gap-2.5 select-none">
              <div className="size-10 rounded-2xl hv-hero-action flex items-center justify-center">
                <span className="material-symbols-outlined relative z-10" style={{ fontSize: "22px" }}>
                  spa
                </span>
              </div>
              <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink dark:text-dark-text-primary">
                Havenly
              </span>
            </div>
            <Link
              href="/auth"
              className="hv-card !rounded-full px-5 py-2.5 text-sm font-semibold text-ink dark:text-dark-text-primary hover:scale-[1.03] transition-transform"
            >
              Log in
            </Link>
          </div>
        </div>

        <div className="flex grow flex-col items-center">
          {/* Hero Section - Two Column Layout */}
          <div className="w-full max-w-[1040px] px-5 md:px-10 pt-8 pb-12 md:py-20">
            <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] items-center gap-10 md:gap-14">
              {/* Text Content - LEFT */}
              <div className="flex flex-col gap-6 md:gap-8 order-2 md:order-1 text-center md:text-left items-center md:items-start">
                <span className="hv-eyebrow hv-fade-up">
                  <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                  Calm answers for new parents
                </span>
                <div className="flex flex-col gap-4">
                  <h1 className="hv-fade-up hv-delay-1 text-[2.6rem] sm:text-5xl md:text-[3.6rem] font-semibold leading-[1.04] text-ink dark:text-dark-text-primary">
                    Wondering if your baby is{" "}
                    <span className="hv-gradient-text italic">normal?</span>
                  </h1>
                  <p className="hv-fade-up hv-delay-2 text-lg leading-relaxed text-muted dark:text-dark-text-secondary max-w-[440px]">
                    Havenly helps you understand your baby&apos;s patterns and feel
                    confident about what to do next.
                  </p>
                </div>
                <div className="hv-fade-up hv-delay-3 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <Link
                    href="/auth"
                    className="hv-btn-primary group inline-flex items-center justify-center gap-2 h-14 px-8 rounded-full text-base font-semibold"
                  >
                    <span>Let&apos;s get started</span>
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform text-lg">
                      arrow_forward
                    </span>
                  </Link>
                  <button
                    onClick={() => setShowHowItWorks(true)}
                    className="hv-card !rounded-full flex items-center justify-center gap-2 h-14 px-7 text-base font-semibold text-ink dark:text-dark-text-primary cursor-pointer hover:scale-[1.02] transition-transform"
                  >
                    <span className="material-symbols-outlined text-sage-ink text-xl">play_circle</span>
                    <span>How it works</span>
                  </button>
                </div>
                <div className="hv-fade-up hv-delay-4 flex flex-wrap justify-center md:justify-start items-center gap-x-5 gap-y-2 text-sm text-muted dark:text-dark-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sage-ink" style={{ fontSize: "18px" }}>
                      verified_user
                    </span>
                    Privacy first design
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-lavender" style={{ fontSize: "18px" }}>
                      bedtime
                    </span>
                    Made for 3 a.m.
                  </span>
                </div>
              </div>

              {/* Hero Image - RIGHT */}
              <div className="relative order-1 md:order-2 w-full max-w-[330px] md:max-w-[420px] mx-auto md:ml-auto md:mr-0 hv-fade-up">
                {/* Glow behind the image */}
                <div
                  aria-hidden
                  className="absolute -inset-6 rounded-[3.5rem] blur-2xl opacity-80"
                  style={{
                    background:
                      "conic-gradient(from 140deg, rgba(240,166,124,0.45), rgba(155,139,209,0.4), rgba(106,157,134,0.45), rgba(240,166,124,0.45))",
                  }}
                />
                <div
                  className="relative overflow-hidden rounded-[2.75rem] ring-1 ring-white/60 dark:ring-white/10 shadow-2xl"
                  style={{ aspectRatio: "4/5", width: "100%" }}
                  role="region"
                  aria-label="Image carousel showing parent and baby illustrations"
                  aria-live="polite"
                >
                  {/* Image slideshow with crossfade */}
                  {heroImages.map((src, index) => (
                    <div
                      key={src}
                      className="absolute inset-0 w-full h-full bg-cover bg-center"
                      style={{
                        backgroundImage: `url('${src}')`,
                        opacity: index === currentImageIndex ? 1 : 0,
                        transition: "opacity 0.8s ease-in-out",
                      }}
                      role="img"
                      aria-label={`Illustration ${index + 1} of ${heroImages.length}: Parent and baby moment`}
                      aria-hidden={index !== currentImageIndex}
                    />
                  ))}
                </div>

                {/* Floating example of a moment and a reply */}
                <div
                  aria-hidden
                  className="absolute -left-3 sm:-left-8 top-8 hv-card !rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 animate-float"
                >
                  <span className="size-8 rounded-xl hv-tile-feed flex items-center justify-center text-base">🍼</span>
                  <span className="text-left">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-sage-ink">Feeding</span>
                    <span className="block text-xs text-ink dark:text-dark-text-primary">Fed for a long time</span>
                  </span>
                </div>
                <div
                  aria-hidden
                  className="absolute -right-3 sm:-right-8 bottom-8 max-w-[230px] hv-card !rounded-2xl p-3.5 animate-float"
                  style={{ animationDelay: "1.5s" }}
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sage-ink mb-1">
                    <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>favorite</span>
                    All is well
                  </span>
                  <span className="block font-display text-[0.95rem] leading-snug text-ink dark:text-dark-text-primary text-left">
                    Long feeds are very common at seven weeks.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Features Section - Three Column Grid */}
          <div className="w-full max-w-[1040px] px-5 md:px-10 pb-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {[
                {
                  icon: "touch_app",
                  tile: "hv-tile-feed",
                  iconClass: "text-peach",
                  title: "Simple Logging",
                  body: "One-tap logging of sleep and feeds so you can track without stress.",
                },
                {
                  icon: "psychology",
                  tile: "hv-tile-sleep",
                  iconClass: "text-lavender",
                  title: "Age-Appropriate Insights",
                  body: "Understand what's common for your baby's age and stage.",
                },
                {
                  icon: "favorite",
                  tile: "hv-tile-uncertain",
                  iconClass: "text-sage-ink",
                  title: "Judgment-Free Zone",
                  body: "Gentle guidance without judgment, just support when you need it.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="hv-card p-7 flex flex-col gap-4 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className={`size-12 rounded-2xl flex items-center justify-center ${feature.tile}`}>
                    <span className={`material-symbols-outlined ${feature.iconClass}`}>{feature.icon}</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-xl font-semibold text-ink dark:text-dark-text-primary">
                      {feature.title}
                    </h3>
                    <p className="text-base leading-relaxed text-muted dark:text-dark-text-secondary">
                      {feature.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trust Footer */}
          <div className="w-full max-w-[1040px] pb-12 text-center px-5 md:px-10">
            <div className="hv-card inline-flex flex-col items-center gap-4 p-8">
              <div className="flex gap-1 text-peach">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="material-symbols-outlined filled" style={{ fontSize: "16px" }}>
                    star
                  </span>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-muted dark:text-dark-text-secondary max-w-[512px]">
                © {new Date().getFullYear()} Havenly. Your data is private. We are a supportive tool,
                not medical advice.
              </p>
              <FooterDisclaimer className="max-w-lg" />
              <div className="flex gap-6 text-sm text-muted dark:text-dark-text-secondary">
                <Link className="hover:text-sage-ink transition-colors" href="/privacy">
                  Privacy Policy
                </Link>
                <Link className="hover:text-sage-ink transition-colors" href="/privacy#terms">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Modal */}
      {showHowItWorks && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setShowHowItWorks(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-it-works-title"
        >
          <div
            className="relative w-full max-w-lg rounded-[2rem] bg-cream dark:bg-dark-card shadow-2xl"
            style={{ animation: "modalSlideIn 0.3s ease-out" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowHowItWorks(false)}
              className="absolute top-4 right-4 p-2 rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10 text-muted dark:text-dark-text-secondary"
              aria-label="Close dialog"
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            {/* Modal content */}
            <div className="p-7 sm:p-8 pt-12">
              {/* Header */}
              <div className="text-center mb-7">
                <div className="inline-flex items-center justify-center rounded-2xl mb-4 size-16 hv-hero-action">
                  <span className="material-symbols-outlined relative z-10" style={{ fontSize: "32px" }}>
                    spa
                  </span>
                </div>
                <h2
                  id="how-it-works-title"
                  className="text-[1.75rem] font-semibold text-ink dark:text-dark-text-primary mb-2"
                >
                  How Havenly works
                </h2>
                <p className="text-base text-muted dark:text-dark-text-secondary">
                  Three simple steps to peace of mind
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-3">
                {howItWorksSteps.map((step, index) => (
                  <div
                    key={index}
                    className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-dark-elevated shadow-sm"
                  >
                    <div className={`flex-shrink-0 flex items-center justify-center rounded-2xl size-14 ${step.tile}`}>
                      <span className={`material-symbols-outlined ${step.iconClass}`} style={{ fontSize: "28px" }}>
                        {step.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="flex items-center justify-center rounded-full text-xs font-bold size-5 bg-sage text-white">
                          {index + 1}
                        </span>
                        <h3 className="text-base font-semibold text-ink dark:text-dark-text-primary">
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-sm leading-normal text-muted dark:text-dark-text-secondary">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="mt-8 text-center">
                <Link
                  href="/auth"
                  className="hv-btn-primary inline-flex items-center justify-center gap-2 h-[52px] px-8 rounded-full text-base font-semibold"
                  onClick={() => setShowHowItWorks(false)}
                >
                  <span>Let&apos;s get started</span>
                  <span className="material-symbols-outlined text-lg">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

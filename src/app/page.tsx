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
    color: "#e6ddd3",
    iconColor: "#8c8279",
  },
  {
    icon: "psychology",
    title: "Get personalized insights",
    description: "Our AI analyzes your baby's patterns and compares them to what's typical for their age.",
    color: "#c3b5e5",
    iconColor: "#7d7293",
  },
  {
    icon: "favorite",
    title: "Feel reassured",
    description: "Receive gentle, judgment-free guidance that helps you feel confident as a parent.",
    color: "#a8c2b5",
    iconColor: "#5c7a6b",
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

      <div
        className="relative flex min-h-screen w-full flex-col"
        style={{
          backgroundColor: "#FAF9F7",
          fontFamily: "'Inter', sans-serif",
          overflowX: "hidden",
        }}
      >
        {/* Decorative Background Elements */}
        <div 
          className="fixed pointer-events-none"
          style={{
            top: "-10%",
            left: "-10%",
            width: "40%",
            height: "40%",
            backgroundColor: "rgba(168, 194, 181, 0.2)",
            borderRadius: "9999px",
            filter: "blur(120px)",
            mixBlendMode: "multiply",
          }}
        />
        <div 
          className="fixed pointer-events-none"
          style={{
            bottom: "-10%",
            right: "-10%",
            width: "50%",
            height: "50%",
            backgroundColor: "rgba(230, 220, 211, 0.3)",
            borderRadius: "9999px",
            filter: "blur(120px)",
            mixBlendMode: "multiply",
          }}
        />

        {/* Navigation */}
        <div className="w-full flex justify-center pt-6 px-4 md:px-10 z-10">
          <div
            className="w-full flex items-center justify-between"
            style={{ maxWidth: "960px" }}
          >
            <div className="flex items-center gap-3 select-none">
              <div 
                className="flex items-center justify-center rounded-full"
                style={{
                  width: "40px",
                  height: "40px",
                  backgroundColor: "rgba(168, 194, 181, 0.2)",
                }}
              >
                <span 
                  className="material-symbols-outlined"
                  style={{ fontSize: "24px", color: "#5c7a6b" }}
                >
                  spa
                </span>
              </div>
              <h2
                style={{
                  color: "#4A4A4A",
                  fontSize: "20px",
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                }}
              >
                Havenly
              </h2>
            </div>
            <Link
              href="/auth"
              className="group relative overflow-hidden rounded-full transition-all duration-300 hover:shadow-lg"
              style={{
                backgroundColor: "white",
                padding: "8px 16px",
              }}
            >
              <span 
                className="relative z-10"
                style={{
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#4A4A4A",
                }}
              >
                Log in
              </span>
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ backgroundColor: "rgba(168, 194, 181, 0.1)" }}
              />
            </Link>
          </div>
        </div>

        <div className="flex grow flex-col items-center">
          {/* Hero Section - Two Column Layout */}
          <div
            className="w-full px-5 md:px-10 py-8 md:py-16"
            style={{ maxWidth: "960px" }}
          >
            <div 
              className="grid grid-cols-1 md:grid-cols-2 items-center gap-8 md:gap-12"
            >
              {/* Text Content - LEFT */}
              <div
                className="flex flex-col gap-6 md:gap-8 order-2 md:order-1 text-center md:text-left items-center md:items-start"
              >
                <div className="flex flex-col gap-4">
                  <h1
                    className="text-3xl sm:text-4xl md:text-5xl"
                    style={{
                      color: "#4A4A4A",
                      fontWeight: 900,
                      lineHeight: 1.15,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    Wondering if your baby is{" "}
                    <span style={{ color: "#8ba396" }}>normal?</span>
                  </h1>
                  <p
                    style={{
                      color: "#757575",
                      fontSize: "18px",
                      lineHeight: 1.6,
                      maxWidth: "400px",
                    }}
                  >
                    Havenly helps you understand your baby&apos;s patterns and feel
                    confident about what to do next.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/auth"
                    className="group transition-all duration-300 hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: "#a8c2b5",
                      color: "#1a2e25",
                      fontSize: "16px",
                      fontWeight: 600,
                      height: "56px",
                      padding: "0 32px",
                      borderRadius: "9999px",
                      boxShadow: "0 20px 40px -10px rgba(168, 194, 181, 0.3)",
                    }}
                  >
                    <span>Let&apos;s get started</span>
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform text-lg">
                      arrow_forward
                    </span>
                  </Link>
                  <button
                    onClick={() => setShowHowItWorks(true)}
                    className="flex items-center justify-center gap-2 transition-all duration-300 hover:bg-gray-50 cursor-pointer"
                    style={{
                      height: "56px",
                      padding: "0 24px",
                      borderRadius: "9999px",
                      backgroundColor: "white",
                      color: "#4A4A4A",
                      fontSize: "16px",
                      fontWeight: 500,
                    }}
                  >
                    <span>How it works</span>
                  </button>
                </div>
                <div
                  className="flex items-center gap-2"
                  style={{ color: "#757575", fontSize: "14px" }}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "18px" }}
                  >
                    verified_user
                  </span>
                  <span>Privacy first design</span>
                </div>
              </div>

              {/* Hero Image - RIGHT */}
              <div className="relative order-1 md:order-2 w-full max-w-[320px] md:max-w-[400px] mx-auto md:ml-auto md:mr-0">
                {/* Blob Background for Image */}
                <div 
                  className="absolute inset-0 transform rotate-3 scale-105"
                  style={{
                    backgroundColor: "#e8e4dc",
                    borderRadius: "48px",
                  }}
                />
                <div
                  className="relative overflow-hidden"
                  style={{
                    aspectRatio: "4/5",
                    width: "100%",
                    borderRadius: "48px",
                    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
                  }}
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
              </div>
            </div>
          </div>

          {/* Features Section - Three Column Grid */}
          <div
            className="w-full px-5 md:px-10 pb-20"
            style={{ maxWidth: "960px" }}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Feature 1 */}
              <div
                className="flex flex-col gap-4 transition-transform duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: "white",
                  padding: "32px",
                  borderRadius: "16px",
                  boxShadow: "0 10px 30px -5px rgba(0, 0, 0, 0.03)",
                }}
              >
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(230, 221, 211, 0.3)",
                    color: "#8c8279",
                  }}
                >
                  <span className="material-symbols-outlined">touch_app</span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3
                    style={{
                      color: "#4A4A4A",
                      fontSize: "18px",
                      fontWeight: 600,
                    }}
                  >
                    Simple Logging
                  </h3>
                  <p
                    style={{
                      color: "#757575",
                      fontSize: "16px",
                      lineHeight: 1.6,
                    }}
                  >
                    One-tap logging of sleep and feeds so you can track without
                    stress.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div
                className="flex flex-col gap-4 transition-transform duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: "white",
                  padding: "32px",
                  borderRadius: "16px",
                  boxShadow: "0 10px 30px -5px rgba(0, 0, 0, 0.03)",
                }}
              >
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(195, 181, 229, 0.3)",
                    color: "#7d7293",
                  }}
                >
                  <span className="material-symbols-outlined">psychology</span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3
                    style={{
                      color: "#4A4A4A",
                      fontSize: "18px",
                      fontWeight: 600,
                    }}
                  >
                    Age-Appropriate Insights
                  </h3>
                  <p
                    style={{
                      color: "#757575",
                      fontSize: "16px",
                      lineHeight: 1.6,
                    }}
                  >
                    Understand what&apos;s common for your baby&apos;s age and stage.
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div
                className="flex flex-col gap-4 transition-transform duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: "white",
                  padding: "32px",
                  borderRadius: "16px",
                  boxShadow: "0 10px 30px -5px rgba(0, 0, 0, 0.03)",
                }}
              >
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(168, 194, 181, 0.2)",
                    color: "#6e8579",
                  }}
                >
                  <span className="material-symbols-outlined">favorite</span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3
                    style={{
                      color: "#4A4A4A",
                      fontSize: "18px",
                      fontWeight: 600,
                    }}
                  >
                    Judgment-Free Zone
                  </h3>
                  <p
                    style={{
                      color: "#757575",
                      fontSize: "16px",
                      lineHeight: 1.6,
                    }}
                  >
                    Gentle guidance without judgment, just support when you need
                    it.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Footer */}
          <div
            className="w-full pb-12 text-center px-5 md:px-10"
            style={{ maxWidth: "960px" }}
          >
            <div
              className="inline-flex flex-col items-center gap-4"
              style={{
                padding: "32px",
                borderRadius: "16px",
                backgroundColor: "rgba(255, 255, 255, 0.5)",
                backdropFilter: "blur(8px)",
              }}
            >
              <div className="flex gap-1" style={{ color: "#a8c2b5" }}>
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined"
                    style={{ fontSize: "16px" }}
                  >
                    star
                  </span>
                ))}
              </div>
              <p
                style={{
                  color: "#757575",
                  fontSize: "14px",
                  maxWidth: "512px",
                  lineHeight: 1.6,
                }}
              >
                © {new Date().getFullYear()} Havenly. Your data is private. We are a supportive tool,
                not medical advice.
              </p>
              <FooterDisclaimer className="max-w-lg" />
              <div
                className="flex gap-6"
                style={{ fontSize: "14px", color: "rgba(74, 74, 74, 0.6)" }}
              >
                <Link className="hover:text-[#a8c2b5] transition-colors" href="/privacy">
                  Privacy Policy
                </Link>
                <Link className="hover:text-[#a8c2b5] transition-colors" href="/privacy#terms">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
          onClick={() => setShowHowItWorks(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-it-works-title"
        >
          <div
            className="relative w-full max-w-lg"
            style={{
              backgroundColor: "#FAF9F7",
              borderRadius: "32px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              animation: "modalSlideIn 0.3s ease-out",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowHowItWorks(false)}
              className="absolute top-4 right-4 p-2 rounded-full transition-colors hover:bg-black/5"
              style={{ color: "#757575" }}
              aria-label="Close dialog"
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            {/* Modal content */}
            <div className="p-8 pt-12">
              {/* Header */}
              <div className="text-center mb-8">
                <div
                  className="inline-flex items-center justify-center rounded-full mb-4"
                  style={{
                    width: "64px",
                    height: "64px",
                    backgroundColor: "rgba(168, 194, 181, 0.2)",
                  }}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "32px", color: "#5c7a6b" }}
                  >
                    spa
                  </span>
                </div>
                <h2
                  id="how-it-works-title"
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    color: "#4A4A4A",
                    marginBottom: "8px",
                  }}
                >
                  How Havenly works
                </h2>
                <p style={{ color: "#757575", fontSize: "16px" }}>
                  Three simple steps to peace of mind
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-4">
                {howItWorksSteps.map((step, index) => (
                  <div
                    key={index}
                    className="flex gap-4 p-4 rounded-2xl transition-all hover:scale-[1.02]"
                    style={{
                      backgroundColor: "white",
                      boxShadow: "0 4px 20px -4px rgba(0, 0, 0, 0.05)",
                    }}
                  >
                    <div
                      className="flex-shrink-0 flex items-center justify-center rounded-xl"
                      style={{
                        width: "56px",
                        height: "56px",
                        backgroundColor: `${step.color}30`,
                      }}
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: "28px", color: step.iconColor }}
                      >
                        {step.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="flex items-center justify-center rounded-full text-xs font-bold"
                          style={{
                            width: "20px",
                            height: "20px",
                            backgroundColor: "#a8c2b5",
                            color: "white",
                          }}
                        >
                          {index + 1}
                        </span>
                        <h3
                          style={{
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#4A4A4A",
                          }}
                        >
                          {step.title}
                        </h3>
                      </div>
                      <p
                        style={{
                          fontSize: "14px",
                          color: "#757575",
                          lineHeight: 1.5,
                        }}
                      >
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
                  className="inline-flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: "#a8c2b5",
                    color: "#1a2e25",
                    fontSize: "16px",
                    fontWeight: 600,
                    height: "52px",
                    padding: "0 32px",
                    borderRadius: "9999px",
                    boxShadow: "0 20px 40px -10px rgba(168, 194, 181, 0.3)",
                  }}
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

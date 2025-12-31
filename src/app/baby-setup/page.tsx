"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BabyProfileInput } from "@/types";
import { validateBabyProfileInput } from "@/lib/validation";
import { DatePicker } from "@/components/DatePicker";

export default function BabySetupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<Partial<BabyProfileInput>>({
    feedingType: "breast",
  });
  const [partnerEmail, setPartnerEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleInputChange = (field: keyof BabyProfileInput, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleFeedingTypeSelect = (type: "breast" | "bottle" | "mixed") => {
    handleInputChange("feedingType", type);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.birthDate) {
      newErrors.birthDate = "Birth date is required";
    }
    if (partnerEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(partnerEmail.trim())) {
        newErrors.partnerEmail = "Please enter a valid email";
      }
    }
    const validation = validateBabyProfileInput({
      ...formData,
      birthDate: formData.birthDate ? new Date(formData.birthDate) : undefined,
    });
    if (!validation.success) {
      validation.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        newErrors[field] = issue.message;
      });
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const response = await fetch("/api/baby/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          babyData: {
            name: formData.name?.trim() || undefined,
            birthDate: formData.birthDate,
            feedingType: formData.feedingType,
          },
          partnerEmail: partnerEmail.trim() || undefined,
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Failed to create baby profile");
      
      if (result.partnerInvited && partnerEmail.trim()) {
        setSuccessMessage("Baby profile created and partner invited!");
        // Wait a bit to show the success message, then navigate
        setTimeout(() => {
          // Use replace to prevent back navigation to setup
          window.location.href = "/dashboard";
        }, 1500);
      } else {
        // Navigate immediately using window.location to force a full page reload
        // This ensures the navigation state is refreshed
        window.location.href = "/dashboard";
      }
    } catch (error) {
      setErrors({
        submit: error instanceof Error ? error.message : "Something went wrong",
      });
      setIsLoading(false);
    }
  };

  const feedingOptions = [
    { type: "breast" as const, icon: "spa", label: "Breast" },
    { type: "bottle" as const, icon: "water_bottle", label: "Formula" },
    { type: "mixed" as const, icon: "restaurant", label: "Mixed" },
  ];

  return (
    <div className="bg-[#FAF9F7] min-h-screen flex flex-col font-inter">
      {/* Header - Same width as landing page */}
      <header className="w-full flex justify-center pt-6 px-4 md:px-10">
        <div className="w-full flex items-center justify-between" style={{ maxWidth: "960px" }}>
          <div className="flex items-center gap-2 text-[#4A4A4A]">
            <div className="text-[#a8c2b5]">
              <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>
                spa
              </span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
              Havenly
            </h2>
          </div>
        </div>
      </header>

      {/* Main Content - Centered form with narrower width */}
      <main className="flex flex-1 flex-col items-center px-4 pb-10 pt-8 md:px-6">
        <div className="w-full max-w-[560px] flex flex-col gap-8">
          {/* Header Text */}
          <div className="text-center space-y-3">
            <h1 className="text-3xl md:text-[32px] font-semibold leading-tight tracking-tight text-[#4A4A4A]">
              Tell us a little about your baby
            </h1>
            <p className="text-base md:text-[17px] text-[#757575] font-normal">
              Just the basics — you can change this anytime.
            </p>
          </div>

          {/* Error Message */}
          {errors.submit && (
            <div className="w-full p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-700 text-sm">{errors.submit}</p>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="w-full p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-green-700 text-sm">{successMessage}</p>
            </div>
          )}

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            {/* Baby Name Field */}
            <div className="flex flex-col gap-3 group">
              <label
                className="text-lg font-semibold text-[#4A4A4A] pl-1"
                htmlFor="babyname"
              >
                What do you call your baby?
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#757575]">
                  <span className="material-symbols-outlined">badge</span>
                </div>
                <input
                  className="w-full rounded-xl border-0 bg-white py-4 pl-12 pr-4 text-lg text-[#4A4A4A] shadow-[0_4px_20px_-2px_rgba(168,194,181,0.08)] placeholder:text-[#757575] focus:ring-2 focus:ring-[#a8c2b5]/50 focus:outline-none"
                  id="babyname"
                  placeholder="Baby's name (Optional)"
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                />
              </div>
              <p className="text-sm text-[#757575] pl-1">
                This helps us speak more gently with you. (Optional — you can add this later)
              </p>
            </div>

            {/* Birth Date Field */}
            <DatePicker
              label="When was your baby born?"
              value={
                formData.birthDate
                  ? new Date(formData.birthDate).toISOString().split("T")[0]
                  : ""
              }
              onChange={(date) => handleInputChange("birthDate", date)}
              maxDate={new Date().toISOString().split("T")[0]}
              placeholder="Select your baby's birth date"
              error={!!errors.birthDate}
              errorText={errors.birthDate}
              helperText="We use this to personalize your reassurance and guidance."
            />

            {/* Feeding Type Selection */}
            <div className="flex flex-col gap-4">
              <label className="text-lg font-semibold text-[#4A4A4A] pl-1">
                How are you feeding right now?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {feedingOptions.map((option) => {
                  const isSelected = formData.feedingType === option.type;
                  return (
                    <button
                      key={option.type}
                      type="button"
                      onClick={() => handleFeedingTypeSelect(option.type)}
                      className={`relative flex flex-col items-center justify-center gap-3 rounded-xl p-6 transition-all hover:shadow-md focus:outline-none ring-offset-2 focus:ring-2 focus:ring-[#a8c2b5] ${
                        isSelected
                          ? "border-2 border-[#a8c2b5] bg-[#a8c2b5]/5 shadow-sm"
                          : "border border-transparent bg-white shadow-[0_4px_20px_-2px_rgba(168,194,181,0.08)] hover:bg-white"
                      }`}
                    >
                      <div
                        className={`flex size-12 items-center justify-center rounded-full shadow-sm transition-colors ${
                          isSelected
                            ? "bg-white text-[#a8c2b5]"
                            : "bg-[#e0e7eb] text-[#757575] group-hover:text-[#a8c2b5]"
                        }`}
                      >
                        <span className="material-symbols-outlined text-3xl">
                          {option.icon}
                        </span>
                      </div>
                      <span
                        className={`font-semibold transition-colors ${
                          isSelected ? "text-[#a8c2b5]" : "text-[#4A4A4A]"
                        }`}
                      >
                        {option.label}
                      </span>
                      {isSelected && (
                        <div className="absolute top-3 right-3 text-[#a8c2b5]">
                          <span className="material-symbols-outlined text-xl font-bold">
                            check_circle
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Partner Sharing Section */}
            <div className="flex flex-col gap-3 rounded-2xl bg-[#f8fcfc] p-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center rounded-full bg-white p-2 text-[#a8c2b5] shadow-sm">
                  <span className="material-symbols-outlined">favorite</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-[#4A4A4A]">
                    Share the load
                  </h3>
                  <p className="text-sm text-[#757575]">
                    Invite a partner to join (Optional)
                  </p>
                </div>
              </div>
              <div className="mt-2">
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#757575]">
                    <span className="material-symbols-outlined">mail</span>
                  </div>
                  <input
                    className={`w-full rounded-xl border-0 bg-white py-3.5 pl-12 pr-4 text-base text-[#4A4A4A] shadow-sm placeholder:text-[#757575] focus:ring-2 focus:ring-[#a8c2b5]/50 focus:outline-none ${
                      errors.partnerEmail ? "ring-2 ring-red-300" : ""
                    }`}
                    placeholder="Partner's email address"
                    type="email"
                    value={partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                  />
                </div>
                {errors.partnerEmail && (
                  <p className="text-sm text-red-600 mt-2 pl-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">error</span>
                    {errors.partnerEmail}
                  </p>
                )}
              </div>
            </div>

            {/* Continue Button */}
            <div className="mt-4 pb-8">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-full bg-[#a8c2b5] hover:bg-[#97b3a4] text-white font-semibold text-lg py-4 shadow-lg shadow-[#a8c2b5]/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Setting up...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </>
                )}
              </button>
              <p className="mt-4 text-center text-sm text-[#757575]">
                You're doing great. We'll handle the rest.
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

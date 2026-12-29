"use client";

import { useAuth } from "@/contexts/AuthContext";
import { RequireAuth } from "@/components/AuthGuard";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TouchButton } from "@/components/TouchButton";
import { MobileInput } from "@/components/MobileInput";
import { Navbar } from "@/components/Navbar";
import { DEMO_MODE } from "@/lib/demo/config";

interface BabyProfile {
  id: string;
  name: string | null;
  birth_date: string;
  feeding_type: string | null;
}

function ProfileContent() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [baby, setBaby] = useState<BabyProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState({
    name: "",
    feedingType: "breast" as "breast" | "bottle" | "mixed",
  });

  useEffect(() => {
    loadBabyProfile();
  }, []);

  const loadBabyProfile = async () => {
    try {
      const response = await fetch("/api/baby/profile");
      if (response.ok) {
        const data = await response.json();
        setBaby(data.baby);
        setEditData({
          name: data.baby?.name || "",
          feedingType: data.baby?.feeding_type || "breast",
        });
      }
    } catch (error) {
      console.error("Error loading baby profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!baby) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/baby/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          babyId: baby.id,
          name: editData.name || null,
          feedingType: editData.feedingType,
        }),
      });
      if (response.ok) {
        await loadBabyProfile();
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error updating baby profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const calculateAge = (birthDate: string) => {
    const birth = new Date(birthDate);
    const now = new Date();
    const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    if (months < 1) {
      const days = Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
      return `${days} day${days !== 1 ? "s" : ""} old`;
    }
    if (months < 12) {
      return `${months} month${months !== 1 ? "s" : ""} old`;
    }
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    if (remainingMonths === 0) {
      return `${years} year${years !== 1 ? "s" : ""} old`;
    }
    return `${years} year${years !== 1 ? "s" : ""}, ${remainingMonths} month${remainingMonths !== 1 ? "s" : ""} old`;
  };

  return (
    <div className="bg-transparent dark:bg-transparent min-h-screen flex flex-col items-center font-inter safe-area-top safe-area-bottom transition-colors duration-200">
      <Navbar />

      <main className="w-full max-w-[640px] px-5 py-6 flex flex-col gap-4">
        <div className="mt-2 mb-2 hv-fade-up">
          <h1 className="text-[2rem] font-semibold text-ink dark:text-dark-text-primary">
            Your <span className="hv-gradient-text italic">profile</span>
          </h1>
          <p className="text-muted dark:text-dark-text-secondary text-sm mt-1">Your account, your baby and your data</p>
        </div>
        {/* User Info */}
        <section className="hv-card p-5">
          <h2 className="font-inter text-xs font-semibold uppercase tracking-widest text-muted dark:text-dark-text-secondary mb-4">Account</h2>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl hv-tile-sleep flex items-center justify-center">
              <span className="material-symbols-outlined text-lavender text-2xl">person</span>
            </div>
            <div className="flex-1">
              <p className="text-ink dark:text-dark-text-primary font-semibold break-all">{user?.email}</p>
              <p className="text-muted dark:text-dark-text-secondary text-sm">{DEMO_MODE ? "No account needed" : "Signed in with email"}</p>
            </div>
          </div>
        </section>

        {/* Baby Profile */}
        {isLoading ? (
          <section className="hv-card p-5">
            <div className="animate-pulse flex flex-col gap-3">
              <div className="h-4 bg-line dark:bg-dark-border rounded w-1/3"></div>
              <div className="h-10 bg-line dark:bg-dark-border rounded"></div>
            </div>
          </section>
        ) : baby ? (
          <section className="hv-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-inter text-xs font-semibold uppercase tracking-widest text-muted dark:text-dark-text-secondary">Baby Profile</h2>
              {!isEditing && (
                <TouchButton variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                  <span className="material-symbols-outlined text-sage-ink text-lg">edit</span>
                </TouchButton>
              )}
            </div>

            {isEditing ? (
              <div className="flex flex-col gap-4">
                <MobileInput
                  label="Baby's name"
                  icon="face"
                  placeholder="e.g., Mila"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                />
                <div className="flex flex-col gap-2">
                  <label className="text-ink dark:text-dark-text-primary text-sm font-medium">Feeding method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["breast", "bottle", "mixed"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEditData({ ...editData, feedingType: type })}
                        className={`p-3 rounded-2xl border-2 text-sm font-medium capitalize transition-all ${
                          editData.feedingType === type
                            ? "border-sage bg-sage/10 text-ink dark:text-dark-text-primary"
                            : "border-line dark:border-dark-border text-muted dark:text-dark-text-secondary"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 mt-2">
                  <TouchButton variant="secondary" size="md" onClick={() => setIsEditing(false)} className="flex-1">
                    Cancel
                  </TouchButton>
                  <TouchButton variant="primary" size="md" onClick={handleSave} loading={isSaving} className="flex-1">
                    Save
                  </TouchButton>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl hv-tile-feed flex items-center justify-center">
                    <span className="material-symbols-outlined text-peach text-2xl">child_care</span>
                  </div>
                  <div>
                    <p className="font-display text-xl text-ink dark:text-dark-text-primary font-semibold">{baby.name || "Baby"}</p>
                    <p className="text-muted dark:text-dark-text-secondary text-sm">{calculateAge(baby.birth_date)}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div className="bg-cream/80 dark:bg-dark-elevated rounded-[1.1rem] p-3.5">
                    <p className="text-muted dark:text-dark-text-secondary text-xs mb-1">Birth date</p>
                    <p className="text-ink dark:text-dark-text-primary text-sm font-medium">{formatDate(baby.birth_date)}</p>
                  </div>
                  <div className="bg-cream/80 dark:bg-dark-elevated rounded-[1.1rem] p-3.5">
                    <p className="text-muted dark:text-dark-text-secondary text-xs mb-1">Feeding</p>
                    <p className="text-ink dark:text-dark-text-primary text-sm font-medium capitalize">{baby.feeding_type || "Not set"}</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        ) : null}

        {/* Quick Links */}
        <section className="hv-card overflow-hidden">
          <h2 className="font-inter text-xs font-semibold uppercase tracking-widest text-muted dark:text-dark-text-secondary px-5 pt-5 pb-3">Quick Links</h2>
          <Link href="/history" className="flex items-center gap-3 px-5 py-4 border-t border-line dark:border-dark-border hover:bg-white/40 dark:hover:bg-white/5 transition-colors">
            <span className="size-9 rounded-xl hv-tile-uncertain flex items-center justify-center"><span className="material-symbols-outlined text-sage-ink text-xl">history</span></span>
            <span className="text-ink dark:text-dark-text-primary font-medium flex-1">Activity History</span>
            <span className="material-symbols-outlined text-muted dark:text-dark-text-secondary">chevron_right</span>
          </Link>
          <Link href="/data-management" className="flex items-center gap-3 px-5 py-4 border-t border-line dark:border-dark-border hover:bg-white/40 dark:hover:bg-white/5 transition-colors">
            <span className="size-9 rounded-xl hv-tile-uncertain flex items-center justify-center"><span className="material-symbols-outlined text-sage-ink text-xl">privacy_tip</span></span>
            <span className="text-ink dark:text-dark-text-primary font-medium flex-1">Privacy & Data</span>
            <span className="material-symbols-outlined text-muted dark:text-dark-text-secondary">chevron_right</span>
          </Link>
          <Link href="/privacy" className="flex items-center gap-3 px-5 py-4 border-t border-line dark:border-dark-border hover:bg-white/40 dark:hover:bg-white/5 transition-colors">
            <span className="size-9 rounded-xl hv-tile-uncertain flex items-center justify-center"><span className="material-symbols-outlined text-sage-ink text-xl">description</span></span>
            <span className="text-ink dark:text-dark-text-primary font-medium flex-1">Privacy Policy</span>
            <span className="material-symbols-outlined text-muted dark:text-dark-text-secondary">chevron_right</span>
          </Link>
        </section>

        {/* Sign Out */}
        <TouchButton variant="secondary" size="lg" onClick={handleSignOut} className="w-full mt-4 text-red-500 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20">
          <span className="material-symbols-outlined mr-2">logout</span>
          Sign Out
        </TouchButton>

        {/* App Version */}
        <p className="text-center text-muted dark:text-dark-text-muted text-xs mt-4">Havenly v0.1.0</p>
      </main>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileContent />
    </RequireAuth>
  );
}

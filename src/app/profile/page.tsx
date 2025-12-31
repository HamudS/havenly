"use client";

import { useAuth } from "@/contexts/AuthContext";
import { RequireAuth } from "@/components/AuthGuard";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TouchButton } from "@/components/TouchButton";
import { MobileInput } from "@/components/MobileInput";
import { Navbar } from "@/components/Navbar";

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
    <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex flex-col items-center font-inter safe-area-top safe-area-bottom transition-colors duration-200">
      <Navbar />

      <main className="w-full max-w-[960px] px-6 py-6 flex flex-col gap-6">
        {/* User Info */}
        <section className="bg-white dark:bg-dark-card rounded-xl p-5 shadow-sm border border-[#e8e5e1] dark:border-dark-border">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[#757575] dark:text-dark-text-secondary mb-4">Account</h2>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#a8c2b5] text-2xl">person</span>
            </div>
            <div className="flex-1">
              <p className="text-[#4A4A4A] dark:text-dark-text-primary font-semibold">{user?.email}</p>
              <p className="text-[#757575] dark:text-dark-text-secondary text-sm">Signed in with email</p>
            </div>
          </div>
        </section>

        {/* Baby Profile */}
        {isLoading ? (
          <section className="bg-white dark:bg-dark-card rounded-xl p-5 shadow-sm border border-[#e8e5e1] dark:border-dark-border">
            <div className="animate-pulse flex flex-col gap-3">
              <div className="h-4 bg-[#e8e5e1] dark:bg-dark-border rounded w-1/3"></div>
              <div className="h-10 bg-[#e8e5e1] dark:bg-dark-border rounded"></div>
            </div>
          </section>
        ) : baby ? (
          <section className="bg-white dark:bg-dark-card rounded-xl p-5 shadow-sm border border-[#e8e5e1] dark:border-dark-border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#757575] dark:text-dark-text-secondary">Baby Profile</h2>
              {!isEditing && (
                <TouchButton variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                  <span className="material-symbols-outlined text-[#a8c2b5] text-lg">edit</span>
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
                  <label className="text-[#4A4A4A] dark:text-dark-text-primary text-sm font-medium">Feeding method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["breast", "bottle", "mixed"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEditData({ ...editData, feedingType: type })}
                        className={`p-3 rounded-lg border-2 text-sm font-medium capitalize transition-all ${
                          editData.feedingType === type
                            ? "border-[#a8c2b5] bg-[#a8c2b5]/10 text-[#4A4A4A] dark:text-dark-text-primary"
                            : "border-[#e8e5e1] dark:border-dark-border text-[#757575] dark:text-dark-text-secondary"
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
                  <div className="w-12 h-12 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[#a8c2b5]">child_care</span>
                  </div>
                  <div>
                    <p className="text-[#4A4A4A] dark:text-dark-text-primary font-semibold">{baby.name || "Baby"}</p>
                    <p className="text-[#757575] dark:text-dark-text-secondary text-sm">{calculateAge(baby.birth_date)}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div className="bg-[#FAF9F7] dark:bg-dark-elevated rounded-lg p-3">
                    <p className="text-[#757575] dark:text-dark-text-secondary text-xs mb-1">Birth date</p>
                    <p className="text-[#4A4A4A] dark:text-dark-text-primary text-sm font-medium">{formatDate(baby.birth_date)}</p>
                  </div>
                  <div className="bg-[#FAF9F7] dark:bg-dark-elevated rounded-lg p-3">
                    <p className="text-[#757575] dark:text-dark-text-secondary text-xs mb-1">Feeding</p>
                    <p className="text-[#4A4A4A] dark:text-dark-text-primary text-sm font-medium capitalize">{baby.feeding_type || "Not set"}</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        ) : null}

        {/* Quick Links */}
        <section className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-[#e8e5e1] dark:border-dark-border overflow-hidden">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[#757575] dark:text-dark-text-secondary px-5 pt-5 pb-3">Quick Links</h2>
          <Link href="/history" className="flex items-center gap-3 px-5 py-4 border-t border-[#e8e5e1] dark:border-dark-border hover:bg-[#FAF9F7] dark:hover:bg-dark-elevated transition-colors">
            <span className="material-symbols-outlined text-[#a8c2b5]">history</span>
            <span className="text-[#4A4A4A] dark:text-dark-text-primary font-medium flex-1">Activity History</span>
            <span className="material-symbols-outlined text-[#757575] dark:text-dark-text-secondary">chevron_right</span>
          </Link>
          <Link href="/data-management" className="flex items-center gap-3 px-5 py-4 border-t border-[#e8e5e1] dark:border-dark-border hover:bg-[#FAF9F7] dark:hover:bg-dark-elevated transition-colors">
            <span className="material-symbols-outlined text-[#a8c2b5]">privacy_tip</span>
            <span className="text-[#4A4A4A] dark:text-dark-text-primary font-medium flex-1">Privacy & Data</span>
            <span className="material-symbols-outlined text-[#757575] dark:text-dark-text-secondary">chevron_right</span>
          </Link>
          <Link href="/privacy" className="flex items-center gap-3 px-5 py-4 border-t border-[#e8e5e1] dark:border-dark-border hover:bg-[#FAF9F7] dark:hover:bg-dark-elevated transition-colors">
            <span className="material-symbols-outlined text-[#a8c2b5]">description</span>
            <span className="text-[#4A4A4A] dark:text-dark-text-primary font-medium flex-1">Privacy Policy</span>
            <span className="material-symbols-outlined text-[#757575] dark:text-dark-text-secondary">chevron_right</span>
          </Link>
        </section>

        {/* Sign Out */}
        <TouchButton variant="secondary" size="lg" onClick={handleSignOut} className="w-full mt-4 text-red-500 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20">
          <span className="material-symbols-outlined mr-2">logout</span>
          Sign Out
        </TouchButton>

        {/* App Version */}
        <p className="text-center text-[#757575] dark:text-dark-text-muted text-xs mt-4">Havenly v0.1.0</p>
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

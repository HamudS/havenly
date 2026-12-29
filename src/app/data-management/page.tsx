"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function DataManagementPage() {
  const { user } = useAuth();
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    setExportSuccess(false);

    try {
      const response = await fetch("/api/user/export", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `havenly-data-export-${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setExportSuccess(true);
      } else {
        throw new Error("Export failed");
      }
    } catch (error) {
      console.error("Export error:", error);
      alert("Unable to export data at this time. Please try again later.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-dark-bg py-8 px-4 font-inter transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center text-[#a8c2b5] hover:text-[#97b3a4] transition-colors mb-4"
          >
            <span className="material-symbols-outlined mr-2">arrow_back</span>
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-2">
            Your Data & Privacy
          </h1>
          <p className="text-[#757575] dark:text-dark-text-secondary">
            Manage your information and privacy settings
          </p>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Account Overview */}
          <div className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-[#e8e5e1] dark:border-dark-border">
            <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              Account Overview
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2">
                <span className="text-[#4A4A4A] dark:text-dark-text-primary">
                  Email Address
                </span>
                <span className="text-[#757575] dark:text-dark-text-secondary">
                  {user?.email || "Not available"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-[#4A4A4A] dark:text-dark-text-primary">
                  Account Status
                </span>
                <span className="text-[#a8c2b5] font-medium">Active</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-[#4A4A4A] dark:text-dark-text-primary">
                  Data Protection
                </span>
                <span className="text-[#a8c2b5] font-medium">
                  Fully Encrypted
                </span>
              </div>
            </div>
          </div>

          {/* Data Export */}
          <div className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-[#e8e5e1] dark:border-dark-border">
            <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              Export Your Data
            </h2>
            <p className="text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              Download a complete copy of all your information stored in
              Havenly. This includes your baby&apos;s profile, event history, and
              account details.
            </p>

            {exportSuccess && (
              <div className="bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 border border-[#a8c2b5] rounded-xl p-4 mb-4">
                <p className="text-[#4A4A4A] dark:text-dark-text-primary font-medium">
                  ✓ Your data has been exported successfully! Check your
                  downloads folder.
                </p>
              </div>
            )}

            <div className="bg-[#FAF9F7] dark:bg-dark-elevated rounded-xl p-4 mb-4">
              <h3 className="font-medium text-[#4A4A4A] dark:text-dark-text-primary mb-2">
                What&apos;s included in your export:
              </h3>
              <ul className="list-disc list-inside text-[#4A4A4A] dark:text-dark-text-primary space-y-1 ml-4 text-sm">
                <li>
                  Baby profile information (name, birth date, feeding type)
                </li>
                <li>Complete event history (feeds, naps, crying episodes)</li>
                <li>Account information (email, creation date)</li>
                <li>
                  Reassurance interaction timestamps (content not included for
                  privacy)
                </li>
              </ul>
            </div>

            <button
              onClick={handleExportData}
              disabled={isExporting}
              className="bg-[#a8c2b5] text-white px-6 py-3 rounded-full hover:bg-[#97b3a4] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <span className="flex items-center">
                  <span className="animate-spin mr-2">⏳</span>
                  Preparing Export...
                </span>
              ) : (
                "Download My Data"
              )}
            </button>
          </div>

          {/* Privacy Controls */}
          <div className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-[#e8e5e1] dark:border-dark-border">
            <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              Privacy Controls
            </h2>
            <div className="space-y-4">
              <div className="border border-[#e8e5e1] dark:border-dark-border rounded-xl p-4">
                <h3 className="font-medium text-[#4A4A4A] dark:text-dark-text-primary mb-2">
                  Analytics & Tracking
                </h3>
                <p className="text-[#757575] dark:text-dark-text-secondary text-sm mb-3">
                  We only track essential functionality to improve your
                  experience. No personal data is shared.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[#4A4A4A] dark:text-dark-text-primary">
                    Minimal Analytics
                  </span>
                  <span className="text-[#a8c2b5] font-medium">
                    Enabled (Essential Only)
                  </span>
                </div>
              </div>

              <div className="border border-[#e8e5e1] dark:border-dark-border rounded-xl p-4">
                <h3 className="font-medium text-[#4A4A4A] dark:text-dark-text-primary mb-2">
                  Data Sharing
                </h3>
                <p className="text-[#757575] dark:text-dark-text-secondary text-sm mb-3">
                  Your data is never sold or shared with third parties for
                  marketing purposes.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[#4A4A4A] dark:text-dark-text-primary">
                    Third-party Sharing
                  </span>
                  <span className="text-red-500 dark:text-red-400 font-medium">
                    Disabled
                  </span>
                </div>
              </div>

              <div className="border border-[#e8e5e1] dark:border-dark-border rounded-xl p-4">
                <h3 className="font-medium text-[#4A4A4A] dark:text-dark-text-primary mb-2">
                  Data Retention
                </h3>
                <p className="text-[#757575] dark:text-dark-text-secondary text-sm mb-3">
                  Your data is kept secure and is only retained while your
                  account is active.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[#4A4A4A] dark:text-dark-text-primary">
                    Retention Policy
                  </span>
                  <span className="text-[#a8c2b5] font-medium">
                    Account Lifetime
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Data Deletion */}
          <div className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-red-100 dark:border-red-900/30">
            <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              Delete Your Account
            </h2>
            <p className="text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              If you&apos;d like to permanently delete your account and all
              associated data, please contact us. This action cannot be undone.
            </p>

            <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 mb-4">
              <h3 className="font-medium text-red-800 dark:text-red-400 mb-2">
                What happens when you delete your account:
              </h3>
              <ul className="list-disc list-inside text-red-700 dark:text-red-400 space-y-1 ml-4 text-sm">
                <li>
                  All baby profiles and event history are permanently deleted
                </li>
                <li>Your account access is immediately revoked</li>
                <li>All AI interaction history is removed</li>
                <li>This action cannot be reversed</li>
              </ul>
            </div>

            <a
              href="mailto:privacy@havenly.app?subject=Account Deletion Request"
              className="inline-flex items-center text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
            >
              <span className="material-symbols-outlined mr-2">email</span>
              Request Account Deletion
            </a>
          </div>

          {/* Contact & Support */}
          <div className="bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/20 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              Questions About Your Privacy?
            </h2>
            <p className="text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              We&apos;re here to help with any questions about your data, privacy, or
              how Havenly works.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/privacy"
                className="inline-flex items-center justify-center bg-white dark:bg-dark-card text-[#4A4A4A] dark:text-dark-text-primary px-6 py-3 rounded-full hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors"
              >
                Read Privacy Policy
              </Link>
              <a
                href="mailto:privacy@havenly.app"
                className="inline-flex items-center justify-center bg-[#a8c2b5] text-white px-6 py-3 rounded-full hover:bg-[#97b3a4] transition-colors"
              >
                Contact Privacy Team
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

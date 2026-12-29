"use client";

import Link from "next/link";
import { handleDemoRequest, resetDemo } from "@/lib/demo/api";

/** The demo has no account, so the account and encryption details would be untrue here. */
export function DemoDataPage() {
  const handleDownload = () => {
    const { body } = handleDemoRequest("GET", new URL("/api/user/export", window.location.origin));
    const url = URL.createObjectURL(new Blob([JSON.stringify(body, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "havenly-demo-data.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    resetDemo();
    window.location.assign("/dashboard");
  };

  return (
    <main className="min-h-screen px-5 py-8 font-inter">
      <div className="max-w-[560px] mx-auto flex flex-col gap-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sage-ink">
          <span className="material-symbols-outlined">arrow_back</span>
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-semibold text-ink dark:text-dark-text-primary">Your demo data</h1>
        <div className="hv-card p-6 flex flex-col gap-5 text-ink dark:text-dark-text-primary">
          <p>
            This demo has no account and no database. The moments you add are saved only in this browser,
            and nobody else can see them.
          </p>
          <button onClick={handleDownload} className="hv-btn-primary h-12 px-6 rounded-full font-semibold">
            Download my data
          </button>
          <button onClick={handleReset} className="hv-card !rounded-full h-12 px-6 font-semibold cursor-pointer">
            Start over with the sample
          </button>
        </div>
      </div>
    </main>
  );
}

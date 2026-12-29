"use client";

import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-dark-bg py-8 px-4 font-inter transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-[#a8c2b5] hover:text-[#97b3a4] transition-colors mb-4"
          >
            <span className="material-symbols-outlined mr-2">arrow_back</span>
            Back to Havenly
          </Link>
          <h1 className="text-3xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-2">
            Privacy Policy
          </h1>
          <p className="text-[#757575] dark:text-dark-text-secondary">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-dark-card rounded-2xl p-8 shadow-sm border border-[#e8e5e1] dark:border-dark-border space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] dark:text-dark-text-primary mb-4">
              Our Privacy Promise
            </h2>
            <p className="text-[#4A4A4A] dark:text-dark-text-primary leading-relaxed mb-4">
              At Havenly, we understand that your baby&apos;s information is deeply
              personal. We&apos;re committed to protecting your privacy and being
              completely transparent about how we handle your data. This isn&apos;t
              just a legal document—it&apos;s our promise to you as fellow parents.
            </p>
            <div className="bg-[#FAF9F7] dark:bg-dark-elevated rounded-xl p-4">
              <p className="text-[#4A4A4A] dark:text-dark-text-primary font-medium">
                🔒 We never sell your data. Ever. Your baby&apos;s information stays
                private and secure.
              </p>
            </div>
          </section>

          {/* What We Collect */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              What Information We Collect
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-[#4A4A4A] mb-2">
                  Baby Profile Information
                </h3>
                <ul className="list-disc list-inside text-[#4A4A4A] space-y-1 ml-4">
                  <li>
                    Baby&apos;s birth date (required for age-appropriate reassurance)
                  </li>
                  <li>
                    Baby&apos;s name (optional, helps us speak more gently with you)
                  </li>
                  <li>Feeding type (optional, for relevant guidance)</li>
                </ul>
              </div>

              <div>
                <h3 className="font-medium text-[#4A4A4A] mb-2">
                  Event Logging
                </h3>
                <ul className="list-disc list-inside text-[#4A4A4A] space-y-1 ml-4">
                  <li>Feeding times (timestamp only)</li>
                  <li>Nap start and end times</li>
                  <li>Crying episodes (timestamp only)</li>
                </ul>
              </div>

              <div>
                <h3 className="font-medium text-[#4A4A4A] mb-2">
                  Account Information
                </h3>
                <ul className="list-disc list-inside text-[#4A4A4A] space-y-1 ml-4">
                  <li>Email address (for secure sign-in)</li>
                  <li>Authentication tokens (managed securely by Supabase)</li>
                </ul>
              </div>
            </div>
          </section>

          {/* How We Use Information */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              How We Use Your Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <span className="text-[#a8c2b5] text-xl">✓</span>
                <p className="text-[#4A4A4A]">
                  Generate age-appropriate, calming reassurance based on your
                  baby&apos;s patterns
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-[#a8c2b5] text-xl">✓</span>
                <p className="text-[#4A4A4A]">
                  Provide personalized guidance that considers your baby&apos;s
                  individual development
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-[#a8c2b5] text-xl">✓</span>
                <p className="text-[#4A4A4A]">
                  Enable secure access for both parents to the same baby profile
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-[#a8c2b5] text-xl">✓</span>
                <p className="text-[#4A4A4A]">
                  Improve our service reliability and user experience
                </p>
              </div>
            </div>
          </section>

          {/* What We Don't Do */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              What We Don&apos;t Do
            </h2>
            <div className="bg-red-50/50 rounded-xl p-6 space-y-3">
              <div className="flex items-start space-x-3">
                <span className="text-red-500 text-xl">✗</span>
                <p className="text-[#4A4A4A]">
                  <strong>We never sell your data</strong> to advertisers, data
                  brokers, or anyone else
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-red-500 text-xl">✗</span>
                <p className="text-[#4A4A4A]">
                  <strong>We don&apos;t track you across the web</strong> or use
                  invasive analytics
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-red-500 text-xl">✗</span>
                <p className="text-[#4A4A4A]">
                  <strong>We don&apos;t share your information</strong> with third
                  parties for marketing
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-red-500 text-xl">✗</span>
                <p className="text-[#4A4A4A]">
                  <strong>We don&apos;t provide medical advice</strong> or replace
                  healthcare professionals
                </p>
              </div>
            </div>
          </section>

          {/* Data Security */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              How We Protect Your Data
            </h2>
            <div className="space-y-3">
              <p className="text-[#4A4A4A]">
                We use industry-standard security measures to protect your
                information:
              </p>
              <ul className="list-disc list-inside text-[#4A4A4A] space-y-1 ml-4">
                <li>End-to-end encryption for all data transmission</li>
                <li>
                  Secure database storage with row-level security policies
                </li>
                <li>Regular security audits and updates</li>
                <li>
                  Limited access controls - only essential team members can
                  access systems
                </li>
                <li>No storage of sensitive data in plain text</li>
              </ul>
            </div>
          </section>

          {/* Minimal Analytics */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              Our Minimal Analytics Approach
            </h2>
            <p className="text-[#4A4A4A] mb-4">
              We only track essential functionality to ensure Havenly works well
              for you:
            </p>
            <div className="bg-[#FAF9F7] rounded-xl p-4 space-y-2">
              <p className="text-[#4A4A4A]">
                <strong>What we track:</strong>
              </p>
              <ul className="list-disc list-inside text-[#4A4A4A] space-y-1 ml-4">
                <li>Basic usage patterns (which features are used most)</li>
                <li>Error reports (to fix bugs and improve reliability)</li>
                <li>Performance metrics (to keep the app fast)</li>
              </ul>
              <p className="text-[#4A4A4A] mt-3">
                <strong>What we don&apos;t track:</strong>
              </p>
              <ul className="list-disc list-inside text-[#4A4A4A] space-y-1 ml-4">
                <li>Personal identifiers or baby-specific information</li>
                <li>Detailed behavioral patterns or content analysis</li>
                <li>
                  Location data or device information beyond basic compatibility
                </li>
              </ul>
            </div>
          </section>

          {/* Your Rights */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              Your Rights and Control
            </h2>
            <div className="space-y-4">
              <p className="text-[#4A4A4A]">
                You have complete control over your data:
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-[#FAF9F7] rounded-xl p-4">
                  <h3 className="font-medium text-[#4A4A4A] mb-2">
                    Access Your Data
                  </h3>
                  <p className="text-[#4A4A4A] text-sm">
                    Request a complete copy of all your information at any time
                  </p>
                </div>

                <div className="bg-[#FAF9F7] rounded-xl p-4">
                  <h3 className="font-medium text-[#4A4A4A] mb-2">
                    Update Information
                  </h3>
                  <p className="text-[#4A4A4A] text-sm">
                    Modify or correct your baby&apos;s profile information anytime
                  </p>
                </div>

                <div className="bg-[#FAF9F7] rounded-xl p-4">
                  <h3 className="font-medium text-[#4A4A4A] mb-2">
                    Delete Your Account
                  </h3>
                  <p className="text-[#4A4A4A] text-sm">
                    Permanently remove all your data from our systems
                  </p>
                </div>

                <div className="bg-[#FAF9F7] rounded-xl p-4">
                  <h3 className="font-medium text-[#4A4A4A] mb-2">
                    Export Your Data
                  </h3>
                  <p className="text-[#4A4A4A] text-sm">
                    Download your event history and baby information
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              Questions or Concerns?
            </h2>
            <div className="bg-[#a8c2b5]/10 rounded-xl p-6">
              <p className="text-[#4A4A4A] mb-4">
                We&apos;re here to help and answer any questions about your privacy.
                As fellow parents, we understand how important this is.
              </p>
              <div className="space-y-2">
                <p className="text-[#4A4A4A]">
                  <strong>Email us:</strong> privacy@havenly.app
                </p>
                <p className="text-[#4A4A4A]">
                  <strong>Response time:</strong> We&apos;ll get back to you within
                  24 hours
                </p>
              </div>
            </div>
          </section>

          {/* Updates */}
          <section>
            <h2 className="text-xl font-semibold text-[#4A4A4A] mb-4">
              Policy Updates
            </h2>
            <p className="text-[#4A4A4A]">
              If we need to update this privacy policy, we&apos;ll notify you by
              email at least 30 days before any changes take effect. We&apos;ll never
              make changes that reduce your privacy protections without your
              explicit consent.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-[#a8c2b5] text-white px-6 py-3 rounded-full hover:bg-[#97b3a4] transition-colors"
          >
            Return to Havenly
          </Link>
        </div>
      </div>
    </div>
  );
}

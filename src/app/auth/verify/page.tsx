"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const checkSession = async (): Promise<boolean> => {
      const { data: { session } } = await supabase.auth.getSession();
      return !!session;
    };

    const completeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      setStatus("success");

      // Update user record
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase.from("users") as any).upsert({
          id: session.user.id,
          email: session.user.email,
          last_sign_in: new Date().toISOString(),
        }, { onConflict: "id" });
      } catch (e) {
        console.warn("User update failed:", e);
      }

      // Check for baby profiles
      let redirectPath = "/baby-setup";
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: babyAccess } = await (supabase.from("baby_access") as any)
          .select("baby_id")
          .eq("user_id", session.user.id)
          .limit(1);

        if (babyAccess && babyAccess.length > 0) {
          redirectPath = "/dashboard";
        }
      } catch (e) {
        console.warn("Baby access check failed:", e);
      }

      // Redirect
      setTimeout(() => router.push(redirectPath), 500);
    };

    const handleVerify = async () => {
      console.log('Verify page - checking for session...');

      // Check immediately
      if (await checkSession()) {
        console.log('Session found immediately');
        await completeAuth();
        return;
      }

      // Check every 500ms for up to 5 seconds
      let attempts = 0;
      const maxAttempts = 10;
      
      const interval = setInterval(async () => {
        attempts++;
        console.log(`Session check attempt ${attempts}/${maxAttempts}`);
        
        if (await checkSession()) {
          clearInterval(interval);
          console.log('Session found!');
          await completeAuth();
          return;
        }

        if (attempts >= maxAttempts) {
          clearInterval(interval);
          console.log('No session found after all attempts');
          // Even if we show error, redirect to auth which will detect the session
          setStatus("error");
        }
      }, 500);
    };

    handleVerify();
  }, [router, searchParams]);

  return (
    <div className="bg-[#FAF9F7] min-h-screen flex items-center justify-center">
      <div className="text-center p-8 max-w-md">
        {status === "loading" && (
          <>
            <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-6">
              <div className="w-8 h-8 border-4 border-[#a8c2b5] border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h2 className="text-xl font-medium text-gray-800 mb-2">
              Signing you in...
            </h2>
            <p className="text-gray-500 text-sm">
              Just a moment...
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-medium text-gray-800 mb-2">
              Welcome!
            </h2>
            <p className="text-gray-500 text-sm">
              Redirecting...
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-6">
              <div className="w-8 h-8 border-4 border-[#a8c2b5] border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h2 className="text-xl font-medium text-gray-800 mb-2">
              Almost there...
            </h2>
            <p className="text-gray-500 text-sm mb-4">
              Completing sign in...
            </p>
            <button
              onClick={() => router.push('/baby-setup')}
              className="px-6 py-3 bg-[#a8c2b5] text-white rounded-full hover:bg-[#8fa89b] transition-colors font-medium"
            >
              Continue
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="bg-[#FAF9F7] min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#a8c2b5] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    }>
      <VerifyContent />
    </Suspense>
  );
}

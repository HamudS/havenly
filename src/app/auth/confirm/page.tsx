"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

/**
 * Auth confirmation page - handles redirects from Supabase
 */
export default function AuthConfirmPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const handleAuth = async () => {
      try {
        console.log('=== Auth Confirm ===');
        console.log('URL:', window.location.href);

        const supabase = createBrowserClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        // Wait for Supabase to process the URL
        await new Promise(resolve => setTimeout(resolve, 500));

        // Check for session
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          console.log('✅ Session found:', session.user.email);
          await completeAuth(supabase, session.user.id);
          return;
        }

        // Check hash for tokens
        const hash = window.location.hash;
        if (hash && hash.includes('access_token')) {
          const hashParams = new URLSearchParams(hash.substring(1));
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          
          if (accessToken && refreshToken) {
            const { data, error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            if (!error && data.session) {
              console.log('✅ Session set from tokens');
              await completeAuth(supabase, data.session.user.id);
              return;
            }
          }
        }

        // Final session check
        await new Promise(resolve => setTimeout(resolve, 1000));
        const { data: { session: finalSession } } = await supabase.auth.getSession();
        
        if (finalSession) {
          console.log('✅ Session found on final check');
          await completeAuth(supabase, finalSession.user.id);
          return;
        }

        setStatus("error");
        setErrorMessage("Unable to complete sign in. Please try again.");

      } catch (error) {
        console.error('Auth error:', error);
        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "An error occurred");
      }
    };

    const completeAuth = async (supabase: ReturnType<typeof createBrowserClient>, userId: string) => {
      setStatus("success");

      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase.from("users") as any).upsert({
            id: user.id,
            email: user.email,
            last_sign_in: new Date().toISOString(),
          }, { onConflict: "id" });
        }
      } catch (e) {
        console.warn("User update failed:", e);
      }

      let redirectPath = "/baby-setup";
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: babyAccess } = await (supabase.from("baby_access") as any)
          .select("baby_id")
          .eq("user_id", userId)
          .limit(1);

        if (babyAccess && babyAccess.length > 0) {
          redirectPath = "/dashboard";
        }
      } catch (e) {
        console.warn("Baby access check failed:", e);
      }

      window.history.replaceState(null, '', '/auth/confirm');
      setTimeout(() => router.push(redirectPath), 1000);
    };

    handleAuth();
  }, [router]);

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
              Please wait a moment.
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
              Redirecting you now...
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-medium text-gray-800 mb-2">
              Almost there...
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              {errorMessage}
            </p>
            <button
              onClick={() => router.push('/auth')}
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

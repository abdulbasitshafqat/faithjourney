"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { describeAuthLinkError } from "@/lib/auth-redirect";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState("Verifying your session...");

  useEffect(() => {
    const handleCallback = async () => {
      let redirectPath = "/";
      try {
        const url = new URL(window.location.href);
        const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));
        const authError = url.searchParams.get("error_description") || url.searchParams.get("error") || hashParams.get("error_description") || hashParams.get("error");
        const isRecovery = url.searchParams.get("mode") === "recovery" || url.searchParams.get("type") === "recovery" || hashParams.get("type") === "recovery";
        redirectPath = isRecovery ? "/auth?recovery=1" : "/";

        if (authError) throw new Error(authError.replace(/\+/g, " "));
        const code = url.searchParams.get("code");

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          setStatus(isRecovery ? "Verified. Opening password reset..." : "Success! Redirecting you...");
        } else if (hashParams.get("access_token") && hashParams.get("refresh_token")) {
          const { error } = await supabase.auth.setSession({
            access_token: hashParams.get("access_token")!,
            refresh_token: hashParams.get("refresh_token")!,
          });
          if (error) throw error;
          setStatus(isRecovery ? "Verified. Opening password reset..." : "Success! Redirecting you...");
        } else {
          const { data: { session } } = await supabase.auth.getSession();
          if (!session) throw new Error("The sign-in link is incomplete or has expired.");
          setStatus(isRecovery ? "Verified. Opening password reset..." : "Success! Redirecting you...");
        }
      } catch (err) {
        console.error("Auth callback error:", err);
        localStorage.setItem("fj_auth_message", describeAuthLinkError(err));
        redirectPath = "/auth";
        setStatus("Authentication failed. Redirecting...");
      } finally {
        setTimeout(() => {
          router.replace(redirectPath);
        }, 900);
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-radial from-[#1e3a2f] to-[#0d1f18] text-white p-4">
      <div className="relative flex flex-col items-center justify-center p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl max-w-md w-full text-center">
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-teal-500/10 rounded-3xl pointer-events-none" />
        <Loader2 className="h-12 w-12 text-emerald-400 animate-spin mb-6" />
        <h2 className="text-2xl font-semibold tracking-wide mb-2 text-emerald-100">Faith Journey</h2>
        <p className="text-sm text-emerald-200/70">{status}</p>
      </div>
    </div>
  );
}

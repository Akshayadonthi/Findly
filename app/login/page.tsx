"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

function LoginContent() {
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";
  const { signIn, signInWithGoogle, signInAsDemo } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signIn(email, password);
      if (res.error) {
        setErrorMessage(res.error);
        setIsSubmitting(false);
      } else {
        window.location.href = redirectUrl;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsGoogleSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (res.error) {
        setErrorMessage(res.error);
        setIsGoogleSubmitting(false);
      } else {
        window.location.href = redirectUrl;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Google sign-in error.";
      setErrorMessage(msg);
      setIsGoogleSubmitting(false);
    }
  };

  const handleDemoSignIn = (role: "user" | "admin" = "user") => {
    signInAsDemo(role);
    window.location.href = redirectUrl;
  };

  return (
    <div className="min-h-[85vh] bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white border border-[#E5E0D8] rounded p-8 sm:p-10 shadow-xs space-y-6">
        
        {/* Header */}
        <div>
          <span className="block text-[11px] font-mono tracking-widest uppercase text-neutral-500 font-semibold mb-2">
            WELCOME
          </span>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
            Sign in to Findly
          </h1>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div className="p-3 bg-[#FFF5F3] border border-[#FCA5A5] text-[#C83C23] text-xs font-mono">
            {errorMessage}
          </div>
        )}

        {/* Continue with Google */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isGoogleSubmitting}
          className="w-full bg-[#18181B] hover:bg-neutral-800 text-white font-medium py-3 rounded text-sm flex items-center justify-center gap-3 transition-colors shadow-xs disabled:opacity-60 cursor-pointer"
        >
          <svg className="h-4 w-4 fill-white" viewBox="0 0 24 24">
            <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
          </svg>
          <span>{isGoogleSubmitting ? "Signing in with Google..." : "Continue with Google"}</span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center justify-center py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5E0D8]" />
          </div>
          <div className="relative bg-white px-3 text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
            OR USE EMAIL
          </div>
        </div>

        {/* Email / Password Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
              EMAIL
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 bg-white hover:bg-neutral-50 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-medium py-2.5 rounded text-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {/* Instant Demo Sign-in for immediate testing */}
        <div className="pt-2 border-t border-[#E5E0D8]/60 space-y-2">
          <span className="block text-[10px] font-mono tracking-widest uppercase text-neutral-400 text-center">
            INSTANT 1-CLICK TEST LOGIN
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoSignIn("user")}
              className="py-2 px-3 text-xs font-mono font-medium bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E5E0D8] text-neutral-800 rounded transition-colors"
            >
              Member Demo
            </button>
            <button
              type="button"
              onClick={() => handleDemoSignIn("admin")}
              className="py-2 px-3 text-xs font-mono font-medium bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E5E0D8] text-neutral-800 rounded transition-colors"
            >
              Admin Demo
            </button>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-xs text-neutral-500 leading-relaxed pt-1">
          New here?{" "}
          <Link href="/signup" className="text-neutral-900 font-semibold underline hover:text-[#C83C23] transition-colors">
            Create an account
          </Link>
          . Your email and phone are never shown publicly.
        </p>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[85vh] bg-[#FAF7F2] flex items-center justify-center text-xs font-mono text-neutral-400">LOADING...</div>}>
      <LoginContent />
    </Suspense>
  );
}

// UI REDESIGN
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthSwitchLink from "@/components/auth/AuthSwitchLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaGoogle, FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";

export default function SignUpForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<1 | 2>(1);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch {
      setError("Failed to sign in with Google");
      setIsLoading(false);
    }
  };

  const handleCredentialsSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    try {
      await axios.post("/api/auth/signup", { name, email, password });
      setStep(2); // Proceed to OTP step
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!otp || otp.length < 6) {
        throw new Error("Please enter a valid 6-digit OTP");
      }

      await axios.post("/api/auth/verify-otp", { name, email, password, otp });

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-form w-full max-w-[400px]">
      <div className="auth-heading mb-5 text-left sm:mb-6">
        <h2 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.035em] text-foreground">
          {step === 1 ? "Create an account" : "Verify your email"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step === 1 ? "Start analyzing documents instantly." : "Enter the six-digit code we sent to your inbox."}
        </p>
      </div>

      {step === 1 && <>
      {/* GOOGLE BUTTON */}
      <Button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
        variant="outline"
        className="auth-provider-button mb-4 h-11 w-full rounded-xl font-semibold transition-colors"
      >
        <FaGoogle className="mr-2 w-4 h-4 text-muted-foreground" />
        Continue with Google
      </Button>

      {/* DIVIDER */}
      <div className="auth-divider mb-5 flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Or continue with email</span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
      </>}

      {/* FORM */}
      {step === 1 ? (
        <form onSubmit={handleCredentialsSignUp} className="space-y-3">
          {error && (
            <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="signup-name" className="mb-1.5 block text-[13px] font-semibold text-foreground">
              Full Name
            </label>
            <Input
              value={name}
              id="signup-name"
              onChange={(e) => setName(e.target.value)}
              required
              className="h-10 sm:h-11"
              placeholder="Name"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-[13px] font-semibold text-foreground">
              Email
            </label>
            <Input
              type="email"
              id="signup-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-10 sm:h-11"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-1.5 block text-[13px] font-semibold text-foreground">
              Password
            </label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                id="signup-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="h-10 pr-11 sm:h-11"
                placeholder="••••••••"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
                className="auth-password-toggle absolute inset-y-0 right-1.5 my-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm-password" className="mb-1.5 block text-[13px] font-semibold text-foreground">
              Confirm Password
            </label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                id="signup-confirm-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="h-10 pr-11 sm:h-11"
                placeholder="••••••••"
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                aria-pressed={showConfirmPassword}
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="auth-password-toggle absolute inset-y-0 right-1.5 my-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="auth-primary-button mt-1 h-11 w-full rounded-xl font-semibold transition-all"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin text-primary-foreground" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Creating account...
              </div>
            ) : (
              "Create account"
            )}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-sm text-primary">
              We sent a code to <span className="font-semibold">{email}</span>.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="signup-otp" className="mb-1.5 block text-[13px] font-semibold text-foreground">
              Verification Code
            </label>
            <Input
              value={otp}
              id="signup-otp"
              onChange={(e) => setOtp(e.target.value)}
              required
              maxLength={6}
              className="h-11 text-center font-mono text-2xl tracking-[0.4em]"
              placeholder="000000"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="auth-primary-button mt-1 h-11 w-full rounded-xl font-semibold transition-all"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin text-primary-foreground" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Verifying...
              </div>
            ) : (
              "Verify & Complete Setup"
            )}
          </Button>
          
          <button
            type="button"
            onClick={() => setStep(1)}
            className="mt-4 w-full text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Back to sign up
          </button>
        </form>
      )}

      <p className="mt-5 text-center text-sm leading-relaxed text-muted-foreground">
        Already have an account?{" "}
        <AuthSwitchLink
          href="/sign-in"
          className="rounded-sm font-semibold text-primary transition hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Sign in
        </AuthSwitchLink>
      </p>

    </div>
  );
}

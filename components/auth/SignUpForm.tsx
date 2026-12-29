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
    <div className="w-full max-w-[380px]">
      <div role="group" aria-label={`Account creation step ${step} of 2`} className="mb-6 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className={`flex h-6 w-6 items-center justify-center rounded-full ${step === 1 ? "bg-primary text-primary-foreground" : "border border-primary bg-primary/10 text-primary"}`}>1</span>
        <span className={`h-px flex-1 ${step === 2 ? "bg-primary" : "bg-border"}`} />
        <span className={`flex h-6 w-6 items-center justify-center rounded-full ${step === 2 ? "bg-primary text-primary-foreground" : "border border-border bg-secondary text-muted-foreground"}`}>2</span>
        <span className="ml-1">{step === 1 ? "Account details" : "Email verification"}</span>
      </div>

      <div className="mb-6 text-left">
        <h2 className="mb-1 text-2xl font-semibold tracking-tight text-foreground">
          {step === 1 ? "Create an account" : "Verify your email"}
        </h2>
        <p className="text-muted-foreground text-sm">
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
        className="mb-6 h-11 w-full rounded-xl font-semibold"
      >
        <FaGoogle className="mr-2 w-4 h-4 text-muted-foreground" />
        Continue with Google
      </Button>

      {/* DIVIDER */}
      <div className="mb-6 flex items-center">
        <div className="flex-grow border-t border-border"></div>
        <span className="px-3 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Or continue with email</span>
        <div className="flex-grow border-t border-border"></div>
      </div>
      </>}

      {/* FORM */}
      {step === 1 ? (
        <form onSubmit={handleCredentialsSignUp} className="space-y-4">
          {error && (
            <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="signup-name" className="mb-1.5 block text-sm font-medium text-foreground">
              Full Name
            </label>
            <Input
              value={name}
              id="signup-name"
              onChange={(e) => setName(e.target.value)}
              required
              className="h-11"
              placeholder="Name"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              type="email"
              id="signup-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-1.5 block text-sm font-medium text-foreground">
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
                className="h-11 pr-10"
                placeholder="••••••••"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground transition"
              >
                {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm-password" className="mb-1.5 block text-sm font-medium text-foreground">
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
                className="h-11 pr-10"
                placeholder="••••••••"
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                aria-pressed={showConfirmPassword}
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground transition"
              >
                {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="mt-2 h-11 w-full rounded-xl"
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
            <label htmlFor="signup-otp" className="mb-1.5 block text-sm font-medium text-foreground">
              Verification Code
            </label>
            <Input
              value={otp}
              id="signup-otp"
              onChange={(e) => setOtp(e.target.value)}
              required
              maxLength={6}
              className="h-11 text-center text-2xl tracking-[0.4em] font-mono"
              placeholder="000000"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="mt-2 h-11 w-full rounded-xl"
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
            className="w-full text-sm font-medium text-muted-foreground hover:text-foreground mt-4 transition"
          >
            Back to sign up
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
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

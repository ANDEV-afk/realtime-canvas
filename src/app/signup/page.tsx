"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AuthShell,
  GoogleIcon,
  PasswordInput,
} from "@/components/auth/auth-shell";
import {
  AUTH_REDIRECT_PATH,
  signInWithGoogle,
  signUp,
  useSession,
} from "@/lib/auth-client";
import { SignUpInput, signUpSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignUpPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    const redirectTo =
      new URLSearchParams(window.location.search).get("redirect") ||
      AUTH_REDIRECT_PATH;
    router.replace(redirectTo);
  }, [session, router]);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      const rawData = {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      };

      const parsedData = signUpSchema.safeParse(rawData);
      if (!parsedData.success) {
        setError(parsedData.error.issues[0]?.message ?? "Invalid input");
        return;
      }

      const searchParams =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : null;
      const redirectTo = searchParams?.get("redirect") || AUTH_REDIRECT_PATH;

      const data: SignUpInput = parsedData.data;
      const res = await signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
        callbackURL: redirectTo,
      });

      if (res.error) {
        setError(res.error.message || "Something went wrong");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setGoogleLoading(true);
    setError(null);

    try {
      const searchParams =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : null;
      const redirectTo = searchParams?.get("redirect") || AUTH_REDIRECT_PATH;

      const res = await signInWithGoogle(redirectTo);
      if (res.error) {
        setError(res.error.message || "Google sign in failed");
        setGoogleLoading(false);
      }
    } catch {
      setError("Google sign in failed. Check your Google OAuth settings.");
      setGoogleLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create account"
      description="Start your first board for free."
      footer={
        <>
          Already have an account? <Link href="/login">Log in</Link>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="John Doe"
            autoComplete="name"
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput signup />
        </div>

        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={loading || googleLoading}
          className="cb-submit"
        >
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="cb-or">or</div>

      <Button
        type="button"
        variant="outline"
        onClick={handleGoogleSignUp}
        disabled={loading || googleLoading}
        className="cb-google"
      >
        <GoogleIcon />
        {googleLoading ? "Redirecting..." : "Continue with Google"}
      </Button>
    </AuthShell>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError, Input, Label } from "@/components/ui/field";
import { registerSchema, signInSchema } from "@/lib/validation/auth";
import { passwordResetSchema, updatePasswordSchema } from "@/lib/validation/api";

type Mode = "register" | "sign-in" | "forgot-password" | "reset-password";

const copy: Record<Mode, { eyebrow: string; title: string; description: string; action: string }> = {
  register: {
    eyebrow: "Join the board",
    title: "Create your account",
    description: "A verified email is required to submit an idea or cast a vote.",
    action: "Create account",
  },
  "sign-in": {
    eyebrow: "Welcome back",
    title: "Sign in",
    description: "Manage your ideas, follow their review, and vote in open polls.",
    action: "Sign in",
  },
  "forgot-password": {
    eyebrow: "Account recovery",
    title: "Reset your password",
    description: "Enter your email and we will send you a secure reset link.",
    action: "Send reset link",
  },
  "reset-password": {
    eyebrow: "Account recovery",
    title: "Choose a new password",
    description: "Use at least eight characters.",
    action: "Update password",
  },
};

const endpoints: Record<Mode, string> = {
  register: "/api/v1/auth/register",
  "sign-in": "/api/v1/auth/sign-in",
  "forgot-password": "/api/v1/auth/password-reset",
  "reset-password": "/api/v1/auth/update-password",
};

type Notice = { text: string; tone: "info" | "error" | "success" };

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState(false);
  const text = copy[mode];

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setNotice(null);

    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const schema =
      mode === "register"
        ? registerSchema
        : mode === "sign-in"
          ? signInSchema
          : mode === "forgot-password"
            ? passwordResetSchema
            : updatePasswordSchema;

    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])),
      );
      return;
    }

    const payload =
      mode === "register"
        ? {
            fullName: data.fullName,
            email: data.email,
            password: data.password,
            country: data.country,
            phoneNumber: data.phoneNumber || undefined,
          }
        : data;

    setPending(true);
    try {
      const response = await fetch(endpoints[mode], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json();

      if (!response.ok) {
        setErrors(body.error?.fields ?? {});
        setNotice({ text: body.error?.message ?? "Something went wrong. Try again.", tone: "error" });
        return;
      }

      if (mode === "sign-in") {
        const next = new URLSearchParams(window.location.search).get("next");
        router.push(next?.startsWith("/") ? next : "/dashboard");
        router.refresh();
      } else if (mode === "register") {
        setNotice({ text: "Account created. Check your email to verify it, then sign in.", tone: "success" });
      } else if (mode === "forgot-password") {
        setNotice({ text: "If that email exists, a reset link is on its way.", tone: "success" });
      } else {
        setNotice({ text: "Password updated. You can now sign in.", tone: "success" });
      }
    } catch {
      setNotice({ text: "Network error. Please try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  const toneClass =
    notice?.tone === "error"
      ? "bg-red-50 text-red-700"
      : notice?.tone === "success"
        ? "bg-brand-50 text-brand-800"
        : "bg-brand-50 text-brand-800";

  return (
    <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center">
      <aside className="hidden lg:block">
        <p className="flex items-center gap-3 text-sm font-medium text-brand-700">
          <span className="h-px w-6 bg-brand-400" aria-hidden="true" />
          Community app research
        </p>
        <h2 className="mt-5 text-balance font-serif text-4xl leading-[1.1] text-ink">
          Every good product begins as a clearly stated need.
        </h2>
        <p className="mt-5 max-w-md text-pretty leading-7 text-muted">
          AppVision is a public notebook of app ideas. Share what you wish existed, see how others
          describe the same problem, and vote for the concepts worth building.
        </p>
        <div className="mt-8 rounded-md border border-line bg-white/70 p-5">
          <Quote className="text-brand-400" size={20} aria-hidden="true" />
          <p className="mt-3 font-serif text-lg leading-7 text-ink">
            A clear problem statement is the first draft of the product.
          </p>
          <p className="mt-2 text-xs uppercase tracking-wide text-muted">AppVision principle</p>
        </div>
        <ul className="mt-8 space-y-3 text-sm text-muted">
          {["Submit ideas in five guided steps", "One verified vote per participant", "Results from valid votes only"].map(
            (item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                {item}
              </li>
            ),
          )}
        </ul>
      </aside>

      <Card className="w-full p-7 sm:p-9">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-brand-700">
          <Eye size={14} aria-hidden="true" /> {text.eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-ink">{text.title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">{text.description}</p>

        <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
          {mode === "register" && (
            <>
              <div>
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" name="fullName" autoComplete="name" required />
                <FieldError>{errors.fullName}</FieldError>
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input id="country" name="country" autoComplete="country-name" required />
                <FieldError>{errors.country}</FieldError>
              </div>
              <div>
                <Label htmlFor="phoneNumber">
                  Phone number <span className="font-normal text-muted">(optional)</span>
                </Label>
                <Input id="phoneNumber" name="phoneNumber" type="tel" autoComplete="tel" />
              </div>
            </>
          )}

          {(mode === "forgot-password" || mode === "register" || mode === "sign-in") && (
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
              <FieldError>{errors.email}</FieldError>
            </div>
          )}

          {(mode === "register" || mode === "sign-in" || mode === "reset-password") && (
            <div>
              <Label htmlFor="password">
                {mode === "reset-password" ? "New password" : "Password"}
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={
                  mode === "register" || mode === "reset-password"
                    ? "new-password"
                    : "current-password"
                }
                required
              />
              <FieldError>{errors.password}</FieldError>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Please wait…" : text.action}
          </Button>
          {notice && (
            <p role="status" aria-live="polite" className={`rounded-md p-3 text-sm ${toneClass}`}>
              {notice.text}
            </p>
          )}
        </form>

        {mode !== "reset-password" && (
          <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm text-brand-700">
            {mode === "sign-in" && <Link href="/forgot-password">Forgot password?</Link>}
            <Link href={mode === "register" ? "/sign-in" : "/register"}>
              {mode === "register" ? "Already have an account? Sign in" : "Need an account? Register"}
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}

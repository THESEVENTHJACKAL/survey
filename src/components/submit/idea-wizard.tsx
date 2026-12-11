"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/field";
import { ideaSchema, type IdeaInput } from "@/lib/validation/idea";
import { cn } from "@/lib/utils";

const platformOptions = [
  { label: "Web", value: "web" },
  { label: "Android", value: "android" },
  { label: "iOS", value: "ios" },
  { label: "Desktop", value: "desktop" },
  { label: "Multiple platforms", value: "multiple" },
] as const;

const experienceOptions = [
  { label: "Simple/minimal", value: "simple" },
  { label: "Professional", value: "professional" },
  { label: "Modern/colourful", value: "modern" },
  { label: "Customisable", value: "customisable" },
  { label: "Other", value: "other" },
] as const;

const stepTitles = [
  "Basic information",
  "Problem and audience",
  "Features and differentiation",
  "Platform and experience",
  "Review and submit",
];

const reviewLabels: Record<string, string> = {
  appName: "App name",
  shortSummary: "Short summary",
  categoryId: "Category",
  problem: "Problem",
  audience: "Audience",
  currentAlternatives: "Current alternatives",
  features: "Key features",
  differentiation: "Differentiation",
  exampleApp: "Reference app",
  platform: "Platform",
  experience: "Experience",
  accessibilityNotes: "Accessibility notes",
};

type Values = Record<string, string>;
type Category = { id: string; name: string };

export function IdeaWizard() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch("/api/v1/categories")
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => setCategories(body?.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function field(
    name: string,
    label: string,
    options?: { textarea?: boolean; placeholder?: string },
  ) {
    return (
      <div key={name}>
        <Label htmlFor={name}>{label}</Label>
        {options?.textarea ? (
          <Textarea
            id={name}
            name={name}
            value={values[name] ?? ""}
            placeholder={options.placeholder}
            onChange={(e) => set(name, e.target.value)}
          />
        ) : (
          <Input
            id={name}
            name={name}
            value={values[name] ?? ""}
            placeholder={options?.placeholder}
            onChange={(e) => set(name, e.target.value)}
          />
        )}
        <FieldError>{errors[name]}</FieldError>
      </div>
    );
  }

  function validateCurrentStep() {
    const nextErrors: Record<string, string> = {};
    const required: Record<number, string[]> = {
      0: ["appName", "shortSummary", "categoryId"],
      1: ["problem", "audience"],
      2: ["features", "differentiation"],
      3: ["platform", "experience"],
    };

    for (const name of required[step] ?? []) {
      if (!(values[name] ?? "").trim()) nextErrors[name] = "This field is required.";
    }
    if (step === 4 && !agreed) {
      nextErrors.agreed = "Confirm the submission guidelines before sending.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submit() {
    setMessage("");
    if (!validateCurrentStep()) return;

    const payload = {
      ...values,
      categoryId: values.categoryId || "00000000-0000-0000-0000-000000000000",
      features: (values.features ?? "").split(",").map((item) => item.trim()).filter(Boolean),
      platform: values.platform || "web",
      experience: values.experience || "simple",
      agreedToGuidelines: agreed,
    } as unknown as IdeaInput;

    const parsed = ideaSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      setMessage("Please correct the highlighted fields.");
      setStep(0);
      return;
    }

    try {
      const response = await fetch("/api/v1/ideas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify(parsed.data),
      });
      const result = await response.json();

      if (!response.ok) {
        setErrors(result.error?.fields ?? {});
        setMessage(result.error?.message ?? "The idea could not be submitted.");
        return;
      }

      setMessage("Submitted for review. Track its status on your dashboard.");
    } catch {
      setMessage("Network error. Please try again.");
    }
  }

  function displayValue(key: string, value: string) {
    if (key === "categoryId") {
      return categories.find((category) => category.id === value)?.name ?? value;
    }
    if (key === "platform") {
      return platformOptions.find((option) => option.value === value)?.label ?? value;
    }
    if (key === "experience") {
      return experienceOptions.find((option) => option.value === value)?.label ?? value;
    }
    return value;
  }

  return (
    <Card className="p-6 sm:p-8">
      <ol className="mb-8 flex flex-wrap gap-x-1 gap-y-3" aria-label="Submission progress">
        {stepTitles.map((title, index) => {
          const complete = index < step;
          const current = index === step;
          return (
            <li key={title} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-medium transition-colors",
                  complete && "border-brand-700 bg-brand-700 text-white",
                  current && "border-brand-700 bg-white text-brand-800",
                  !complete && !current && "border-line bg-white text-muted",
                )}
              >
                {complete ? <Check size={14} aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={cn(
                  "hidden text-xs sm:inline",
                  current ? "font-medium text-ink" : "text-muted",
                )}
              >
                {title}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
        Step {step + 1} of {stepTitles.length}
      </p>
      <h2 className="mt-1 font-serif text-2xl text-ink">{stepTitles[step]}</h2>

      <div className="mt-6 space-y-5">
        {step === 0 && (
          <>
            {field("appName", "App name", { placeholder: "e.g. StudyBuddy" })}
            {field("shortSummary", "Short summary (max 160 characters)", { textarea: true })}
            <div>
              <Label htmlFor="categoryId">Category</Label>
              <Select
                id="categoryId"
                name="categoryId"
                value={values.categoryId ?? ""}
                onChange={(e) => set("categoryId", e.target.value)}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
              <FieldError>{errors.categoryId}</FieldError>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            {field("problem", "What problem would this app solve?", { textarea: true })}
            {field("audience", "Who would benefit most?", { textarea: true })}
            {field("currentAlternatives", "How do people solve this today? (optional)", {
              textarea: true,
            })}
          </>
        )}
        {step === 2 && (
          <>
            {field("features", "Key features — separate up to five with commas", {
              textarea: true,
              placeholder: "Feature one, Feature two",
            })}
            {field("differentiation", "What makes it different?", { textarea: true })}
            {field("exampleApp", "Example of an existing app (optional)")}
          </>
        )}
        {step === 3 && (
          <>
            <div>
              <Label htmlFor="platform">Intended platform</Label>
              <Select
                id="platform"
                name="platform"
                value={values.platform ?? ""}
                onChange={(e) => set("platform", e.target.value)}
              >
                <option value="">Select a platform</option>
                {platformOptions.map((platform) => (
                  <option key={platform.value} value={platform.value}>
                    {platform.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="experience">Preferred experience</Label>
              <Select
                id="experience"
                name="experience"
                value={values.experience ?? ""}
                onChange={(e) => set("experience", e.target.value)}
              >
                <option value="">Select an experience</option>
                {experienceOptions.map((experience) => (
                  <option key={experience.value} value={experience.value}>
                    {experience.label}
                  </option>
                ))}
              </Select>
            </div>
            {field("accessibilityNotes", "Accessibility or language requirements (optional)", {
              textarea: true,
            })}
          </>
        )}
        {step === 4 && (
          <>
            <dl className="divide-y divide-line rounded-md border border-line bg-paper/60 px-5">
              {Object.entries(values).map(([key, value]) => (
                <div key={key} className="grid gap-1 py-3 sm:grid-cols-[170px_1fr]">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                    {reviewLabels[key] ?? key}
                  </dt>
                  <dd className="whitespace-pre-line text-sm text-ink">
                    {displayValue(key, value)}
                  </dd>
                </div>
              ))}
            </dl>
            <label className="flex items-start gap-3 rounded-md border border-line p-4 text-sm leading-6 text-ink">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-line accent-brand-700"
              />
              <span>
                I confirm this idea is my own and I agree to the{" "}
                <a
                  className="font-medium text-brand-700 hover:underline"
                  href="/terms"
                  target="_blank"
                  rel="noreferrer"
                >
                  submission guidelines
                </a>
                .
              </span>
            </label>
            <FieldError>{errors.agreed}</FieldError>
          </>
        )}
      </div>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-6 rounded-md bg-brand-50 p-3 text-sm text-brand-800"
        >
          {message}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
        <Button
          variant="secondary"
          onClick={() => setStep((value) => Math.max(0, value - 1))}
          disabled={step === 0}
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back
        </Button>
        {step < 4 ? (
          <Button
            onClick={() => {
              if (validateCurrentStep()) setStep((value) => value + 1);
            }}
          >
            Continue <ArrowRight size={15} aria-hidden="true" />
          </Button>
        ) : (
          <Button onClick={submit}>Submit for review</Button>
        )}
      </div>
    </Card>
  );
}

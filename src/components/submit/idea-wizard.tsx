"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/field";
import { ideaSchema, type IdeaInput } from "@/lib/validation/idea";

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

type Values = Record<string, string>;
type Category = { id: string; name: string };

export function IdeaWizard() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    fetch("/api/v1/categories")
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => setCategories(body?.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function field(name: string, label: string, options?: { textarea?: boolean; placeholder?: string }) {
    return (
      <div key={name}>
        <Label htmlFor={name}>{label}</Label>
        {options?.textarea ? (
          <Textarea id={name} name={name} value={values[name] ?? ""} placeholder={options.placeholder} onChange={(e) => set(name, e.target.value)} />
        ) : (
          <Input id={name} name={name} value={values[name] ?? ""} placeholder={options?.placeholder} onChange={(e) => set(name, e.target.value)} />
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

  return (
    <Card className="p-6 sm:p-8">
      <ol className="mb-8 flex flex-wrap gap-2" aria-label="Submission progress">
        {stepTitles.map((title, index) => (
          <li key={title} className="flex items-center gap-2">
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-medium ${index <= step ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"}`}>
              {index < step ? <Check size={14} aria-hidden="true" /> : index + 1}
            </span>
            <span className={`hidden text-xs sm:inline ${index === step ? "font-medium text-slate-900" : "text-slate-500"}`}>{title}</span>
          </li>
        ))}
      </ol>

      <h2 className="text-xl font-semibold text-slate-900">{stepTitles[step]}</h2>

      <div className="mt-6 space-y-5">
        {step === 0 && (
          <>
            {field("appName", "App name", { placeholder: "e.g. StudyBuddy" })}
            {field("shortSummary", "Short summary (max 160 characters)", { textarea: true })}
            <div>
              <Label htmlFor="categoryId">Category</Label>
              <Select id="categoryId" name="categoryId" value={values.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value)}>
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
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
            {field("currentAlternatives", "How do people solve this today? (optional)", { textarea: true })}
          </>
        )}
        {step === 2 && (
          <>
            {field("features", "Key features — separate up to five with commas", { textarea: true, placeholder: "Feature one, Feature two" })}
            {field("differentiation", "What makes it different?", { textarea: true })}
            {field("exampleApp", "Example of an existing app (optional)")}
          </>
        )}
        {step === 3 && (
          <>
            <div>
              <Label htmlFor="platform">Intended platform</Label>
              <Select id="platform" name="platform" value={values.platform ?? ""} onChange={(e) => set("platform", e.target.value)}>
                <option value="">Select a platform</option>
                {platformOptions.map((platform) => <option key={platform.value} value={platform.value}>{platform.label}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="experience">Preferred experience</Label>
              <Select id="experience" name="experience" value={values.experience ?? ""} onChange={(e) => set("experience", e.target.value)}>
                <option value="">Select an experience</option>
                {experienceOptions.map((experience) => <option key={experience.value} value={experience.value}>{experience.label}</option>)}
              </Select>
            </div>
            {field("accessibilityNotes", "Accessibility or language requirements (optional)", { textarea: true })}
          </>
        )}
        {step === 4 && (
          <>
          <dl className="grid gap-3 rounded-lg bg-slate-50 p-5 text-sm">
            {Object.entries(values).map(([key, value]) => (
              <div key={key} className="grid gap-1 sm:grid-cols-[180px_1fr]">
                <dt className="text-slate-500">{key}</dt>
                <dd className="whitespace-pre-line text-slate-800">{value}</dd>
              </div>
            ))}
          </dl>
          <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-4 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300"
            />
            <span>
              I confirm this idea is my own and I agree to the{" "}
              <a className="text-brand-700 hover:underline" href="/terms" target="_blank" rel="noreferrer">
                submission guidelines
              </a>
              .
            </span>
          </label>
          <FieldError>{errors.agreed}</FieldError>
          </>
        )}
      </div>

      {message && <p className="mt-6 rounded-lg bg-brand-50 p-3 text-sm text-brand-800">{message}</p>}

      <div className="mt-8 flex justify-between gap-3">
        <Button variant="secondary" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
          <ArrowLeft size={15} aria-hidden="true" /> Back
        </Button>
        {step < 4 ? (
          <Button onClick={() => { if (validateCurrentStep()) setStep((value) => value + 1); }}>
            Continue <ArrowRight size={15} aria-hidden="true" />
          </Button>
        ) : (
          <Button onClick={submit}>Submit for review</Button>
        )}
      </div>
    </Card>
  );
}

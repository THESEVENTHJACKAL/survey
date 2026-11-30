"use client";

import { useState } from "react";
import type { Profile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/field";

export function ProfileForm({ initial }: { initial: Profile }) {
  const [fullName, setFullName] = useState(initial.full_name);
  const [displayName, setDisplayName] = useState(initial.display_name ?? "");
  const [country, setCountry] = useState(initial.country);
  const [phoneNumber, setPhoneNumber] = useState(initial.phone_number ?? "");
  const [idType, setIdType] = useState(initial.identification_type ?? "");
  const [idNumber, setIdNumber] = useState(initial.identification_number ?? "");
  const [consent, setConsent] = useState(Boolean(initial.identification_consent_at));
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch("/api/v1/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          display_name: displayName || null,
          country,
          phone_number: phoneNumber || null,
          identification_type: idType || null,
          identification_number: idNumber || null,
          identification_consent_at: consent
            ? initial.identification_consent_at ?? new Date().toISOString()
            : null,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(true);
        setMessage(body.error?.message ?? "Profile could not be updated.");
        return;
      }
      setMessage("Profile saved.");
    } catch {
      setError(true);
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="p-6">
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" value={fullName} minLength={2} required onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="displayName">Display name <span className="text-slate-400">(optional)</span></Label>
          <Input id="displayName" value={displayName} maxLength={60} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <Input id="country" value={country} minLength={2} required onChange={(e) => setCountry(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="phone">Phone number <span className="text-slate-400">(optional)</span></Label>
          <Input id="phone" type="tel" value={phoneNumber} maxLength={30} onChange={(e) => setPhoneNumber(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="idType">Means of identification <span className="text-slate-400">(optional)</span></Label>
          <Select id="idType" value={idType} onChange={(e) => setIdType(e.target.value)}>
            <option value="">None</option>
            <option value="national_id">National identity card</option>
            <option value="passport">International passport</option>
            <option value="drivers_licence">Driver&apos;s licence</option>
            <option value="voters_card">Voter&apos;s card</option>
            <option value="other">Other</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="idNumber">Identification number <span className="text-slate-400">(optional)</span></Label>
          <Input id="idNumber" value={idNumber} maxLength={120} onChange={(e) => setIdNumber(e.target.value)} />
        </div>
        <label className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300"
          />
          <span>
            I consent to AppVision storing the identification details above for the documented
            verification need. Consent is required before those details can be saved and can be
            withdrawn here at any time.
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
          {message && (
            <p className={`text-sm ${error ? "text-red-600" : "text-brand-700"}`}>{message}</p>
          )}
        </div>
      </form>
    </Card>
  );
}

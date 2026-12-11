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
    <Card className="p-6 sm:p-8">
      <form onSubmit={onSubmit} className="space-y-8">
        <section>
          <h2 className="font-serif text-xl text-ink">Basic details</h2>
          <p className="mt-1 text-sm text-muted">
            Used to identify your submissions to moderators. Only your display name is ever shown
            publicly, and even that is optional.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                value={fullName}
                autoComplete="name"
                minLength={2}
                required
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="displayName">
                Display name <span className="font-normal text-muted">(optional)</span>
              </Label>
              <Input
                id="displayName"
                value={displayName}
                autoComplete="nickname"
                maxLength={60}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={country}
                autoComplete="country-name"
                minLength={2}
                required
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="phone">
                Phone number <span className="font-normal text-muted">(optional)</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                value={phoneNumber}
                autoComplete="tel"
                maxLength={30}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="border-t border-line pt-7">
          <h2 className="font-serif text-xl text-ink">Optional identification</h2>
          <p className="mt-1 text-sm text-muted">
            Only collect what the survey actually needs. These fields are never shown publicly and
            are excluded from exports.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="idType">
                Means of identification <span className="font-normal text-muted">(optional)</span>
              </Label>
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
              <Label htmlFor="idNumber">
                Identification number <span className="font-normal text-muted">(optional)</span>
              </Label>
              <Input
                id="idNumber"
                value={idNumber}
                maxLength={120}
                onChange={(e) => setIdNumber(e.target.value)}
              />
            </div>
          </div>
          <label className="mt-5 flex items-start gap-3 rounded-md border border-line bg-paper/60 p-4 text-sm leading-6 text-ink">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-line accent-brand-700"
            />
            <span>
              I consent to AppVision storing the identification details above for the documented
              verification need. Consent is required before those details can be saved and can be
              withdrawn here at any time.
            </span>
          </label>
        </section>

        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
          {message && (
            <p
              role="status"
              aria-live="polite"
              className={`text-sm ${error ? "text-red-700" : "text-brand-700"}`}
            >
              {message}
            </p>
          )}
        </div>
      </form>
    </Card>
  );
}

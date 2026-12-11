"use client";

import { useEffect, useState } from "react";
import type { Category } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/field";

export function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/v1/admin/categories")
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (active && body) setCategories(body.data ?? []);
      })
      .catch(() => {
        if (active) setMessage("Categories could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, []);

  function reset() {
    setEditingId(null);
    setName("");
    setDescription("");
    setIsActive(true);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          name,
          description: description || null,
          is_active: isActive,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Category could not be saved.");
        return;
      }
      const saved: Category = body.data;
      setCategories((current) =>
        editingId
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [...current, saved].sort((a, b) => a.name.localeCompare(b.name)),
      );
      reset();
      setMessage(editingId ? "Category updated." : "Category created.");
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <section>
        <h3 className="mb-4 font-serif text-xl text-ink">Existing categories</h3>
        {categories.length ? (
          <Card className="divide-y divide-line overflow-hidden">
            {categories.map((category) => (
              <div key={category.id} className="flex items-start justify-between gap-4 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink">{category.name}</p>
                    <Badge
                      className={
                        category.is_active
                          ? "bg-brand-50 text-brand-700"
                          : "bg-slate-100 text-muted"
                      }
                    >
                      {category.is_active ? "Active" : "Hidden"}
                    </Badge>
                  </div>
                  {category.description && (
                    <p className="mt-1 text-sm text-muted">{category.description}</p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditingId(category.id);
                    setName(category.name);
                    setDescription(category.description ?? "");
                    setIsActive(category.is_active);
                  }}
                >
                  Edit
                </Button>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="border-dashed bg-transparent p-8 text-sm text-muted shadow-none">
            No categories found.
          </Card>
        )}
      </section>

      <section>
        <h3 className="mb-4 font-serif text-xl text-ink">
          {editingId ? "Edit category" : "New category"}
        </h3>
        <Card className="p-5">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                value={name}
                minLength={2}
                maxLength={60}
                required
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="category-description">Description</Label>
              <Textarea
                id="category-description"
                value={description}
                maxLength={500}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                className="h-4 w-4 rounded border-line accent-brand-700"
              />
              Available during submission and filtering
            </label>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={pending}>
                {pending ? "Saving…" : editingId ? "Save changes" : "Create category"}
              </Button>
              {editingId && (
                <Button type="button" size="sm" variant="ghost" onClick={reset}>
                  Cancel
                </Button>
              )}
            </div>
            {message && (
              <p role="status" aria-live="polite" className="text-sm text-brand-700">
                {message}
              </p>
            )}
          </form>
        </Card>
      </section>
    </div>
  );
}

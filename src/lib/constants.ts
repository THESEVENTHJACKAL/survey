export const PAGE_SIZE = 20;

export const CATEGORIES = [
  "Education",
  "Finance",
  "Healthcare",
  "Entertainment",
  "Business",
  "Productivity",
  "Social networking",
  "Lifestyle",
  "Shopping",
  "Travel",
  "Other",
] as const;

export const PLATFORMS = ["Web", "Android", "iOS", "Desktop", "Multiple platforms"] as const;

export const EXPERIENCES = [
  "Simple/minimal",
  "Professional",
  "Modern/colourful",
  "Customisable",
  "Other",
] as const;

export const REPORT_REASONS = ["Spam", "Duplicate", "Abusive/inappropriate", "Misleading", "Other"] as const;

export const NAV_LINKS = [
  { label: "Explore Ideas", href: "/explore" },
  { label: "Polls & Rankings", href: "/polls" },
  { label: "Submit an Idea", href: "/submit" },
] as const;

export const FOOTER_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Support", href: "/support" },
] as const;

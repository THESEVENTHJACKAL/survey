export type Role = "participant" | "admin";
export type AccountStatus = "active" | "suspended" | "deactivated";
export type IdeaStatus = "draft" | "pending_review" | "approved" | "rejected" | "archived";
export type PollStatus = "upcoming" | "active" | "closed";
export type ResultsVisibility = "live" | "after_close";

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  display_name: string | null;
  country: string;
  phone_number: string | null;
  identification_type: string | null;
  identification_number: string | null;
  identification_consent_at: string | null;
  role: Role;
  account_status: AccountStatus;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Idea {
  id: string;
  user_id: string;
  category_id: string;
  app_name: string;
  short_summary: string;
  problem_statement: string;
  target_audience: string;
  current_alternatives: string | null;
  key_features: string[];
  differentiation: string;
  example_app: string | null;
  platform_preferences: string[];
  experience_preferences: string | null;
  accessibility_notes: string | null;
  status: IdeaStatus;
  moderation_note: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  approved_at: string | null;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export interface Poll {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  results_visibility: ResultsVisibility;
  allow_vote_change: boolean;
  force_closed_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PollResult {
  idea_id: string;
  app_name: string;
  vote_count: number;
  percentage: number;
  rank: number;
}

export interface PlatformStats {
  ideas: number;
  participants: number;
  votes: number;
}

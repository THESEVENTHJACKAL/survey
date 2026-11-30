import type { IdeaInput } from "@/lib/validation/idea";

/** Maps wizard field names to database column names. Undefined values are omitted. */
export function toIdeaColumns(input: Partial<IdeaInput>): Record<string, unknown> {
  const columns: Record<string, unknown> = {};

  if (input.appName !== undefined) columns.app_name = input.appName;
  if (input.shortSummary !== undefined) columns.short_summary = input.shortSummary;
  if (input.categoryId !== undefined) columns.category_id = input.categoryId;
  if (input.problem !== undefined) columns.problem_statement = input.problem;
  if (input.audience !== undefined) columns.target_audience = input.audience;
  if (input.currentAlternatives !== undefined) columns.current_alternatives = input.currentAlternatives || null;
  if (input.features !== undefined) columns.key_features = input.features;
  if (input.differentiation !== undefined) columns.differentiation = input.differentiation;
  if (input.exampleApp !== undefined) columns.example_app = input.exampleApp || null;
  if (input.platform !== undefined) columns.platform_preferences = [input.platform];
  if (input.experience !== undefined) columns.experience_preferences = input.experience;
  if (input.accessibilityNotes !== undefined) columns.accessibility_notes = input.accessibilityNotes || null;

  return columns;
}

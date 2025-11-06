export type Level = "bachelor" | "master" | "other";
export type StudyMode = "on_campus" | "online" | "hybrid";
export type Intensity = "full_time" | "part_time" | "mixed" | "unknown";

/**
 * Queue-facing status set.
 */
export type Status = "unreviewed" | "correct" | "false_positive" | "broken_url";

export interface ProgrammeRecord {
  // Original columns
  scrape_date: string;
  main_org_id: string;
  main_org_name: string;
  main_org_country: string;
  study_department: string;
  study_name: string;
  study_id: string;
  types_: string;            // raw type (e.g., bachelor/master)
  degree_type: string;       // raw degree (e.g., BSC/MSc)
  study_mode: string;        // raw mode string
  intensity: string;         // raw intensity string
  source_url: string;
  extracted_url: string;

  // Review meta
  auditor: string;
  date_processed: string;

  status: Status;

  id_if_already_in_db: string;
  comments: string;

  /**
   * Legacy per-field validation flags (tri-state).
   * null => not reviewed yet
   */
  title_ok: boolean | null;
  degree_ok: boolean | null;
  study_mode_ok: boolean | null;
  intensity_ok: boolean | null;

  // User-edited / accepted values (null until a user sets or accepts them)
  final_title: string | null;
  final_level: Level | null;
  final_degree_code: string | null;
  final_study_mode: StudyMode | null;
  final_intensity: Intensity | null;

  // Optional, only if you want to persist a user-edited canonical URL later
  final_url?: string | null;

  http_status: string;
  unreachable_reason_code: string;

  // Assist fields
  assist_title_similarity: number;
  assist_degree_suggestion: string;
  assist_mode_suggestion: string;
  assist_intensity_suggestion: string;

  // Identifiers
  record_uid: string;
  batch_id: string;

  // Optional preview helpers
  page_title?: string | null;
  h1_text?: string | null;
  degree_hints?: string[] | null;
  level_hints?: string[] | null;
  mode_hints?: string[] | null;
  intensity_hints?: string[] | null;
  content_snippet?: string | null;
}

export interface ChangeLogEntry {
  record_uid: string;
  field: string;
  old_value: string;
  new_value: string;
  user: string;
  timestamp: string;
}

export interface Batch {
  batch_id: string;
  name: string;
  created_at: string;
  record_count: number;
}

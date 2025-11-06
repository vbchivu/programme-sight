export type Level = "bachelor" | "master" | "other";
export type StudyMode = "on_campus" | "online" | "hybrid";
export type Intensity = "full_time" | "part_time" | "mixed" | "unknown";

/**
 * User-visible record status for the review queue.
 * Simplified taxonomy plus legacy kept for compatibility where referenced.
 */
export type Status =
  | "unreviewed"
  | "correct"
  | "false_positive"
  | "broken_url"
  | "wrong_source"               // <-- NEW
  // legacy/system (still renderable; not used as primary queue filters)
  | "verified"
  | "corrected"
  | "unreachable"
  | "needs_followup"
  | "rejected"
  | "duplicate"
  | "out_of_scope";

export interface ProgrammeRecord {
  // Original columns
  scrape_date: string;
  main_org_id: string;
  main_org_name: string;
  main_org_country: string;
  study_department: string;
  study_name: string;
  study_id: string;
  types_: string;
  degree_type: string;
  study_mode: string;
  intensity: string;
  source_url: string;
  extracted_url: string;
  auditor: string;
  date_processed: string;
  status: Status;
  id_if_already_in_db: string;
  comments: string;

  // Boolean flags
  title_ok: boolean | null;
  degree_ok: boolean | null;
  study_mode_ok: boolean | null;
  intensity_ok: boolean | null;

  // Computed/editable fields
  final_title: string | null;
  final_level: Level | null;
  final_degree_code: string | null;
  final_study_mode: StudyMode | null;
  final_intensity: Intensity | null;
  final_url?: string | null; // optional (may be omitted per latest UX)
  http_status: string | null;
  unreachable_reason_code: string | null;

  // Assist fields
  assist_title_similarity: number;
  assist_degree_suggestion: string | null;
  assist_mode_suggestion: string | null;
  assist_intensity_suggestion: string | null;

  // Preview / hints (optional)
  page_title: string | null;
  h1_text: string | null;
  degree_hints: string[] | null;
  level_hints: string[] | null;
  mode_hints: string[] | null;
  intensity_hints: string[] | null;
  content_snippet: string | null;

  // Identifiers
  record_uid: string;
  batch_id: string;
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

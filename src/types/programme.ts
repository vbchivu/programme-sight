export type Level = "bachelor" | "master" | "other";
export type StudyMode = "on_campus" | "online" | "hybrid";
export type Intensity = "full_time" | "part_time" | "mixed" | "unknown";

/**
 * Legacy Status type used throughout the UI.
 * We will continue to populate it as a mirror of system_status
 * for backward compatibility with existing components.
 */
export type Status =
  | "unreviewed"
  | "verified"
  | "corrected"
  | "unreachable"
  | "needs_followup"
  | "rejected"
  | "duplicate"
  | "out_of_scope";

/** New: explicit user-assigned status */
export type UserStatus = "broken_study_url" | "false_positive" | "correct";

/** New: explicit system-derived status (reporting) */
export type SystemStatus = "unreviewed" | "verified" | "corrected" | "duplicate";

export interface ProgrammeRecord {
  // Original columns (raw)
  scrape_date: string;
  main_org_id: string;
  main_org_name: string;
  main_org_country: string;
  study_department: string;
  study_name: string;
  study_id: string;
  types_: string;
  degree_type: string;
  study_mode: string; // raw string; finals must use StudyMode
  intensity: string;  // raw string; finals must use Intensity
  source_url: string;
  extracted_url: string;

  // Reviewer / process fields
  auditor: string;
  date_processed: string;

  /**
   * Legacy UI status (kept for compatibility).
   * Will mirror system_status in this implementation.
   */
  status: Status;

  id_if_already_in_db: string;
  comments: string;

  // Boolean flags (UI hints)
  title_ok: boolean;
  degree_ok: boolean;
  study_mode_ok: boolean;
  intensity_ok: boolean;

  // Final (validated/normalized) fields
  final_title: string;
  final_level: Level;
  final_degree_code: string;
  final_study_mode: StudyMode;
  final_intensity: Intensity;
  final_url: string;

  http_status: string;
  unreachable_reason_code: string;

  // Assist fields
  assist_title_similarity: number;
  assist_degree_suggestion: string;
  assist_mode_suggestion: string;
  assist_intensity_suggestion: string;

  // New: User vs. System statuses (first-class, auditable)
  user_status: UserStatus | null;
  user_status_set_by?: string;
  user_status_set_at?: string;
  user_notes?: string;

  system_status: SystemStatus;
  system_status_reason?: string;
  system_status_derived_at?: string;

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

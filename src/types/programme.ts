export type Level = "bachelor" | "master" | "other";
export type StudyMode = "on_campus" | "online" | "hybrid";
export type Intensity = "full_time" | "part_time" | "mixed" | "unknown";

/**
 * User-visible review status only (queue filtering & record-level lifecycle).
 * Keep this list small and focused.
 */
export type Status =
  | "unreviewed"
  | "correct"
  | "false_positive"
  | "broken_url"
  | "wrong_source";

export interface ProgrammeRecord {
  // Original columns (raw)
  scrape_date: string;
  main_org_id: string;
  main_org_name: string;
  main_org_country: string;
  study_department: string;
  study_name: string;         // Raw title
  study_id: string;
  types_: string;             // Raw level (e.g. "bachelor")
  degree_type: string;        // Raw degree abbreviation (e.g. "BSC")
  study_mode: string;         // Raw mode (e.g. "on_campus")
  intensity: string;          // Raw intensity (e.g. "full_time")
  source_url: string;
  extracted_url: string;
  auditor: string;
  date_processed: string;

  /** Review status: unreviewed | correct | false_positive | broken_url | wrong_source */
  status: Status;

  id_if_already_in_db: string;
  comments: string;

  // Per-field decisions (nullable before review)
  title_ok: boolean | null;
  degree_ok: boolean | null;
  study_mode_ok: boolean | null;
  intensity_ok: boolean | null;

  // Optional user corrections (null means "no correction provided")
  final_title: string | null;
  final_level: Level | null;
  final_degree_code: string | null;
  final_study_mode: StudyMode | null;
  final_intensity: Intensity | null;

  // Page/HTTP info
  http_status: string;
  unreachable_reason_code: string;

  // Assist fields
  assist_title_similarity: number;
  assist_degree_suggestion: string;
  assist_mode_suggestion: string;
  assist_intensity_suggestion: string;

  // Optional preview helpers (can be null if not scraped)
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

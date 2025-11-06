export type Level = "bachelor" | "master" | "other";
export type StudyMode = "on_campus" | "online" | "hybrid";
export type Intensity = "full_time" | "part_time" | "mixed" | "unknown";
export type Status = 
  | "unreviewed" 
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
  title_ok: boolean;
  degree_ok: boolean;
  study_mode_ok: boolean;
  intensity_ok: boolean;
  
  // Computed/editable fields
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

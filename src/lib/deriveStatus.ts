import {
  ProgrammeRecord,
  SystemChangeState,
  SystemReviewState,
  Status,
} from "@/types/programme";
import { equalsInsensitive, normalizeIntensity, normalizeStudyMode } from "./normalizers";

export type Derivation = {
  review: SystemReviewState;
  change: SystemChangeState;
  legacyStatus: Status;
  corrections: Array<"final_title" | "final_degree_code" | "final_study_mode" | "final_intensity" | "final_url">;
  reason:
    | "finals_equal_raw"
    | "finals_differ"
    | "not_reviewed";
};

export function deriveSystemStatus(rec: ProgrammeRecord): Derivation {
  // Determine if it has been "reviewed" (explicit save pass)
  const reviewed: SystemReviewState =
    (rec.reviewed_at || rec.last_reviewed_at || rec.date_processed) ? "reviewed" : "unreviewed";

  // Normalize raw for comparisons
  const rawMode = normalizeStudyMode(rec.study_mode);
  const rawIntensity = normalizeIntensity(rec.intensity);

  const corrections: Derivation["corrections"] = [];

  if (!equalsInsensitive(rec.final_title, rec.study_name)) corrections.push("final_title");
  if (!equalsInsensitive(rec.final_degree_code, rec.degree_type)) corrections.push("final_degree_code");
  if (rec.final_study_mode !== rawMode) corrections.push("final_study_mode");
  if (rec.final_intensity !== rawIntensity) corrections.push("final_intensity");
  if (!equalsInsensitive(rec.final_url, rec.extracted_url)) corrections.push("final_url");

  const change: SystemChangeState = corrections.length > 0 ? "corrected" : "unchanged";

  const legacyStatus: Status =
    change === "corrected" ? "corrected" : reviewed === "reviewed" ? "verified" : "unreviewed";

  const reason: Derivation["reason"] =
    reviewed === "unreviewed" ? "not_reviewed" : corrections.length > 0 ? "finals_differ" : "finals_equal_raw";

  return { review: reviewed, change, legacyStatus, corrections, reason };
}

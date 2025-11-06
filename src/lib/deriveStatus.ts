import { ProgrammeRecord, SystemStatus } from "@/types/programme";
import { normalizeStudyMode, normalizeIntensity } from "./normalizers";

export type DeriveStatusResult = {
    status: SystemStatus;
    reason: "duplicate_link" | "finals_differ" | "finals_equal_raw" | "no_user_status";
    corrections: string[];
};

/**
 * Derives system_status with precedence:
 * duplicate > corrected > verified > unreviewed
 * Compares finals against normalized raw (plus final_url vs extracted_url).
 */
export function deriveSystemStatus(rec: ProgrammeRecord): DeriveStatusResult {
    // 1) Duplicate always wins
    if ((rec.id_if_already_in_db || "").trim().length > 0) {
        return { status: "duplicate", reason: "duplicate_link", corrections: [] };
    }

    // 2) Compare finals vs normalized raw
    const rawTitle = (rec.study_name || "").trim();
    const rawDegree = (rec.degree_type || "").trim().toUpperCase();
    const rawMode = normalizeStudyMode(rec.study_mode || "");
    const rawIntensity = normalizeIntensity(rec.intensity || "");

    const corrections: string[] = [];
    if ((rec.final_title || "").trim() !== rawTitle) corrections.push("final_title");
    if ((rec.final_degree_code || "").trim().toUpperCase() !== rawDegree) corrections.push("final_degree_code");
    if ((rec.final_study_mode || "") !== rawMode) corrections.push("final_study_mode");
    if ((rec.final_intensity || "") !== rawIntensity) corrections.push("final_intensity");
    if ((rec.final_url || "") && rec.final_url !== (rec.extracted_url || "")) corrections.push("final_url");

    if (corrections.length > 0) {
        return { status: "corrected", reason: "finals_differ", corrections };
    }

    // 3) Verified when a user_status is present and finals == normalized raw
    if (rec.user_status) {
        return { status: "verified", reason: "finals_equal_raw", corrections: [] };
    }

    // 4) Else unreviewed
    return { status: "unreviewed", reason: "no_user_status", corrections: [] };
}

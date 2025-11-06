import type { StudyMode, Intensity, Level, Status } from "@/types/programme";

export const normalizeStudyMode = (raw: string): StudyMode => {
    const s = (raw || "").toLowerCase();
    if (s.includes("online") || s.includes("distance") || s.includes("remote")) return "online";
    if (s.includes("hybrid") || s.includes("blended") || s.includes("mixed")) return "hybrid";
    if (s.includes("face-to-face") || s.includes("face to face") || s.includes("campus") || s.includes("in-person")) return "on_campus";
    return "on_campus";
};

export const normalizeIntensity = (raw: string): Intensity => {
    const s = (raw || "").toLowerCase();
    if (s.includes("full")) return "full_time";
    if (s.includes("part")) return "part_time";
    if (s.includes("mixed")) return "mixed";
    return "unknown";
};

export const normalizeLevel = (raw: string): Level => {
    const s = (raw || "").toLowerCase().trim();
    if (s.includes("bachelor") || ["bsc", "ba", "beng", "btech"].includes(s)) return "bachelor";
    if (s.includes("master") || ["msc", "ma", "meng", "mres"].includes(s)) return "master";
    return "other";
};

export const coerceBool = (v: unknown) => {
    if (typeof v === "boolean") return v;
    const s = String(v ?? "").trim().toLowerCase();
    return s === "true" || s === "1" || s === "yes";
};

export const coerceStatus = (v: unknown): Status => {
    const s = String(v ?? "").trim() as Status;
    const allowed: Status[] = [
        "unreviewed", "verified", "corrected", "unreachable",
        "needs_followup", "rejected", "duplicate", "out_of_scope"
    ];
    return allowed.includes(s) ? s : "unreviewed";
};

export const labelize = (s: string) =>
    (s || "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

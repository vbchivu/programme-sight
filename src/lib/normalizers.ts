import { Intensity, Level, StudyMode } from "@/types/programme";

/** Case/whitespace-insensitive equality (null-safe). */
export function equalsInsensitive(a: string | null | undefined, b: string | null | undefined): boolean {
  if (a == null || b == null) return false;
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

/** Normalize raw study mode strings to enum. */
export function normalizeStudyMode(raw: string | null | undefined): StudyMode {
  const s = String(raw ?? "").trim().toLowerCase();
  if (!s) return "on_campus";
  if (["on_campus", "on campus", "campus", "face-to-face", "face to face", "f2f"].includes(s)) return "on_campus";
  if (["online", "distance", "distance learning", "remote", "e-learning", "elearning"].includes(s)) return "online";
  if (["hybrid", "blended", "mixed_mode", "mixed mode"].includes(s)) return "hybrid";
  return "on_campus";
}

/** Normalize raw intensity strings to enum. */
export function normalizeIntensity(raw: string | null | undefined): Intensity {
  const s = String(raw ?? "").trim().toLowerCase();
  if (!s) return "unknown";
  if (["full_time", "full-time", "full time", "ft"].includes(s)) return "full_time";
  if (["part_time", "part-time", "part time", "pt"].includes(s)) return "part_time";
  if (["mixed", "both", "varied", "hybrid"].includes(s)) return "mixed";
  if (["unknown", "tbd", "n/a", "na"].includes(s)) return "unknown";
  return "unknown";
}

/** Normalize raw level/type to enum. */
export function normalizeLevel(raw: string | null | undefined): Level {
  const s = String(raw ?? "").trim().toLowerCase();
  if (!s) return "other";
  if (["bachelor", "undergraduate", "ug"].includes(s)) return "bachelor";
  if (["master", "masters", "postgraduate", "pg"].includes(s)) return "master";
  return "other";
}

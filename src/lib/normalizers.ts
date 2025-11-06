import { Intensity, Level, StudyMode } from "@/types/programme";

export function normalizeLevel(v?: string | null): Level {
  const s = (v || "").toLowerCase().trim();
  if (["bsc", "ba", "beng", "bachelor", "undergraduate"].includes(s)) return "bachelor";
  if (["msc", "ma", "mres", "master", "postgraduate"].includes(s)) return "master";
  return "other";
}

export function normalizeStudyMode(v?: string | null): StudyMode {
  const s = (v || "").toLowerCase().trim();
  if (["on campus", "on_campus", "campus", "face-to-face", "face_to_face"].includes(s)) return "on_campus";
  if (["online", "distance", "remote"].includes(s)) return "online";
  if (["hybrid", "blended", "mixed mode"].includes(s)) return "hybrid";
  return "on_campus";
}

export function normalizeIntensity(v?: string | null): Intensity {
  const s = (v || "").toLowerCase().trim();
  if (["full time", "full_time", "ft"].includes(s)) return "full_time";
  if (["part time", "part_time", "pt"].includes(s)) return "part_time";
  if (["mixed", "variable"].includes(s)) return "mixed";
  return "unknown";
}

export function equalsInsensitive(a?: string | null, b?: string | null) {
  return (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
}

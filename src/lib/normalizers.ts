import { Intensity, Level, StudyMode } from "@/types/programme";

export function normalizeLevel(input?: string): Level {
  const s = (input ?? "").toLowerCase();
  if (s.includes("master")) return "master";
  if (s.includes("bachelor")) return "bachelor";
  return "other";
}

export function normalizeStudyMode(input?: string): StudyMode {
  const s = (input ?? "").toLowerCase().replace(/\s+/g, "_");
  if (s.includes("online")) return "online";
  if (s.includes("hybrid") || s.includes("blended")) return "hybrid";
  return "on_campus";
}

export function normalizeIntensity(input?: string): Intensity {
  const s = (input ?? "").toLowerCase().replace(/\s+/g, "_");
  if (s.includes("part")) return "part_time";
  if (s.includes("full")) return "full_time";
  if (s.includes("mix") || s.includes("both")) return "mixed";
  return "unknown";
}

export function equalsInsensitive(a?: string | null, b?: string | null): boolean {
  return String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
}

import { ProgrammeRecord } from "@/types/programme";

export type Suggestion = {
    id: string;
    title: string;
    degree: string;
    level: string;
    url: string;
    similarity: number;
};

export function getMockSimilarProgrammes(r: ProgrammeRecord): Suggestion[] {
    // Simple deterministic mock suggestions for now
    const base = r.extracted_url || r.source_url || "";
    const make = (i: number): Suggestion => ({
        id: `PRG-${String(r.main_org_id).padStart(3, "0")}-${i}`,
        title: r.study_name,
        degree: r.degree_type,
        level: r.types_,
        url: base.replace(/\/$/, "") + (i === 1 ? "" : `?ref=${i}`),
        similarity: Math.max(50, 100 - i * 10),
    });

    return [1, 2, 3].map(make);
}

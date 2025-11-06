import { ProgrammeRecord, Level } from "@/types/programme";
import { normalizeLevel } from "@/lib/normalizers";

function slugify(s: string) {
    return String(s || "")
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function getHost(url?: string): string | null {
    if (!url) return null;
    try {
        const u = new URL(url);
        return u.hostname.replace(/^www\./, "");
    } catch {
        return null;
    }
}

function tinyHash(s: string): string {
    let h = 0;
    for (let i = 0; i < s.length; i++) {
        h = (h << 5) - h + s.charCodeAt(i);
        h |= 0;
    }
    return Math.abs(h).toString(36);
}

export interface SuggestedProgramme {
    id: string;
    url: string;
    title: string;
    degree: string;
    level: Level;
    similarity: number;
}

export function getMockSimilarProgrammes(record: ProgrammeRecord): SuggestedProgramme[] {
    const host = getHost(record.extracted_url) || getHost(record.source_url) || "example.edu";
    const level = normalizeLevel(record.types_);
    const levelPath = level === "master" ? "postgraduate-courses" : "undergraduate-courses";
    const baseTitle = record.study_name || "programme";
    const baseSlug = slugify(baseTitle);
    const deg = record.degree_type || (level === "master" ? "MSC" : "BSC");

    const urls = [
        `https://${host}/study/${levelPath}/${baseSlug}/`,
        `https://${host}/study/${levelPath}/${baseSlug}-${deg.toLowerCase()}/`,
        `https://${host}/study/${levelPath}/${baseSlug}-honours/`,
    ];
    const scores = [93, 88, 81];

    return urls.map((url, idx) => {
        const id = `PRG-${tinyHash(`${url}|${deg}|${level}`)}`;
        const title =
            idx === 2 ? `${baseTitle} (Honours)` : idx === 1 ? `${baseTitle} (${deg})` : baseTitle;
        return { id, url, title, degree: deg, level, similarity: scores[idx] };
    });
}

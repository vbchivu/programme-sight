import { describe, it, expect } from "vitest";
import { deriveSystemStatus } from "@/lib/deriveStatus";
import { ProgrammeRecord } from "@/types/programme";

function makeRecord(overrides: Partial<ProgrammeRecord> = {}): ProgrammeRecord {
    const base: ProgrammeRecord = {
        scrape_date: "2025-01-01",
        main_org_id: "1",
        main_org_name: "Org",
        main_org_country: "Country",
        study_department: "",
        study_name: "Title",
        study_id: "SID",
        types_: "bachelor",
        degree_type: "BSC",
        study_mode: "face-to-face",
        intensity: "full-time",
        source_url: "https://example.com",
        extracted_url: "https://example.com/page",
        auditor: "",
        date_processed: "",
        status: "unreviewed",
        id_if_already_in_db: "",
        comments: "",
        title_ok: true,
        degree_ok: true,
        study_mode_ok: true,
        intensity_ok: true,
        final_title: "Title",
        final_level: "bachelor",
        final_degree_code: "BSC",
        final_study_mode: "on_campus",
        final_intensity: "full_time",
        final_url: "https://example.com/page",
        http_status: "200",
        unreachable_reason_code: "",
        assist_title_similarity: 100,
        assist_degree_suggestion: "",
        assist_mode_suggestion: "",
        assist_intensity_suggestion: "",
        user_status: null,
        user_status_set_by: "",
        user_status_set_at: "",
        user_notes: "",
        system_status: "unreviewed",
        system_status_reason: "",
        system_status_derived_at: "",
        record_uid: "REC-1",
        batch_id: "B-1",
    };
    return { ...base, ...overrides };
}

describe("deriveSystemStatus", () => {
    it("duplicate has highest precedence", () => {
        const rec = makeRecord({
            id_if_already_in_db: "ABC123",
            final_title: "Changed title", // would imply corrected, but duplicate wins
        });
        const res = deriveSystemStatus(rec);
        expect(res.status).toBe("duplicate");
        expect(res.reason).toBe("duplicate_link");
    });

    it("corrected when finals differ from normalized raw", () => {
        const rec = makeRecord({
            final_study_mode: "online", // differs from normalized on_campus
        });
        const res = deriveSystemStatus(rec);
        expect(res.status).toBe("corrected");
        expect(res.reason).toBe("finals_differ");
        expect(res.corrections).toContain("final_study_mode");
    });

    it("verified when user_status present and finals equal normalized raw", () => {
        const rec = makeRecord({ user_status: "correct" });
        const res = deriveSystemStatus(rec);
        expect(res.status).toBe("verified");
        expect(res.reason).toBe("finals_equal_raw");
    });

    it("unreviewed when no user_status and finals equal normalized raw", () => {
        const rec = makeRecord();
        const res = deriveSystemStatus(rec);
        expect(res.status).toBe("unreviewed");
        expect(res.reason).toBe("no_user_status");
    });
});

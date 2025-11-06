import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ProgrammeRecord, ChangeLogEntry, Batch, Status, UserStatus } from "@/types/programme";
import { sampleRecords } from "@/lib/sampleData";
import { deriveSystemStatus } from "@/lib/deriveStatus";
import { normalizeIntensity, normalizeLevel, normalizeStudyMode } from "@/lib/normalizers";

interface DataContextType {
  records: ProgrammeRecord[];
  changeLog: ChangeLogEntry[];
  batches: Batch[];
  currentUser: string;
  updateRecord: (recordUid: string, updates: Partial<ProgrammeRecord>) => void;
  addChangeLogEntry: (entry: Omit<ChangeLogEntry, "timestamp" | "user">) => void;
  importRecords: (newRecords: ProgrammeRecord[], batchName: string) => void;
  exportRecords: (filteredRecords?: ProgrammeRecord[]) => void;
  bulkUpdateRecords: (recordUids: string[], updates: Partial<ProgrammeRecord>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY = "programme_validation_data";
const CHANGELOG_KEY = "programme_validation_changelog";
const BATCHES_KEY = "programme_validation_batches";

function migrateRecord(r: any): ProgrammeRecord {
  const normalizedStudyMode = normalizeStudyMode(r.study_mode || "");
  const normalizedIntensity = normalizeIntensity(r.intensity || "");
  const final: ProgrammeRecord = {
    // raw
    scrape_date: r.scrape_date || "",
    main_org_id: String(r.main_org_id ?? ""),
    main_org_name: r.main_org_name || "",
    main_org_country: r.main_org_country || "",
    study_department: r.study_department || "",
    study_name: r.study_name || "",
    study_id: String(r.study_id ?? ""),
    types_: r.types_ || "",
    degree_type: r.degree_type || "",
    study_mode: r.study_mode || "",
    intensity: r.intensity || "",
    source_url: r.source_url || "",
    extracted_url: r.extracted_url || "",

    // process
    auditor: r.auditor || "",
    date_processed: r.date_processed || "",

    // legacy UI status: will be mirrored to system_status
    status: (r.status as Status) || "unreviewed",

    id_if_already_in_db: r.id_if_already_in_db || "",
    comments: r.comments || "",

    title_ok: Boolean(r.title_ok),
    degree_ok: Boolean(r.degree_ok),
    study_mode_ok: Boolean(r.study_mode_ok),
    intensity_ok: Boolean(r.intensity_ok),

    final_title: r.final_title ?? r.study_name ?? "",
    final_level: r.final_level || normalizeLevel(r.types_ || ""),
    final_degree_code: r.final_degree_code ?? r.degree_type ?? "",
    final_study_mode: r.final_study_mode || normalizedStudyMode,
    final_intensity: r.final_intensity || normalizedIntensity,
    final_url: r.final_url || r.extracted_url || "",

    http_status: r.http_status || "",
    unreachable_reason_code: r.unreachable_reason_code || "",

    assist_title_similarity: Number(r.assist_title_similarity) || 0,
    assist_degree_suggestion: r.assist_degree_suggestion || "",
    assist_mode_suggestion: r.assist_mode_suggestion || "",
    assist_intensity_suggestion: r.assist_intensity_suggestion || "",

    user_status: (r.user_status as UserStatus) ?? null,
    user_status_set_by: r.user_status_set_by || "",
    user_status_set_at: r.user_status_set_at || "",
    user_notes: r.user_notes || "",

    system_status: r.system_status || "unreviewed",
    system_status_reason: r.system_status_reason || "",
    system_status_derived_at: r.system_status_derived_at || "",

    record_uid: r.record_uid || `REC-${Date.now()}`,
    batch_id: r.batch_id || "",
  };

  // derive & mirror
  const derived = deriveSystemStatus(final);
  final.system_status = derived.status;
  final.system_status_reason = derived.reason;
  final.system_status_derived_at = new Date().toISOString();
  final.status = derived.status; // mirror for legacy UI

  return final;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<ProgrammeRecord[]>([]);
  const [changeLog, setChangeLog] = useState<ChangeLogEntry[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [currentUser] = useState("demo_user");

  // Load data from localStorage on mount
  useEffect(() => {
    const storedRecords = localStorage.getItem(STORAGE_KEY);
    const storedChangeLog = localStorage.getItem(CHANGELOG_KEY);
    const storedBatches = localStorage.getItem(BATCHES_KEY);

    if (storedRecords) {
      const parsed = JSON.parse(storedRecords);
      setRecords(parsed.map((r: any) => migrateRecord(r)));
    } else {
      // Initialize with sample data
      const migrated = sampleRecords.map((r) => migrateRecord(r));
      setRecords(migrated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    }

    if (storedChangeLog) {
      setChangeLog(JSON.parse(storedChangeLog));
    }

    if (storedBatches) {
      setBatches(JSON.parse(storedBatches));
    } else {
      const demoBatch: Batch = {
        batch_id: "BATCH-DEMO-001",
        name: "Demo Batch",
        created_at: new Date().toISOString(),
        record_count: sampleRecords.length,
      };
      setBatches([demoBatch]);
      localStorage.setItem(BATCHES_KEY, JSON.stringify([demoBatch]));
    }
  }, []);

  // Save records to localStorage whenever they change
  useEffect(() => {
    if (records.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }
  }, [records]);

  // Save changelog to localStorage whenever it changes
  useEffect(() => {
    if (changeLog.length > 0) {
      localStorage.setItem(CHANGELOG_KEY, JSON.stringify(changeLog));
    }
  }, [changeLog]);

  // Save batches to localStorage whenever they change
  useEffect(() => {
    if (batches.length > 0) {
      localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
    }
  }, [batches]);

  const updateRecord = (recordUid: string, updates: Partial<ProgrammeRecord>) => {
    setRecords((prev) =>
      prev.map((record) => {
        if (record.record_uid !== recordUid) return record;

        const updated: ProgrammeRecord = { ...record, ...updates };

        // derive system status (single source of truth)
        const derived = deriveSystemStatus(updated);
        updated.system_status = derived.status;
        updated.system_status_reason = derived.reason;
        updated.system_status_derived_at = new Date().toISOString();

        // mirror to legacy UI field
        updated.status = derived.status as Status;

        return updated;
      })
    );
  };

  const addChangeLogEntry = (entry: Omit<ChangeLogEntry, "timestamp" | "user">) => {
    const newEntry: ChangeLogEntry = {
      ...entry,
      user: currentUser,
      timestamp: new Date().toISOString(),
    };
    setChangeLog((prev) => [newEntry, ...prev]);
  };

  const importRecords = (newRecords: ProgrammeRecord[], batchName: string) => {
    const batchId = `BATCH-${Date.now()}`;
    const recordsWithBatch = newRecords.map((record) => {
      const r = {
        ...record,
        batch_id: batchId,
        record_uid: record.record_uid || `REC-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      };
      // Derive on import
      const migrated = migrateRecord(r);
      return migrated;
    });

    setRecords((prev) => [...prev, ...recordsWithBatch]);

    const newBatch: Batch = {
      batch_id: batchId,
      name: batchName,
      created_at: new Date().toISOString(),
      record_count: recordsWithBatch.length,
    };
    setBatches((prev) => [...prev, newBatch]);
  };

  const exportRecords = (filteredRecords?: ProgrammeRecord[]) => {
    const recordsToExport = filteredRecords || records;
    const dataStr = JSON.stringify(recordsToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `programme_validation_export_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const bulkUpdateRecords = (recordUids: string[], updates: Partial<ProgrammeRecord>) => {
    setRecords((prev) =>
      prev.map((record) => {
        if (!recordUids.includes(record.record_uid)) return record;
        const updated = { ...record, ...updates };
        const derived = deriveSystemStatus(updated);
        updated.system_status = derived.status;
        updated.system_status_reason = derived.reason;
        updated.system_status_derived_at = new Date().toISOString();
        updated.status = derived.status as Status;
        return updated;
      })
    );
  };

  return (
    <DataContext.Provider
      value={{
        records,
        changeLog,
        batches,
        currentUser,
        updateRecord,
        addChangeLogEntry,
        importRecords,
        exportRecords,
        bulkUpdateRecords,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}

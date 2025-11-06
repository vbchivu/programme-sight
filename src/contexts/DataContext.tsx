// src/contexts/DataContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ProgrammeRecord, ChangeLogEntry, Batch } from "@/types/programme";
import { sampleRecords } from "@/lib/sampleData";

interface DataContextType {
  records: ProgrammeRecord[];
  changeLog: ChangeLogEntry[];
  batches: Batch[];
  currentUser: string;
  updateRecord: (recordUid: string, updates: Partial<ProgrammeRecord>) => void;
  addChangeLogEntry: (entry: Omit<ChangeLogEntry, "timestamp" | "user">) => void;
  importRecords: (newRecords: ProgrammeRecord[], batchName: string) => void;
  exportRecords: (filteredRecords?: ProgrammeRecord[]) => void;        // JSON export
  exportRecordsCsv: (filteredRecords?: ProgrammeRecord[]) => void;     // CSV export
  bulkUpdateRecords: (recordUids: string[], updates: Partial<ProgrammeRecord>) => void;
}

// ⬅️ Export `DataContext` so modules can `import { DataContext } from "@/contexts/DataContext"`
export const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY = "programme_validation_data";
const CHANGELOG_KEY = "programme_validation_changelog";
const BATCHES_KEY = "programme_validation_batches";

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
      setRecords(JSON.parse(storedRecords));
    } else {
      // Initialize with sample data
      setRecords(sampleRecords);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleRecords));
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

  // Persist records
  useEffect(() => {
    if (records.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }
  }, [records]);

  // Persist changelog
  useEffect(() => {
    if (changeLog.length > 0) {
      localStorage.setItem(CHANGELOG_KEY, JSON.stringify(changeLog));
    }
  }, [changeLog]);

  // Persist batches
  useEffect(() => {
    if (batches.length > 0) {
      localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
    }
  }, [batches]);

  const updateRecord = (recordUid: string, updates: Partial<ProgrammeRecord>) => {
    setRecords((prev) =>
      prev.map((record) => {
        if (record.record_uid === recordUid) {
          const updatedRecord = { ...record, ...updates };

          // (Legacy auto-status logic retained for compatibility; main UI no longer shows system badges.)
          if (
            updates.title_ok !== undefined ||
            updates.degree_ok !== undefined ||
            updates.study_mode_ok !== undefined ||
            updates.intensity_ok !== undefined
          ) {
            const allOk =
              updatedRecord.title_ok === true &&
              updatedRecord.degree_ok === true &&
              updatedRecord.study_mode_ok === true &&
              updatedRecord.intensity_ok === true;

            const hasEdits =
              (updatedRecord.final_title ?? null) !== (updatedRecord.study_name ?? null) ||
              (updatedRecord.final_degree_code ?? null) !== (updatedRecord.degree_type ?? null) ||
              (updatedRecord.final_study_mode ?? null) !== (updatedRecord.study_mode ?? null) ||
              (updatedRecord.final_intensity ?? null) !== (updatedRecord.intensity ?? null);

            if (allOk && !hasEdits && updatedRecord.status === "unreviewed") {
              updatedRecord.status = "correct" as any; // align with simplified list view taxonomy
            } else if (hasEdits && updatedRecord.status === "unreviewed") {
              updatedRecord.status = "correct" as any;
            }
          }

          return updatedRecord;
        }
        return record;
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
    const recordsWithBatch = newRecords.map((record) => ({
      ...record,
      batch_id: batchId,
      record_uid: record.record_uid || `REC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }));

    setRecords((prev) => [...prev, ...recordsWithBatch]);

    const newBatch: Batch = {
      batch_id: batchId,
      name: batchName,
      created_at: new Date().toISOString(),
      record_count: recordsWithBatch.length,
    };
    setBatches((prev) => [...prev, newBatch]);
  };

  // JSON export (existing)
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

  // CSV export (new)
  const exportRecordsCsv = (filteredRecords?: ProgrammeRecord[]) => {
    const rows = (filteredRecords || records) as Array<Record<string, any>>;
    if (rows.length === 0) return;

    const coreCols = [
      "scrape_date",
      "main_org_id",
      "main_org_name",
      "main_org_country",
      "study_department",
      "study_name",
      "study_id",
      "types_",
      "degree_type",
      "study_mode",
      "intensity",
      "source_url",
      "extracted_url",
      "auditor",
      "date_processed",
      "status",
      "id_if_already_in_db",
      "comments",
      "title_ok",
      "degree_ok",
      "study_mode_ok",
      "intensity_ok",
      "final_title",
      "final_level",
      "final_degree_code",
      "final_study_mode",
      "final_intensity",
      "http_status",
      "unreachable_reason_code",
      "assist_title_similarity",
      "assist_degree_suggestion",
      "assist_mode_suggestion",
      "assist_intensity_suggestion",
      "record_uid",
      "batch_id",
    ];

    const allKeys = new Set<string>();
    rows.forEach((r) => Object.keys(r).forEach((k) => allKeys.add(k)));
    const extras = Array.from(allKeys).filter((k) => !coreCols.includes(k)).sort();

    const headers = [...coreCols, ...extras];

    const escapeCell = (val: any): string => {
      if (val === null || val === undefined) return "";
      if (typeof val === "object") {
        try {
          val = JSON.stringify(val);
        } catch {
          val = String(val);
        }
      }
      let s = String(val);
      s = s.replace(/\r?\n/g, " ");
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        s = '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    };

    const lines = [
      headers.join(","),
      ...rows.map((r) => headers.map((h) => escapeCell((r as any)[h])).join(",")),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `programme_validation_export_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const bulkUpdateRecords = (recordUids: string[], updates: Partial<ProgrammeRecord>) => {
    setRecords((prev) =>
      prev.map((record) =>
        recordUids.includes(record.record_uid) ? { ...record, ...updates } : record
      )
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
        exportRecords,     // JSON
        exportRecordsCsv,  // CSV
        bulkUpdateRecords,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// Convenience hook — unchanged
export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}

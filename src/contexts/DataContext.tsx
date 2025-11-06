import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ProgrammeRecord, ChangeLogEntry, Batch, Status } from "@/types/programme";
import { sampleRecords } from "@/lib/sampleData";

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

export function DataProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<ProgrammeRecord[]>([]);
  const [changeLog, setChangeLog] = useState<ChangeLogEntry[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [currentUser] = useState("demo_user");

  // Load from localStorage on mount
  useEffect(() => {
    const storedRecords = localStorage.getItem(STORAGE_KEY);
    const storedChangeLog = localStorage.getItem(CHANGELOG_KEY);
    const storedBatches = localStorage.getItem(BATCHES_KEY);

    if (storedRecords) {
      setRecords(JSON.parse(storedRecords));
    } else {
      setRecords(sampleRecords);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleRecords));
    }

    if (storedChangeLog) setChangeLog(JSON.parse(storedChangeLog));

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

  // Persist on changes
  useEffect(() => {
    if (records.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    if (changeLog.length > 0) localStorage.setItem(CHANGELOG_KEY, JSON.stringify(changeLog));
  }, [changeLog]);

  useEffect(() => {
    if (batches.length > 0) localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
  }, [batches]);

  /**
   * Minimal, non-deriving update. We no longer auto-set “verified/corrected”.
   * The final queue status is whatever is passed in updates.status (or unchanged).
   */
  const updateRecord = (recordUid: string, updates: Partial<ProgrammeRecord>) => {
    setRecords((prev) =>
      prev.map((record) => (record.record_uid === recordUid ? { ...record, ...updates } : record))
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
      record_uid: record.record_uid || `REC-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      status: (record.status as Status) ?? "unreviewed",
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

  const exportRecords = (filteredRecords?: ProgrammeRecord[]) => {
    const recordsToExport = filteredRecords || records;
    const dataStr = JSON.stringify(recordsToExport, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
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
      prev.map((record) => (recordUids.includes(record.record_uid) ? { ...record, ...updates } : record))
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
  if (!context) throw new Error("useData must be used within a DataProvider");
  return context;
}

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
        if (record.record_uid === recordUid) {
          const updatedRecord = { ...record, ...updates };
          
          // Auto-set status based on validation
          if (updates.title_ok !== undefined || updates.degree_ok !== undefined || 
              updates.study_mode_ok !== undefined || updates.intensity_ok !== undefined) {
            const allOk = updatedRecord.title_ok && updatedRecord.degree_ok && 
                         updatedRecord.study_mode_ok && updatedRecord.intensity_ok;
            
            const hasEdits = updatedRecord.final_title !== updatedRecord.study_name ||
                           updatedRecord.final_degree_code !== updatedRecord.degree_type ||
                           updatedRecord.final_study_mode !== updatedRecord.study_mode ||
                           updatedRecord.final_intensity !== updatedRecord.intensity;
            
            if (allOk && !hasEdits) {
              updatedRecord.status = "verified";
            } else if (hasEdits) {
              updatedRecord.status = "corrected";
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

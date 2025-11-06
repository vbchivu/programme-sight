import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useData } from "@/hooks/useData";
import { Intensity, Level, ProgrammeRecord, Status, StudyMode } from "@/types/programme";
import HeaderBar from "@/components/HeaderBar";
import KeyboardShortcutsPanel from "@/components/KeyboardShortcutsPanel";
import TypeApprovalCard from "@/components/TypeApprovalCard";
import TypeDegreeCard from "@/components/TypeDegreeCard";
import FieldValidationCard from "@/components/FieldValidationCard";
import ReviewNotesCard from "@/components/ReviewNotesCard";
import DerivationPreviewCard from "@/components/DerivationPreviewCard";
import WebPageFrame from "@/components/WebPageFrame";
import SourcePageFrame from "@/components/SourcePageFrame";
import { normalizeIntensity, normalizeLevel, normalizeStudyMode, equalsInsensitive } from "@/lib/normalizers";
import { getMockSimilarProgrammes } from "@/lib/suggestions";
import { toast } from "sonner";

type RowState = "raw" | "accepted" | "corrected" | "rejected";

export default function RecordReview() {
  const { recordUid } = useParams<{ recordUid: string }>();
  const navigate = useNavigate();
  const { records, updateRecord, addChangeLogEntry, currentUser } = useData();

  const [record, setRecord] = useState<ProgrammeRecord | null>(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const previousRecordRef = useRef<ProgrammeRecord | null>(null);

  // Load record (hook always runs)
  useEffect(() => {
    const found = records.find((r) => r.record_uid === recordUid);
    if (!found) {
      navigate("/");
      return;
    }
    setRecord(found);
    setUnsavedChanges(false);
  }, [recordUid, records, navigate]);

  // Index helpers (not hooks)
  const currentIndex = records.findIndex((r) => r.record_uid === recordUid);
  const hasNext = currentIndex < records.length - 1;
  const hasPrev = currentIndex > 0;

  // Normalized raw values (hooks are ABOVE any conditional return)
  const rawLevel = useMemo(() => (record ? normalizeLevel(record.types_) : "other"), [record]);
  const rawMode = useMemo(() => (record ? normalizeStudyMode(record.study_mode) : "on_campus"), [record]);
  const rawIntensity = useMemo(() => (record ? normalizeIntensity(record.intensity) : "unknown"), [record]);
  const rawDegree = useMemo(() => record?.degree_type ?? "", [record]);
  const rawTitle = record?.study_name ?? "";
  const suggestions = useMemo(() => (record ? getMockSimilarProgrammes(record) : []), [record]);

  // Helpers (not hooks)
  const setField = (field: keyof ProgrammeRecord, value: any) => {
    if (!record) return;
    const oldValue = (record as any)[field];
    previousRecordRef.current = { ...record };
    const updated = { ...record, [field]: value } as ProgrammeRecord;
    setRecord(updated);
    setUnsavedChanges(true);
    if (oldValue !== value) {
      addChangeLogEntry({
        record_uid: record.record_uid,
        field,
        old_value: String(oldValue ?? ""),
        new_value: String(value ?? ""),
      });
    }
  };

  const save = () => {
    if (!record) return;
    updateRecord(record.record_uid, {
      ...record,
      auditor: currentUser,
      date_processed: new Date().toISOString(),
    });
    setUnsavedChanges(false);
    toast.success("Saved");
  };

  const navigatePrev = () => hasPrev && navigate(`/review/${records[currentIndex - 1].record_uid}`);
  const navigateNext = () => hasNext && navigate(`/review/${records[currentIndex + 1].record_uid}`);

  // Accept/Reject handlers (guard when record is null)
  const acceptLevel = () => {
    if (!record) return;
    setField("status", "correct");
    toast.success("Type (Level) marked as correct");
  };
  const rejectLevel = () => {
    if (!record) return;
    setField("status", "false_positive");
    toast.success("Type (Level) marked as false positive");
  };

  const acceptTitle = () => record && setField("title_ok", true);
  const rejectTitle = () => {
    if (!record) return;
    setField("title_ok", false);
    if (!record.final_title || equalsInsensitive(record.final_title, rawTitle)) {
      setField("final_title", null);
    }
  };

  const acceptDegree = () => record && setField("degree_ok", true);
  const rejectDegree = () => {
    if (!record) return;
    setField("degree_ok", false);
    if (!record.final_degree_code || equalsInsensitive(record.final_degree_code, rawDegree)) {
      setField("final_degree_code", null);
    }
  };

  const acceptMode = () => record && setField("study_mode_ok", true);
  const rejectMode = () => {
    if (!record) return;
    setField("study_mode_ok", false);
    if (!record.final_study_mode || record.final_study_mode === rawMode) {
      setField("final_study_mode", null);
    }
  };

  const acceptIntensity = () => record && setField("intensity_ok", true);
  const rejectIntensity = () => {
    if (!record) return;
    setField("intensity_ok", false);
    if (!record.final_intensity || record.final_intensity === rawIntensity) {
      setField("final_intensity", null);
    }
  };

  // Keyboard shortcuts EFFECT — must be declared BEFORE any conditional return
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Save (Cmd/Ctrl+S) always available
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
        return;
      }

      // Do not hijack typing inside inputs/textareas
      const inInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as any)?.isContentEditable;
      if (inInput) {
        if (e.key === "Escape") (e.target as HTMLElement).blur();
        return;
      }

      // If record not loaded yet, ignore other shortcuts
      if (!record) return;

      const k = e.key.toLowerCase();
      if (k === "?") {
        e.preventDefault();
        setShowShortcuts((s) => !s);
        return;
      }
      if (k === "j") {
        e.preventDefault();
        navigateNext();
        return;
      }
      if (k === "k") {
        e.preventDefault();
        navigatePrev();
        return;
      }
      if (k === "t") {
        e.preventDefault();
        acceptTitle();
        return;
      }
      if (k === "l") {
        e.preventDefault();
        acceptLevel();
        return;
      }
      if (k === "d") {
        e.preventDefault();
        acceptDegree();
        return;
      }
      if (k === "m") {
        e.preventDefault();
        acceptMode();
        return;
      }
      if (k === "i") {
        e.preventDefault();
        acceptIntensity();
        return;
      }
      if (e.shiftKey && ["t", "l", "d", "m", "i"].includes(k)) {
        e.preventDefault();
        if (k === "t") rejectTitle();
        if (k === "l") rejectLevel();
        if (k === "d") rejectDegree();
        if (k === "m") rejectMode();
        if (k === "i") rejectIntensity();
        return;
      }
      if (k === "s") {
        e.preventDefault();
        save();
        return;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // Intentionally exclude deps that would recreate the handler too often.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record, currentUser, currentIndex, hasNext, hasPrev]); // safe dependencies

  // After ALL hooks: conditional return is allowed
  if (!record) return <div className="p-8">Loading...</div>;

  // ---- Everything below can safely access `record` ----

  const stateFor = (raw: string, final: string | null, ok: boolean | null): RowState => {
    if (final && final !== raw) return "corrected";
    if (ok === true) return "accepted";
    if (ok === false) return "rejected";
    return "raw";
  };

  const levelState: RowState =
    record.status === "correct"
      ? "accepted"
      : record.status === "false_positive"
        ? "rejected"
        : record.final_level && record.final_level !== rawLevel
          ? "corrected"
          : "raw";

  const degreeState: RowState =
    record.final_degree_code && !equalsInsensitive(record.final_degree_code, rawDegree)
      ? "corrected"
      : record.degree_ok === true
        ? "accepted"
        : record.degree_ok === false
          ? "rejected"
          : "raw";

  const titleState = stateFor(rawTitle, record.final_title, record.title_ok);
  const modeState = stateFor(record.study_mode, record.final_study_mode, record.study_mode_ok);
  const intensityState = stateFor(record.intensity, record.final_intensity, record.intensity_ok);

  const previewRows = [
    {
      label: "Type",
      rawValue: String(rawLevel),
      finalValue: record.final_level ?? null,
      accepted: record.status === "correct",
      rejected: record.status === "false_positive",
    },
    {
      label: "Title",
      rawValue: rawTitle,
      finalValue: record.final_title ?? null,
      accepted: record.title_ok === true,
      rejected: record.title_ok === false,
    },
    {
      label: "Degree",
      rawValue: rawDegree,
      finalValue: record.final_degree_code ?? null,
      accepted: record.degree_ok === true,
      rejected: record.degree_ok === false,
    },
    {
      label: "Mode",
      rawValue: record.study_mode,
      finalValue: record.final_study_mode ?? null,
      accepted: record.study_mode_ok === true,
      rejected: record.study_mode_ok === false,
    },
    {
      label: "Intensity",
      rawValue: record.intensity,
      finalValue: record.final_intensity ?? null,
      accepted: record.intensity_ok === true,
      rejected: record.intensity_ok === false,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <HeaderBar
        studyName={record.study_name}
        orgName={record.main_org_name}
        country={record.main_org_country}
        index={currentIndex}
        total={records.length}
        canPrev={hasPrev}
        canNext={hasNext}
        unsaved={unsavedChanges}
        onPrev={navigatePrev}
        onNext={navigateNext}
        onSave={save}
        onBack={() => navigate("/")}
        onToggleShortcuts={() => setShowShortcuts((s) => !s)}
      />

      <main className="container mx-auto px-6 py-6">
        <KeyboardShortcutsPanel open={showShortcuts} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-6">
            <TypeApprovalCard
              status={record.status}
              onChangeStatus={(s) => setField("status", s)}
              onSave={save}
            />

            <TypeDegreeCard
              levelRaw={rawLevel}
              levelFinal={record.final_level}
              levelState={levelState}
              onAcceptLevel={acceptLevel}
              onRejectLevel={rejectLevel}
              onChangeLevelFinal={(v) => setField("final_level", v)}

              degreeRaw={rawDegree}
              degreeFinal={record.final_degree_code}
              degreeState={degreeState}
              onAcceptDegree={acceptDegree}
              onRejectDegree={rejectDegree}
              onChangeDegreeFinal={(v) => setField("final_degree_code", v)}
            />

            <FieldValidationCard
              titleRaw={rawTitle}
              titleFinal={record.final_title}
              titleState={titleState}
              onAcceptTitle={acceptTitle}
              onRejectTitle={rejectTitle}
              onChangeTitleFinal={(v) => setField("final_title", v)}

              modeRaw={record.study_mode}
              modeFinal={record.final_study_mode}
              modeState={modeState}
              onAcceptMode={acceptMode}
              onRejectMode={rejectMode}
              onChangeModeFinal={(v) => setField("final_study_mode", v as StudyMode | null)}

              intensityRaw={record.intensity}
              intensityFinal={record.final_intensity}
              intensityState={intensityState}
              onAcceptIntensity={acceptIntensity}
              onRejectIntensity={rejectIntensity}
              onChangeIntensityFinal={(v) => setField("final_intensity", v as Intensity | null)}
            />

            <ReviewNotesCard
              comments={record.comments}
              onChangeComments={(v) => setField("comments", v)}
              dbId={record.id_if_already_in_db}
              onChangeDbId={(v) => setField("id_if_already_in_db", v)}
              suggestions={suggestions}
              onUseId={(id) => setField("id_if_already_in_db", id)}
            />
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <DerivationPreviewCard status={record.status} rows={previewRows} />
            <WebPageFrame url={record.extracted_url} />
            <SourcePageFrame url={record.source_url} />
          </div>
        </div>
      </main>
    </div>
  );
}

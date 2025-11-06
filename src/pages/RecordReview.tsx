import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useData } from "@/hooks/useData";
import { Intensity, Level, ProgrammeRecord, Status, StudyMode } from "@/types/programme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ArrowRight,
  ArrowRight as ArrowTo,
  Check,
  ExternalLink,
  HelpCircle,
  Hourglass,
  Keyboard,
  Undo2,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  normalizeIntensity,
  normalizeStudyMode,
  normalizeLevel,
  equalsInsensitive,
} from "@/lib/normalizers";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getMockSimilarProgrammes } from "@/lib/suggestions";

export default function RecordReview() {
  const { recordUid } = useParams<{ recordUid: string }>();
  const navigate = useNavigate();
  const { records, updateRecord, addChangeLogEntry, currentUser, changeLog } = useData();

  const [record, setRecord] = useState<ProgrammeRecord | null>(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [sourceIframeError, setSourceIframeError] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const previousRecordRef = useRef<ProgrammeRecord | null>(null);

  // Load record
  useEffect(() => {
    const found = records.find((r) => r.record_uid === recordUid);
    if (found) {
      setRecord(found);
      setUnsavedChanges(false);
      setIframeError(false);
      setSourceIframeError(false);
    } else {
      navigate("/");
    }
  }, [recordUid, records, navigate]);

  // Indexing
  const currentIndex = records.findIndex((r) => r.record_uid === recordUid);
  const hasNext = currentIndex < records.length - 1;
  const hasPrev = currentIndex > 0;

  // Normalized raw values (hooks must be before any conditional return)
  const rawLevel = useMemo(
    () => (record ? normalizeLevel(record.types_) : "other"),
    [record]
  );
  const rawMode = useMemo(
    () => (record ? normalizeStudyMode(record.study_mode) : "on_campus"),
    [record]
  );
  const rawIntensity = useMemo(
    () => (record ? normalizeIntensity(record.intensity) : "unknown"),
    [record]
  );
  const rawDegree = useMemo(() => record?.degree_type ?? "", [record]);
  const rawTitle = record?.study_name ?? "";

  // Suggestions (MOVED ABOVE early return)
  const suggestions = useMemo(
    () => (record ? getMockSimilarProgrammes(record) : []),
    [record]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const targetIsInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as any)?.isContentEditable;

      // Save
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
        return;
      }

      if (targetIsInput) {
        if (e.key === "Escape") (e.target as HTMLElement).blur();
        return;
      }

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
        accept("title");
        return;
      }
      if (k === "l") {
        e.preventDefault();
        accept("level");
        return;
      }
      if (k === "d") {
        e.preventDefault();
        accept("degree");
        return;
      }
      if (k === "m") {
        e.preventDefault();
        accept("mode");
        return;
      }
      if (k === "i") {
        e.preventDefault();
        accept("intensity");
        return;
      }

      if (e.shiftKey && k === "t") {
        e.preventDefault();
        reject("title");
        return;
      }
      if (e.shiftKey && k === "l") {
        e.preventDefault();
        reject("level");
        return;
      }
      if (e.shiftKey && k === "d") {
        e.preventDefault();
        reject("degree");
        return;
      }
      if (e.shiftKey && k === "m") {
        e.preventDefault();
        reject("mode");
        return;
      }
      if (e.shiftKey && k === "i") {
        e.preventDefault();
        reject("intensity");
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
  }, [record]); // eslint-disable-line react-hooks/exhaustive-deps

  // Early return AFTER all hooks above
  if (!record) {
    return <div className="p-8">Loading...</div>;
  }

  // --- helpers & UI state (no hooks below this line) ---

  const indicator = (kind: "hourglass" | "accepted" | "rejected" | "changed") => {
    if (kind === "hourglass")
      return <Hourglass className="h-4 w-4 text-muted-foreground" />;
    if (kind === "accepted") return <Check className="h-4 w-4 text-success" />;
    if (kind === "rejected") return <X className="h-4 w-4 text-destructive" />;
    return <X className="h-4 w-4 text-destructive" />;
  };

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

  const accept = (field: "title" | "level" | "degree" | "mode" | "intensity") => {
    if (!record) return;

    if (field === "level") {
      setField("status", "correct");
      toast.success("Type (Level) marked as correct");
      return;
    }

    if (field === "title") setField("title_ok", true);
    if (field === "degree") setField("degree_ok", true);
    if (field === "mode") setField("study_mode_ok", true);
    if (field === "intensity") setField("intensity_ok", true);

    toast.success(`Accepted ${field}`);
  };

  const reject = (field: "title" | "level" | "degree" | "mode" | "intensity") => {
    if (!record) return;

    if (field === "level") {
      setField("status", "false_positive");
      toast.success("Type (Level) marked as false positive");
      return;
    }

    if (field === "title") setField("title_ok", false);
    if (field === "degree") setField("degree_ok", false);
    if (field === "mode") setField("study_mode_ok", false);
    if (field === "intensity") setField("intensity_ok", false);

    toast.success(`Rejected ${field}`);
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

  const navigatePrev = () =>
    hasPrev && navigate(`/review/${records[currentIndex - 1].record_uid}`);
  const navigateNext = () =>
    hasNext && navigate(`/review/${records[currentIndex + 1].record_uid}`);

  // Field indicators
  const titleState =
    record.title_ok === true
      ? "accepted"
      : record.title_ok === false ||
        (record.final_title && !equalsInsensitive(record.final_title, rawTitle))
        ? "changed"
        : "hourglass";

  const degreeState =
    record.degree_ok === true
      ? "accepted"
      : record.degree_ok === false ||
        (record.final_degree_code &&
          !equalsInsensitive(record.final_degree_code, rawDegree))
        ? "changed"
        : "hourglass";

  const modeState =
    record.study_mode_ok === true
      ? "accepted"
      : record.study_mode_ok === false ||
        (record.final_study_mode && record.final_study_mode !== rawMode)
        ? "changed"
        : "hourglass";

  const intensityState =
    record.intensity_ok === true
      ? "accepted"
      : record.intensity_ok === false ||
        (record.final_intensity && record.final_intensity !== rawIntensity)
        ? "changed"
        : "hourglass";

  const levelState =
    record.status === "correct"
      ? "accepted"
      : record.status === "false_positive"
        ? "rejected"
        : "hourglass";

  const greenPill = "px-2 py-1 rounded bg-success/10 text-success";
  const orangePill = "px-2 py-1 rounded bg-warning/10 text-warning";
  const greyPill = "px-2 py-1 rounded bg-muted text-foreground/80";

  const previewRow = (
    label: string,
    rawVal: string,
    finalVal: string | Level | StudyMode | Intensity | null | undefined,
    accepted: boolean,
    rejected: boolean
  ) => {
    const isChanged = finalVal != null && String(finalVal) !== String(rawVal);

    if (isChanged) {
      return (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-[140px] text-muted-foreground">{label}</div>
          <div className="flex items-center gap-2">
            <span className={`${orangePill} line-through`}>{String(rawVal)}</span>
            <ArrowTo className="h-4 w-4 text-muted-foreground" />
            <span className={greenPill}>{String(finalVal)}</span>
          </div>
        </div>
      );
    }

    let cls = greyPill;
    if (accepted) cls = greenPill;
    if (rejected) cls = `${orangePill} line-through`;

    return (
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-[140px] text-muted-foreground">{label}</div>
        <div className={cls}>{String(rawVal)}</div>
      </div>
    );
  };

  const recordChanges = changeLog
    .filter((c) => c.record_uid === record.record_uid)
    .slice(0, 5);

  const handleUseId = (id: string) => {
    setField("id_if_already_in_db", id);
    toast.success(`ID set to ${id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Queue
              </Button>
              <div>
                <h1 className="text-xl font-bold">{record.study_name}</h1>
                <p className="text-sm text-muted-foreground">
                  {record.main_org_name} • {record.main_org_country}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {unsavedChanges && (
                <Badge variant="outline" className="animate-fade-in">
                  Unsaved
                </Badge>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowShortcuts((s) => !s)}
                  >
                    <Keyboard className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Keyboard Shortcuts</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      previousRecordRef.current &&
                      setRecord(previousRecordRef.current)
                    }
                    disabled={!previousRecordRef.current}
                  >
                    <Undo2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Undo last change</TooltipContent>
              </Tooltip>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  hasPrev && navigate(`/review/${records[currentIndex - 1].record_uid}`)
                }
                disabled={!hasPrev}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">
                {currentIndex + 1} / {records.length}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  hasNext && navigate(`/review/${records[currentIndex + 1].record_uid}`)
                }
                disabled={!hasNext}
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button onClick={save}>Save</Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        {/* Keyboard Shortcuts */}
        {showShortcuts && (
          <Card className="mb-6 border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                Keyboard Shortcuts
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div>
                <Badge variant="secondary">J</Badge> Next •{" "}
                <Badge variant="secondary">K</Badge> Prev
              </div>
              <div>
                <Badge variant="secondary">T</Badge> Accept Title •{" "}
                <Badge variant="secondary">L</Badge> Accept Level
              </div>
              <div>
                <Badge variant="secondary">D</Badge> Accept Degree •{" "}
                <Badge variant="secondary">M</Badge> Accept Mode •{" "}
                <Badge variant="secondary">I</Badge> Accept Intensity
              </div>
              <div>
                <Badge variant="secondary">Shift+T/D/L/M/I</Badge> Reject field
              </div>
              <div>
                <Badge variant="secondary">S / ⌘/Ctrl+S</Badge> Save
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-6">
            {/* Type Approval */}
            <Card>
              <CardHeader>
                <CardTitle>Type Approval</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>User Status</Label>
                    <Select
                      value={record.status}
                      onValueChange={(v) => setField("status", v as Status)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unreviewed">Unreviewed</SelectItem>
                        <SelectItem value="correct">Correct</SelectItem>
                        <SelectItem value="false_positive">False Positive</SelectItem>
                        <SelectItem value="broken_url">Broken URL</SelectItem>
                        <SelectItem value="wrong_source">Wrong Source</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="pt-2">
                  <Button onClick={save} className="w-full">
                    Save
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Type & Degree */}
            <Card>
              <CardHeader>
                <CardTitle>Type & Degree</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Level */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Type (Level)
                      {indicator(levelState as any)}
                    </Label>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => accept("level")}
                        className="text-success opacity-80 hover:opacity-100 hover:bg-success/20"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => reject("level")}
                        className="text-destructive opacity-80 hover:opacity-100 hover:bg-destructive/20"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm p-2 rounded bg-muted">
                    <span className="text-muted-foreground">Raw: </span>
                    <span>{rawLevel}</span>
                  </div>
                  <Select
                    value={record.final_level ?? undefined}
                    onValueChange={(v) => setField("final_level", v as Level)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Set corrected level (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bachelor">Bachelor</SelectItem>
                      <SelectItem value="master">Master</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Degree Abbreviation */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Degree Abbreviation
                      {indicator(degreeState as any)}
                    </Label>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => accept("degree")}
                        className="text-success opacity-80 hover:opacity-100 hover:bg-success/20"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => reject("degree")}
                        className="text-destructive opacity-80 hover:opacity-100 hover:bg-destructive/20"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm p-2 rounded bg-muted">
                    <span className="text-muted-foreground">Raw: </span>
                    <span>{rawDegree}</span>
                  </div>
                  <Input
                    value={record.final_degree_code ?? ""}
                    onChange={(e) =>
                      setField("final_degree_code", e.target.value || null)
                    }
                    placeholder="Set corrected degree (optional)"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Field Validation */}
            <Card>
              <CardHeader>
                <CardTitle>Field Validation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Title
                      {indicator(titleState as any)}
                    </Label>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => accept("title")}
                        className="text-success opacity-80 hover:opacity-100 hover:bg-success/20"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => reject("title")}
                        className="text-destructive opacity-80 hover:opacity-100 hover:bg-destructive/20"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm p-2 rounded bg-muted">
                    <span className="text-muted-foreground">Raw: </span>
                    <span>{rawTitle}</span>
                  </div>
                  <Input
                    value={record.final_title ?? ""}
                    onChange={(e) => setField("final_title", e.target.value || null)}
                    placeholder="Set corrected title (optional)"
                  />
                </div>

                {/* Study Mode */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Study Mode
                      {indicator(modeState as any)}
                    </Label>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => accept("mode")}
                        className="text-success opacity-80 hover:opacity-100 hover:bg-success/20"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => reject("mode")}
                        className="text-destructive opacity-80 hover:opacity-100 hover:bg-destructive/20"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm p-2 rounded bg-muted">
                    <span className="text-muted-foreground">Raw: </span>
                    <span>{record.study_mode}</span>
                  </div>
                  <Select
                    value={record.final_study_mode ?? undefined}
                    onValueChange={(v) =>
                      setField("final_study_mode", v as StudyMode)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Set corrected mode (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="on_campus">On Campus</SelectItem>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Intensity */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Intensity
                      {indicator(intensityState as any)}
                    </Label>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => accept("intensity")}
                        className="text-success opacity-80 hover:opacity-100 hover:bg-success/20"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => reject("intensity")}
                        className="text-destructive opacity-80 hover:opacity-100 hover:bg-destructive/20"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm p-2 rounded bg-muted">
                    <span className="text-muted-foreground">Raw: </span>
                    <span>{record.intensity}</span>
                  </div>
                  <Select
                    value={record.final_intensity ?? undefined}
                    onValueChange={(v) => setField("final_intensity", v as Intensity)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Set corrected intensity (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_time">Full Time</SelectItem>
                      <SelectItem value="part_time">Part Time</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                      <SelectItem value="unknown">Unknown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Review Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Review Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="comments">Comments</Label>
                  <Textarea
                    id="comments"
                    value={record.comments}
                    onChange={(e) => setField("comments", e.target.value)}
                    placeholder="Add review comments..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="db_id">ID if already in DB</Label>
                  <Input
                    id="db_id"
                    value={record.id_if_already_in_db}
                    onChange={(e) => setField("id_if_already_in_db", e.target.value)}
                    placeholder="Paste or choose an existing programme ID"
                  />
                </div>

                {/* Possible matches (simulated) */}
                <div className="space-y-2">
                  <Label>Possible matches</Label>
                  <div className="space-y-2">
                    {suggestions.map((s) => (
                      <div
                        key={s.id}
                        className="border rounded-lg p-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between bg-card/50"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium truncate">{s.title}</span>
                            <Badge variant="secondary">{s.degree}</Badge>
                            <Badge variant="secondary" className="capitalize">
                              {s.level}
                            </Badge>
                            <Badge variant="outline">{s.similarity}%</Badge>
                          </div>
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline break-all"
                          >
                            {s.url} <ExternalLink className="inline h-3 w-3" />
                          </a>
                          <div className="text-xs text-muted-foreground mt-1">
                            ID: {s.id}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button size="sm" onClick={() => handleUseId(s.id)}>
                            Use ID
                          </Button>
                        </div>
                      </div>
                    ))}
                    {suggestions.length === 0 && (
                      <div className="text-sm text-muted-foreground">
                        No suggestions available.
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column: Preview + Pages */}
          <div className="space-y-6">
            {/* Derivation Preview */}
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle>Derivation Preview (live)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">User Status:</span>
                  <Badge variant="secondary">{record.status}</Badge>
                </div>

                <div className="space-y-2">
                  {previewRow(
                    "Type (Level)",
                    String(rawLevel),
                    record.final_level ?? null,
                    record.status === "correct",
                    record.status === "false_positive"
                  )}
                  {previewRow(
                    "Title",
                    rawTitle,
                    record.final_title ?? null,
                    record.title_ok === true,
                    record.title_ok === false
                  )}
                  {previewRow(
                    "Degree",
                    rawDegree,
                    record.final_degree_code ?? null,
                    record.degree_ok === true,
                    record.degree_ok === false
                  )}
                  {previewRow(
                    "Mode",
                    String(record.study_mode),
                    record.final_study_mode ?? null,
                    record.study_mode_ok === true,
                    record.study_mode_ok === false
                  )}
                  {previewRow(
                    "Intensity",
                    String(record.intensity),
                    record.final_intensity ?? null,
                    record.intensity_ok === true,
                    record.intensity_ok === false
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Web Page (extracted_url) */}
            <Card className="h-[420px] flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Web Page</CardTitle>
                  <a
                    href={record.extracted_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    Open in new tab <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="text-sm text-muted-foreground truncate">
                  {record.extracted_url}
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-0">
                {!iframeError ? (
                  <iframe
                    src={record.extracted_url}
                    className="w-full h-full border-0"
                    title="Programme Page"
                    onError={() => setIframeError(true)}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center bg-muted text-muted-foreground">
                    <div className="text-center space-y-2">
                      <p>Unable to display page in iframe</p>
                      <Button
                        variant="outline"
                        onClick={() => window.open(record.extracted_url, "_blank")}
                      >
                        Open in New Tab
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Source Page (source_url) */}
            <Card className="h-[360px] flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Source Page</CardTitle>
                  <a
                    href={record.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    Open in new tab <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="text-sm text-muted-foreground truncate">
                  {record.source_url}
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-0">
                {!sourceIframeError ? (
                  <iframe
                    src={record.source_url}
                    className="w-full h-full border-0"
                    title="Source Page"
                    onError={() => setSourceIframeError(true)}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center bg-muted text-muted-foreground">
                    <div className="text-center space-y-2">
                      <p>Unable to display source page</p>
                      <Button
                        variant="outline"
                        onClick={() => window.open(record.source_url, "_blank")}
                      >
                        Open in New Tab
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

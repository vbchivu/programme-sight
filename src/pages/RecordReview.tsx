import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { ProgrammeRecord, Status, Level, StudyMode, Intensity, UserStatus } from "@/types/programme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Save, ExternalLink, Check, X, Keyboard, Undo2, Zap } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { normalizeStudyMode, normalizeIntensity } from "@/lib/normalizers";
import { deriveSystemStatus } from "@/lib/deriveStatus";

export default function RecordReview() {
  const { recordUid } = useParams<{ recordUid: string }>();
  const navigate = useNavigate();
  const { records, updateRecord, addChangeLogEntry, currentUser, changeLog } = useData();

  const [record, setRecord] = useState<ProgrammeRecord | null>(null);
  const [iframeError, setIframeError] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousRecordRef = useRef<ProgrammeRecord | null>(null);

  useEffect(() => {
    const found = records.find((r) => r.record_uid === recordUid);
    if (found) {
      setRecord(found);
      setUnsavedChanges(false);
    } else {
      navigate("/");
    }
  }, [recordUid, records, navigate]);

  // Reset iframe error when URL changes
  useEffect(() => {
    setIframeError(false);
  }, [record?.extracted_url]);

  // Auto-save functionality
  const autoSave = useCallback(() => {
    if (!record || !unsavedChanges) return;

    setIsAutoSaving(true);
    updateRecord(record.record_uid, {
      ...record,
      auditor: currentUser,
      date_processed: new Date().toISOString(),
    });

    setTimeout(() => {
      setIsAutoSaving(false);
      setUnsavedChanges(false);
      toast.success("Auto-saved", { duration: 1500 });
    }, 300);
  }, [record, unsavedChanges, updateRecord, currentUser]);

  // Trigger auto-save after 2 seconds of inactivity
  useEffect(() => {
    if (unsavedChanges) {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = setTimeout(() => {
        autoSave();
      }, 2000);
    }
    return () => {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    };
  }, [unsavedChanges, autoSave]);

  const currentIndex = records.findIndex((r) => r.record_uid === recordUid);
  const hasNext = currentIndex < records.length - 1;
  const hasPrev = currentIndex > 0;

  const handleFieldChange = (field: keyof ProgrammeRecord, value: any) => {
    if (!record) return;

    const oldValue = record[field];
    previousRecordRef.current = { ...record };
    setRecord({ ...record, [field]: value });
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

  const handleUndo = () => {
    if (previousRecordRef.current) {
      setRecord(previousRecordRef.current);
      setUnsavedChanges(true);
      toast.success("Changes undone");
    }
  };

  const handleToggleOk = (field: "title_ok" | "degree_ok" | "study_mode_ok" | "intensity_ok") => {
    if (!record) return;
    const newValue = !record[field];
    handleFieldChange(field, newValue);
    toast.success(newValue ? "Marked as OK" : "Marked as Not OK", { duration: 1500 });
  };

  const handleAcceptRaw = (field: "title" | "degree" | "mode" | "intensity") => {
    if (!record) return;

    if (field === "title") {
      handleFieldChange("final_title", record.study_name);
    } else if (field === "degree") {
      handleFieldChange("final_degree_code", record.degree_type);
    } else if (field === "mode") {
      handleFieldChange("final_study_mode", normalizeStudyMode(record.study_mode));
    } else if (field === "intensity") {
      handleFieldChange("final_intensity", normalizeIntensity(record.intensity));
    }

    toast.success(`${field.charAt(0).toUpperCase() + field.slice(1)} accepted`, { duration: 1500 });
  };

  const handleAcceptAllRaw = () => {
    if (!record) return;
    previousRecordRef.current = { ...record };
    setRecord({
      ...record,
      final_title: record.study_name,
      final_degree_code: record.degree_type,
      final_study_mode: normalizeStudyMode(record.study_mode),
      final_intensity: normalizeIntensity(record.intensity),
    });
    setUnsavedChanges(true);
    toast.success("All fields set to raw (normalized)");
  };

  const handleSave = () => {
    if (!record) return;
    updateRecord(record.record_uid, {
      ...record,
      auditor: currentUser,
      date_processed: new Date().toISOString(),
    });
    setUnsavedChanges(false);
    toast.success("Record saved successfully");
  };

  const handleSaveAndNext = () => {
    handleSave();
    if (hasNext) {
      navigate(`/review/${records[currentIndex + 1].record_uid}`);
    } else {
      navigate("/");
    }
  };

  const handlePrevious = () => {
    if (hasPrev) {
      navigate(`/review/${records[currentIndex - 1].record_uid}`);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.key !== "Escape") return;
      }

      switch (e.key.toLowerCase()) {
        case "s":
          e.preventDefault();
          if (record) handleFieldChange("user_status", "correct" as UserStatus); // set reviewer confirmation
          break;
        case "1":
          e.preventDefault();
          handleToggleOk("title_ok");
          break;
        case "2":
          e.preventDefault();
          handleToggleOk("degree_ok");
          break;
        case "3":
          e.preventDefault();
          handleToggleOk("study_mode_ok");
          break;
        case "4":
          e.preventDefault();
          handleToggleOk("intensity_ok");
          break;
        case "a":
          e.preventDefault();
          handleAcceptAllRaw();
          break;
        case "n":
          e.preventDefault();
          handleSaveAndNext();
          break;
        case "b":
          e.preventDefault();
          handlePrevious();
          break;
        case "c":
          e.preventDefault();
          document.getElementById("comments")?.focus();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [record, currentIndex]);

  if (!record) {
    return <div className="p-8">Loading...</div>;
  }

  // --- Derivation Preview helpers ---
  const derivedPreview = deriveSystemStatus(record);
  const prettyField = (f: string) =>
    ({
      final_title: "Title",
      final_degree_code: "Degree",
      final_study_mode: "Study Mode",
      final_intensity: "Intensity",
      final_url: "URL",
    } as Record<string, string>)[f] || f;

  const reasonText =
    derivedPreview.reason === "duplicate_link"
      ? "Linked as duplicate"
      : derivedPreview.reason === "finals_differ"
        ? "Final fields differ from normalized raw"
        : derivedPreview.reason === "finals_equal_raw"
          ? "Finals equal normalized raw"
          : "No user status selected";

  const recordChanges = [...changeLog]
    .filter((c) => c.record_uid === record.record_uid)
    .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    .slice(0, 5);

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
              <StatusBadge status={record.status} />
              {unsavedChanges && (
                <Badge variant="outline" className="animate-fade-in">
                  Unsaved
                </Badge>
              )}
              {isAutoSaving && (
                <Badge variant="secondary" className="animate-fade-in">
                  Auto-saving...
                </Badge>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowKeyboardShortcuts(!showKeyboardShortcuts)}
                  >
                    <Keyboard className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Toggle keyboard shortcuts</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" onClick={handleUndo} disabled={!previousRecordRef.current}>
                    <Undo2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Undo last change</TooltipContent>
              </Tooltip>
              <Button variant="outline" size="sm" onClick={handlePrevious} disabled={!hasPrev}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">
                {currentIndex + 1} / {records.length}
              </span>
              <Button variant="outline" size="sm" onClick={handleSaveAndNext} disabled={!hasNext}>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button onClick={handleSave} disabled={!unsavedChanges}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button variant="default" onClick={handleSaveAndNext}>
                Save & Next (N)
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        {/* Keyboard Shortcuts Panel */}
        {showKeyboardShortcuts && (
          <Card className="mb-6 border-primary animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Keyboard className="h-5 w-5" />
                Keyboard Shortcuts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">S</Badge>
                  <span>Set User Status: Correct</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">1-4</Badge>
                  <span>Toggle OK</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">A</Badge>
                  <span>Accept All Raw</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">N</Badge>
                  <span>Save & Next</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">B</Badge>
                  <span>Previous</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">C</Badge>
                  <span>Focus Comments</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Record Details */}
          <div className="space-y-6">
            {/* Derivation Preview (new) */}
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Derivation Preview
                  <Badge variant="outline">{derivedPreview.status}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {derivedPreview.status === "corrected" ? (
                  <>
                    <p className="text-sm text-muted-foreground mb-2">
                      Changes triggering <span className="font-medium">corrected</span>:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {derivedPreview.corrections.map((f) => (
                        <Badge key={f} variant="secondary">
                          {prettyField(f)}
                        </Badge>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Reason: <span className="font-medium">{reasonText}</span>
                  </p>
                )}
              </CardContent>
            </Card>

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
                      {showKeyboardShortcuts && <Badge variant="outline" className="text-xs">1</Badge>}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button size="sm" variant="ghost" onClick={() => handleAcceptRaw("title")}>
                            <Zap className="h-3 w-3 mr-1" />
                            Accept Raw
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Copy raw value to final</TooltipContent>
                      </Tooltip>
                      <Button
                        size="sm"
                        variant={record.title_ok ? "default" : "outline"}
                        onClick={() => handleToggleOk("title_ok")}
                        className={record.title_ok ? "bg-success hover:bg-success/90 transition-all" : "transition-all"}
                      >
                        {record.title_ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div
                    className={`text-sm p-2 rounded ${record.final_title !== record.study_name ? "bg-warning/10 border border-warning/20" : "bg-muted"
                      }`}
                  >
                    <span className="text-muted-foreground">Raw: </span>
                    <span className={record.final_title !== record.study_name ? "font-medium" : ""}>
                      {record.study_name}
                    </span>
                  </div>
                  <Input
                    value={record.final_title}
                    onChange={(e) => handleFieldChange("final_title", e.target.value)}
                    placeholder="Final title"
                    className={record.final_title !== record.study_name ? "border-warning" : ""}
                  />
                </div>

                {/* Degree */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Degree
                      {showKeyboardShortcuts && <Badge variant="outline" className="text-xs">2</Badge>}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleAcceptRaw("degree")}>
                        <Zap className="h-3 w-3 mr-1" />
                        Accept Raw
                      </Button>
                      <Button
                        size="sm"
                        variant={record.degree_ok ? "default" : "outline"}
                        onClick={() => handleToggleOk("degree_ok")}
                        className={record.degree_ok ? "bg-success hover:bg-success/90 transition-all" : "transition-all"}
                      >
                        {record.degree_ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div
                    className={`text-sm p-2 rounded ${record.final_degree_code !== record.degree_type ? "bg-warning/10 border border-warning/20" : "bg-muted"
                      }`}
                  >
                    <span className="text-muted-foreground">Raw: </span>
                    <span className={record.final_degree_code !== record.degree_type ? "font-medium" : ""}>
                      {record.degree_type}
                    </span>
                  </div>
                  <Input
                    value={record.final_degree_code}
                    onChange={(e) => handleFieldChange("final_degree_code", e.target.value)}
                    placeholder="Final degree code"
                    className={record.final_degree_code !== record.degree_type ? "border-warning" : ""}
                  />
                  <Select value={record.final_level} onValueChange={(v) => handleFieldChange("final_level", v as Level)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bachelor">Bachelor</SelectItem>
                      <SelectItem value="master">Master</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Study Mode */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      Study Mode
                      {showKeyboardShortcuts && <Badge variant="outline" className="text-xs">3</Badge>}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleAcceptRaw("mode")}>
                        <Zap className="h-3 w-3 mr-1" />
                        Accept Raw
                      </Button>
                      <Button
                        size="sm"
                        variant={record.study_mode_ok ? "default" : "outline"}
                        onClick={() => handleToggleOk("study_mode_ok")}
                        className={record.study_mode_ok ? "bg-success hover:bg-success/90 transition-all" : "transition-all"}
                      >
                        {record.study_mode_ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div
                    className={`text-sm p-2 rounded ${record.final_study_mode !== record.study_mode ? "bg-warning/10 border border-warning/20" : "bg-muted"
                      }`}
                  >
                    <span className="text-muted-foreground">Raw: </span>
                    <span className={record.final_study_mode !== record.study_mode ? "font-medium" : ""}>
                      {record.study_mode}
                    </span>
                  </div>
                  <Select
                    value={record.final_study_mode}
                    onValueChange={(v) => handleFieldChange("final_study_mode", v as StudyMode)}
                  >
                    <SelectTrigger className={record.final_study_mode !== record.study_mode ? "border-warning" : ""}>
                      <SelectValue />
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
                      {showKeyboardShortcuts && <Badge variant="outline" className="text-xs">4</Badge>}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleAcceptRaw("intensity")}>
                        <Zap className="h-3 w-3 mr-1" />
                        Accept Raw
                      </Button>
                      <Button
                        size="sm"
                        variant={record.intensity_ok ? "default" : "outline"}
                        onClick={() => handleToggleOk("intensity_ok")}
                        className={record.intensity_ok ? "bg-success hover:bg-success/90 transition-all" : "transition-all"}
                      >
                        {record.intensity_ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div
                    className={`text-sm p-2 rounded ${record.final_intensity !== record.intensity ? "bg-warning/10 border border-warning/20" : "bg-muted"
                      }`}
                  >
                    <span className="text-muted-foreground">Raw: </span>
                    <span className={record.final_intensity !== record.intensity ? "font-medium" : ""}>
                      {record.intensity}
                    </span>
                  </div>
                  <Select value={record.final_intensity} onValueChange={(v) => handleFieldChange("final_intensity", v as Intensity)}>
                    <SelectTrigger className={record.final_intensity !== record.intensity ? "border-warning" : ""}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_time">Full Time</SelectItem>
                      <SelectItem value="part_time">Part Time</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                      <SelectItem value="unknown">Unknown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button variant="outline" onClick={handleAcceptAllRaw} className="w-full hover-scale">
                  <Zap className="h-4 w-4 mr-2" />
                  Accept All Raw Values {showKeyboardShortcuts && "(A)"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Review Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* User Status (new) */}
                <div className="space-y-2">
                  <Label>User Status</Label>
                  <Select
                    value={record.user_status ?? ""}
                    onValueChange={(v) => handleFieldChange("user_status", (v || null) as UserStatus | null)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select user status..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="broken_study_url">Broken study URL</SelectItem>
                      <SelectItem value="false_positive">False positive type</SelectItem>
                      <SelectItem value="correct">Correct</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Legacy Status control (read-only preview) */}
                <div className="space-y-2">
                  <Label>System Status (read-only, derived)</Label>
                  <Input value={record.status} readOnly />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comments">Comments (C)</Label>
                  <Textarea
                    id="comments"
                    value={record.comments}
                    onChange={(e) => handleFieldChange("comments", e.target.value)}
                    placeholder="Add review comments..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="db_id">ID if already in DB</Label>
                  <Input
                    id="db_id"
                    value={record.id_if_already_in_db}
                    onChange={(e) => handleFieldChange("id_if_already_in_db", e.target.value)}
                    placeholder="Enter database ID..."
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Assists</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Title Similarity</Label>
                  <div className="flex items-center gap-3">
                    <Progress value={record.assist_title_similarity} className="flex-1" />
                    <span className="text-sm font-medium">{record.assist_title_similarity}%</span>
                  </div>
                </div>

                {record.assist_degree_suggestion && (
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="text-sm">
                      <div className="font-medium">Degree Suggestion</div>
                      <div className="text-muted-foreground">{record.assist_degree_suggestion}</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleFieldChange("final_degree_code", record.assist_degree_suggestion)}
                    >
                      Accept
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {recordChanges.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Changes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recordChanges.map((change, idx) => (
                      <div key={idx} className="text-sm border-l-2 border-primary pl-3 py-1">
                        <div className="font-medium">{change.field}</div>
                        <div className="text-muted-foreground">
                          {change.old_value} → {change.new_value}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {change.user} • {new Date(change.timestamp).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Panel - Web Page */}
          <div className="space-y-6">
            <Card className="h-[calc(100vh-200px)] flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Web Page</CardTitle>
                  <a
                    href={record.extracted_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    Open in new tab
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="text-sm text-muted-foreground truncate">{record.extracted_url}</div>
                {record.http_status && (
                  <Badge variant={record.http_status === "200" ? "default" : "destructive"}>HTTP {record.http_status}</Badge>
                )}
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
                      <p className="text-sm">(Content Security Policy restriction)</p>
                      <Button variant="outline" onClick={() => window.open(record.extracted_url, "_blank")}>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Open in New Tab
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Keyboard Shortcuts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <kbd className="px-2 py-1 bg-muted rounded">S</kbd> Set User Status: Correct
                  </div>
                  <div>
                    <kbd className="px-2 py-1 bg-muted rounded">1-4</kbd> Toggle OK Flags
                  </div>
                  <div>
                    <kbd className="px-2 py-1 bg-muted rounded">A</kbd> Accept All Raw
                  </div>
                  <div>
                    <kbd className="px-2 py-1 bg-muted rounded">N</kbd> Save & Next
                  </div>
                  <div>
                    <kbd className="px-2 py-1 bg-muted rounded">B</kbd> Previous Record
                  </div>
                  <div>
                    <kbd className="px-2 py-1 bg-muted rounded">C</kbd> Focus Comments
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

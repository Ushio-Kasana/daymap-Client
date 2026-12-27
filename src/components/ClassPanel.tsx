import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { save as saveDialog } from "@tauri-apps/plugin-dialog";
import { errorText, fileNameFromPath, invoke } from "../api";
import { formatNumber, t } from "../i18n";
import {
  formatDueLabel,
  formatShortDate,
  isoDate,
  normalizeClassLabel,
  parseDaymapDate,
  stripHtml,
  taskIsComplete,
  taskShortStatus,
  updatedLabel,
} from "../dates";
import { Icon } from "../icons";
import { classIconFor, classNameFor, classTintFor } from "../localProfile";
import { FileTypeBadge } from "./FileTypeBadge";
import type {
  AssessmentTask,
  AssignmentFile,
  ClassAttendance,
  ClassFile,
  ClassNote,
  ClassOverview,
  ClassTarget,
  LocalProfile,
  OverdueSettings,
} from "../types";

interface ClassPanelProps {
  target: ClassTarget;
  tasks: AssessmentTask[];
  overdueSettings: OverdueSettings;
  profile: LocalProfile;
  onClose: () => void;
}

export function ClassPanel({
  target,
  tasks,
  overdueSettings,
  profile,
  onClose,
}: ClassPanelProps) {
  const [overview, setOverview] = useState<ClassOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = await invoke<ClassOverview>("load_class_overview", {
        eventId: target.eventId ?? null,
        className: target.className ?? null,
        classCode: target.classCode ?? null,
        // A class already opened in this run is shown from the cache; the
        // retry button asks Daymap again.
        refresh,
      });
      setOverview(data);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setLoading(false);
    }
  }, [target.classCode, target.className, target.eventId]);

  useEffect(() => {
    void load(false);
  }, [load]);

  const classTasks = useMemo(() => {
    if (!overview) return [];
    const labels = [overview.name, overview.code]
      .map(normalizeClassLabel)
      .filter(Boolean);
    return tasks
      .filter((task) =>
        [task.className, task.classCode]
          .map(normalizeClassLabel)
          .some((label) => label && labels.includes(label)),
      )
      .sort(
        (left, right) =>
          (parseDaymapDate(left.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER) -
          (parseDaymapDate(right.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER),
      );
  }, [overview, tasks]);

  const name = overview?.name ?? target.className ?? "Class";
  const displayName = classNameFor(profile, name, overview?.code ?? target.classCode) || name;
  const classIcon = classIconFor(profile, name, overview?.code ?? target.classCode);
  // The class colour marks the sheet with its stripe and title only: tinting
  // the whole surface left the dialog a different colour from the theme.
  const classTint = classTintFor(profile, name, overview?.code ?? target.classCode);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card class-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="class-modal-title"
      >
        <div className="modal-head class-modal-head">
          <div className="class-modal-title">
            <span className="class-modal-stripe" style={{ background: classTint }} />
            <div>
              <h2 id="class-modal-title">
                {classIcon && <span className="class-icon">{classIcon}</span>}
                {displayName}
              </h2>
              <p>
                {[overview?.code, overview?.subject]
                  .filter((value) => Boolean(value && value.trim()))
                  .join(" · ") || t("Class overview")}
              </p>
            </div>
          </div>
          {overview?.attendance.percentage != null && (
            <AttendanceStat attendance={overview.attendance} />
          )}
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t("Close class")}
            title={t("Close")}
          >
            <Icon name="close" size={15} />
          </button>
        </div>

        <div className="class-modal-body">
          {loading && !overview && (
            <div className="class-loading" role="status" aria-live="polite">
              <span className="spinner" />
              <span>{t("Obtaining the class from Daymap…")}</span>
            </div>
          )}

          {error && !overview && (
            <div className="notice-line error">
              <Icon name="warning" size={14} />
              <span>{error}</span>
              <button type="button" className="link-button" onClick={() => void load(true)}>
                {t("Retry")}
              </button>
            </div>
          )}

          {overview && (
            <>
              <div className="class-facts">
                <ClassFact label={t("Class code")} value={overview.code} />
                <ClassFact label={t("Subject")} value={overview.subject} />
                <ClassFact label={t("Teacher")} value={overview.teachers} />
                <ClassFact label={t("Room")} value={overview.room} />
              </div>

              {overview.offline && (
                <p className="class-offline">
                  <Icon name="warning" size={12} />
                  <span>{t("Offline · {time}", { time: updatedLabel(overview.fetchedAt) })}</span>
                </p>
              )}

              <ClassNotes notes={overview.notes} files={overview.files} profile={profile} />

              <section className="class-section">
                <h4>{t("TASKS")}</h4>
                {classTasks.length === 0 ? (
                  <p className="class-empty">{t("No assessment tasks for this class.")}</p>
                ) : (
                  <div className="class-task-list">
                    {classTasks.map((task) => (
                      <div className="class-task-row" key={task.id}>
                        <span className="class-task-copy">
                          <strong>{task.name}</strong>
                          <small>
                            {task.type ? `${task.type} · ` : ""}
                            {t("Due {when}", {
                              when: formatDueLabel(parseDaymapDate(task.dueDate)),
                            })}
                          </small>
                        </span>
                        <span
                          className={
                            taskIsComplete(task) ? "class-task-status done" : "class-task-status"
                          }
                        >
                          {taskShortStatus(task, overdueSettings)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function AttendanceStat({ attendance }: { attendance: ClassAttendance }) {
  const percentage = attendance.percentage ?? 0;
  const tint = percentage >= 90 ? "#219c66" : percentage >= 75 ? "#eb8c21" : "#d94047";
  const detail = [
    t("{attended} of {marked} lessons attended", {
      attended: formatNumber(attendance.attended),
      marked: formatNumber(attendance.marked),
    }),
  ];
  if (attendance.absent > 0) {
    detail.push(t("{count} absent", { count: formatNumber(attendance.absent) }));
  }
  if (attendance.excused > 0) {
    detail.push(t("{count} excused", { count: formatNumber(attendance.excused) }));
  }
  return (
    <div className="class-attendance" title={detail.join(" · ")}>
      <strong style={{ color: tint }}>{formatNumber(percentage)}%</strong>
      <small>{t("attendance")}</small>
    </div>
  );
}

function ClassNotes({
  notes,
  files,
  profile,
}: {
  notes: ClassNote[];
  files: ClassFile[];
  profile: LocalProfile;
}) {
  // The newest note is the one the class opens on: it starts expanded, so its
  // text and the files uploaded with it are visible without a click.
  const latest = notes[0] ?? null;
  const [open, setOpen] = useState<number | null>(latest?.noteId ?? null);
  const [bodies, setBodies] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [showOther, setShowOther] = useState(false);
  const requested = useRef<Set<number>>(new Set());
  const today = isoDate(new Date());

  const loadBody = useCallback(async (note: ClassNote) => {
    if (requested.current.has(note.noteId)) return;
    requested.current.add(note.noteId);
    setBusyId(note.noteId);
    try {
      const html = await invoke<string>("load_class_note", { noteId: note.noteId });
      setBodies((current) => ({
        ...current,
        [note.noteId]: stripHtml(html, 4000) || t("This class note is empty."),
      }));
    } catch (cause) {
      requested.current.delete(note.noteId);
      setErrors((current) => ({ ...current, [note.noteId]: errorText(cause) }));
    } finally {
      setBusyId(null);
    }
  }, []);

  useEffect(() => {
    if (latest) void loadBody(latest);
  }, [latest, loadBody]);

  const toggle = (note: ClassNote) => {
    if (open === note.noteId) {
      setOpen(null);
      return;
    }
    setOpen(note.noteId);
    void loadBody(note);
  };

  const noteCard = (note: ClassNote) => {
    const expanded = open === note.noteId;
    const isToday = note.date === today;
    const date = parseDaymapDate(note.date);
    const lessonFiles = files.filter((entry) => entry.eventId === note.eventId);
    const meta = [
      isToday ? null : date ? formatShortDate(date) : null,
      note.period || null,
      note.category || null,
    ]
      .filter(Boolean)
      .join(" · ");
    return (
      <div
        className={`class-note-card ${expanded ? "open" : ""}`}
        key={`${note.noteId}-${note.eventId}`}
      >
        <button
          type="button"
          className="class-note-head"
          onClick={() => void toggle(note)}
          aria-expanded={expanded}
        >
          <span className="class-note-copy">
            <strong>{note.title}</strong>
            {meta && <small>{meta}</small>}
          </span>
          {lessonFiles.length > 0 && (
            <span className="class-note-files-count">
              {t("{count} files", { count: lessonFiles.length })}
            </span>
          )}
          <Icon name={expanded ? "left" : "right"} size={14} />
        </button>
        {expanded ? (
          <>
            <div className="class-note-body">
              {busyId === note.noteId ? (
                <span className="class-note-loading">
                  <span className="spinner" />
                  {t("Loading note…")}
                </span>
              ) : errors[note.noteId] ? (
                <span className="danger-text">{errors[note.noteId]}</span>
              ) : (
                <p>{bodies[note.noteId] ?? note.preview ?? ""}</p>
              )}
            </div>
            {lessonFiles.length > 0 && (
              <div className="class-note-files">
                <ClassFileList files={lessonFiles} profile={profile} />
              </div>
            )}
          </>
        ) : (
          isToday &&
          note.preview && <p className="class-note-preview">{note.preview}</p>
        )}
      </div>
    );
  };

  // Older notes keep their own files, and files from a lesson without a note
  // collect at the end of the same list.
  const otherNotes = notes.slice(1);
  const notedEvents = new Set(notes.map((note) => note.eventId));
  const otherFiles = files.filter((entry) => !notedEvents.has(entry.eventId));
  const otherCount = otherNotes.length + otherFiles.length;

  return (
    <section className="class-section">
      <h4>{t("CLASS NOTES")}</h4>
      {!latest && otherCount === 0 && (
        <p className="class-empty">
          {t("No class notes or files for this class in the last few weeks.")}
        </p>
      )}
      {latest && noteCard(latest)}
      {latest && otherCount > 0 && (
        <button
          type="button"
          className="class-notes-toggle"
          onClick={() => setShowOther((current) => !current)}
          aria-expanded={showOther}
        >
          {showOther
            ? t("Hide other notes and files")
            : t("Other notes and files ({count})", {
                count: formatNumber(otherCount),
              })}
        </button>
      )}
      {(showOther || !latest) && (
        <>
          {otherNotes.length > 0 && (
            <div className="class-note-list">{otherNotes.map(noteCard)}</div>
          )}
          {otherFiles.length > 0 && (
            <div className="class-other-files">
              <span className="class-file-label">{t("OTHER FILES")}</span>
              <ClassFileList files={otherFiles} profile={profile} />
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ClassFileList({
  files,
  profile,
}: {
  files: ClassFile[];
  profile: LocalProfile;
}) {
  const [downloading, setDownloading] = useState<number | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const download = async (file: AssignmentFile) => {
    if (file.id == null) return;
    setError(null);
    setSaved(null);
    try {
      const destination = await saveDialog({ defaultPath: file.name, title: t("Save file") });
      if (!destination) return;
      setDownloading(file.id);
      const saved = await invoke<string>("download_assignment_file", {
        fileId: file.id,
        destination,
      });
      setSaved(fileNameFromPath(saved) || file.name);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setDownloading(null);
    }
  };

  return (
    <>
      <div className="class-file-list">
        {files.map((entry) => {
          const file = entry.file;
          const date = parseDaymapDate(entry.date);
          const meta = [date ? formatShortDate(date) : null, entry.period || null]
            .filter(Boolean)
            .join(" · ");
          const busy = downloading != null && downloading === file.id;
          return (
            <div
              className="class-file-row"
              key={`${entry.eventId}-${file.id ?? file.name}`}
            >
              <span className="class-file-copy">
                <strong>
                  <FileTypeBadge
                    name={file.name}
                    fileId={file.id}
                    extension={file.extension}
                    profile={profile}
                  />
                  {file.name}
                </strong>
                {meta && <small>{meta}</small>}
              </span>
              {file.id != null ? (
                <button
                  type="button"
                  className="link-button class-file-action"
                  onClick={() => void download(file)}
                  disabled={busy}
                >
                  {busy ? t("Saving…") : t("Download")}
                </button>
              ) : file.externalUrl ? (
                <button
                  type="button"
                  className="link-button class-file-action"
                  onClick={() =>
                    void invoke("open_external", { url: file.externalUrl ?? "" })
                  }
                >
                  {t("Open")}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      {saved && (
        <p className="class-file-note">
          {t("Saved {name}", { name: saved })}
        </p>
      )}
      {error && <p className="class-file-note danger-text">{error}</p>}
    </>
  );
}

function ClassFact({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="class-fact">
      <span>{label}</span>
      <strong>{value?.trim() || "—"}</strong>
    </div>
  );
}

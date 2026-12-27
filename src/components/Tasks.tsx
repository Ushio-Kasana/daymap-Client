import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import { open as openDialog, save as saveDialog } from "@tauri-apps/plugin-dialog";
import { errorText, fileNameFromPath, invoke, isTauri, openExternal } from "../api";
import { formatNumber, t } from "../i18n";
import {
  formatDueLabel,
  formatFullStamp,
  parseDaymapDate,
  sameDay,
  startOfDay,
  addDays,
  normalizeClassLabel,
  taskHasOverdueOverride,
  taskIsClassMuted,
  taskIsComplete,
  taskIsOverdue,
  taskShortStatus,
} from "../dates";
import { Icon } from "../icons";
import {
  classIconFor,
  classNameFor,
  taskTint,
  teacherDisplayName,
  withTaskColour,
} from "../localProfile";
import type {
  AssessmentTask,
  AssignmentBundle,
  AssignmentFile,
  AssignmentResult,
  ClassTarget,
  Dashboard,
  LocalProfile,
  OverdueSettings,
  TaskFilterId,
  TaskGrouping,
  TaskSort,
} from "../types";
import { useNarrowScreen } from "../useNarrowScreen";
import type { OverviewOpen } from "./Overview";
import { ColourSwatches } from "./ColourSwatches";
import { FileTypeBadge } from "./FileTypeBadge";

type TaskFilter = TaskFilterId;

const SORTS: Array<{ id: TaskSort; label: string }> = [
  { id: "due", label: "Due date" },
  { id: "class", label: "Class" },
  { id: "name", label: "Name" },
];

const GROUPS: Array<{ id: TaskGrouping; label: string }> = [
  { id: "date", label: "Date" },
  { id: "class", label: "Class" },
];

const FILTERS: Array<{ id: TaskFilter; label: string }> = [
  { id: "upcoming", label: "Upcoming" },
  { id: "overdue", label: "Overdue" },
  { id: "completed", label: "Completed" },
  { id: "all", label: "All" },
];

interface TaskGroup {
  id: string;
  title: string;
  /// Set when the title is interface text that should follow the language.
  titleKey?: string;
  tasks: AssessmentTask[];
}

export function Tasks({
  dashboard,
  focus,
  obtaining,
  overdueSettings,
  onOverdueSettingsChange,
  onOpenClass,
  profile,
  onProfileChange,
}: {
  dashboard: Dashboard;
  /// A summary card or an Overview row asking for a filter or one task.
  focus?: OverviewOpen | null;
  obtaining: boolean;
  overdueSettings: OverdueSettings;
  onOverdueSettingsChange: (settings: OverdueSettings) => void;
  onOpenClass?: (target: ClassTarget) => void;
  profile: LocalProfile;
  onProfileChange: (profile: LocalProfile) => void;
}) {
  const [filter, setFilter] = useState<TaskFilter>(
    profile.taskSaveView ? profile.taskFilter : "upcoming",
  );
  const [sort, setSort] = useState<TaskSort>(
    profile.taskSaveView ? profile.taskSort : "due",
  );
  const [grouping, setGrouping] = useState<TaskGrouping>(
    profile.taskSaveView ? profile.taskGrouping : "date",
  );
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const narrow = useNarrowScreen();

  // Overview links straight into a filter, or into one task from "Up next".
  // "All" is used for a single task so it is in the list whatever the tab.
  useEffect(() => {
    if (!focus) return;
    if (focus.kind === "tasks") {
      setFilter(focus.filter);
    } else if (focus.kind === "task") {
      setFilter("all");
      setSelectedId(focus.id);
    }
  }, [focus]);

  // Only write the view back when the user asked for it to be remembered.
  useEffect(() => {
    if (!profile.taskSaveView) return;
    if (
      profile.taskFilter === filter &&
      profile.taskSort === sort &&
      profile.taskGrouping === grouping
    ) {
      return;
    }
    onProfileChange({
      ...profile,
      taskFilter: filter,
      taskSort: sort,
      taskGrouping: grouping,
    });
  }, [filter, sort, grouping, profile.taskSaveView]);

  const filtered = useMemo(
    () => filterTasks(dashboard.tasks, filter, query, overdueSettings),
    [dashboard.tasks, filter, query, overdueSettings],
  );
  const groups = useMemo(
    () => groupTasks(filtered, filter, overdueSettings, grouping, sort, profile),
    [filtered, filter, overdueSettings, grouping, sort, profile],
  );

  // On a phone the list and the task are separate screens, so nothing is
  // opened until the user taps a task.
  useEffect(() => {
    if (narrow) {
      if (selectedId !== null && !filtered.some((task) => task.id === selectedId)) {
        setSelectedId(null);
      }
      return;
    }
    if (selectedId !== null && filtered.some((task) => task.id === selectedId)) return;
    setSelectedId(filtered[0]?.id ?? null);
  }, [filtered, selectedId, narrow]);

  const selected = dashboard.tasks.find((task) => task.id === selectedId) ?? null;

  return (
    <div className={`tasks-layout ${selected ? "show-detail" : ""}`}>
      <section className="task-list-panel">
        <div className="task-controls">
          {/* On a phone the page title lives here, centred, so it scrolls away
              with the list. Search opens from the button beside it rather than
              occupying the page with a field nobody asked for. */}
          {narrow && (
            <div className="phone-title-row">
              <h2 className="phone-page-title">{t("Tasks")}</h2>
              <button
                type="button"
                className="phone-search-toggle"
                onClick={() => {
                  if (searchOpen) {
                    setSearchOpen(false);
                    setQuery("");
                  } else {
                    setSearchOpen(true);
                  }
                }}
                aria-label={searchOpen ? t("Close search") : t("Search tasks")}
                aria-expanded={searchOpen}
              >
                <Icon name={searchOpen ? "close" : "search"} size={16} />
              </button>
            </div>
          )}
          <div
            className="segmented"
            role="tablist"
            aria-label={t("Task filter")}
            style={{ "--segments": FILTERS.length } as CSSProperties}
          >
            <span
              className="segment-thumb"
              aria-hidden="true"
              style={
                {
                  "--segment-index": Math.max(
                    0,
                    FILTERS.findIndex((item) => item.id === filter),
                  ),
                } as CSSProperties
              }
            />
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                className={`segment ${filter === item.id ? "active" : ""}`}
                onClick={() => setFilter(item.id)}
              >
                {t(item.label)}
              </button>
            ))}
          </div>
          {(!narrow || searchOpen) && (
          <div className="search-field">
            <Icon name="search" size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("Search tasks, classes or teachers")}
              aria-label={t("Search tasks")}
              autoFocus={narrow && searchOpen}
            />
            {query && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setQuery("")}
                aria-label={t("Clear search")}
              >
                <Icon name="close" size={13} />
              </button>
            )}
          </div>
          )}
          <div className="task-view-row">
            <label className="task-view-field">
              <span>{t("Sort")}</span>
              <select
                className="task-select"
                value={sort}
                onChange={(event) => setSort(event.target.value as TaskSort)}
                aria-label={t("Sort tasks")}
              >
                {SORTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {t(item.label)}
                  </option>
                ))}
              </select>
            </label>
            <label className="task-view-field">
              <span>{t("Group by")}</span>
              <select
                className="task-select"
                value={grouping}
                onChange={(event) => setGrouping(event.target.value as TaskGrouping)}
                aria-label={t("Group tasks")}
              >
                {GROUPS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {t(item.label)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="task-list-scroll" key={filter}>
          {filtered.length === 0 ? (
            <div className="empty-state small">
              <Icon name="tasks" size={30} />
              <strong>
                {obtaining
                  ? t("Obtaining tasks…")
                  : filter === "completed"
                    ? t("Nothing completed yet")
                    : t("No tasks here")}
              </strong>
              <span>
                {obtaining
                  ? t("Daymap is still loading your assessment tasks.")
                  : filter === "completed"
                    ? t("Submitted and graded tasks will appear here.")
                    : t("Tasks from Daymap will appear here after a refresh.")}
              </span>
            </div>
          ) : (
            groups.map((group) => (
              <div className="task-group" key={group.id}>
                <h4>{group.titleKey ? t(group.titleKey) : group.title}</h4>
                {group.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    className={`task-list-row ${selectedId === task.id ? "selected" : ""}`}
                    onClick={() => setSelectedId(task.id)}
                  >
                    <span
                      className="task-list-stripe"
                      style={{ background: taskTint(profile, task) }}
                    />
                    <span className="task-list-copy">
                      <strong>{task.name}</strong>
                      <small>
                        {(() => {
                          const icon = classIconFor(profile, task.className, task.classCode);
                          return icon ? <span className="class-icon">{icon}</span> : null;
                        })()}
                        {classNameFor(profile, task.className, task.classCode) || t("Assessment")}
                        {task.type ? ` · ${task.type}` : ""}
                      </small>
                    </span>
                    <span className="task-list-due">
                      <span className={taskIsOverdue(task, overdueSettings) ? "danger-text" : ""}>
                        {formatDueLabel(parseDaymapDate(task.dueDate))}
                      </span>
                      {taskIsComplete(task) ? (
                        <span className="completed-mark">
                          <Icon name="tasks" size={12} />
                        </span>
                      ) : taskIsOverdue(task, overdueSettings) ? (
                                                  <small className="danger-text">{t("Overdue")}</small>
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="task-detail-panel">
        {selected && (
          <button
            type="button"
            className="mobile-back"
            onClick={() => setSelectedId(null)}
          >
            <Icon name="left" size={15} />
            <span>{t("All tasks")}</span>
          </button>
        )}
        {selected ? (
          <TaskDetail
            task={selected}
            schoolCode={dashboard.user.schoolCode}
            overdueSettings={overdueSettings}
            onOverdueSettingsChange={onOverdueSettingsChange}
            onOpenClass={onOpenClass}
            profile={profile}
            onProfileChange={onProfileChange}
          />
        ) : (
          <div className="empty-state">
            <Icon name="book" size={38} />
            <strong>{t("Select a task")}</strong>
            <span>{t("Choose an assessment task to see its class, teacher, due date and status.")}</span>
          </div>
        )}
      </section>
    </div>
  );
}

function TaskDetail({
  task,
  schoolCode,
  overdueSettings,
  onOverdueSettingsChange,
  onOpenClass,
  profile,
  onProfileChange,
}: {
  task: AssessmentTask;
  schoolCode?: string | null;
  overdueSettings: OverdueSettings;
  onOverdueSettingsChange: (settings: OverdueSettings) => void;
  onOpenClass?: (target: ClassTarget) => void;
  profile: LocalProfile;
  onProfileChange: (profile: LocalProfile) => void;
}) {
  const overdue = taskIsOverdue(task, overdueSettings);
  const complete = taskIsComplete(task);
  const className = task.className?.trim() || task.classCode?.trim() || "";
  const classLabel = classNameFor(profile, task.className, task.classCode);
  const classIcon = classIconFor(profile, task.className, task.classCode);
  const teacherLabel = teacherDisplayName(profile, task.teacherName);
  const mutedClass = taskIsClassMuted(task, overdueSettings);
  const locallyNotOverdue = taskHasOverdueOverride(task, overdueSettings);
  const statusTint = overdue ? "var(--danger)" : complete ? "var(--success)" : "var(--accent)";
  const code = (schoolCode ?? "").toLowerCase();
  const daymapUrl = code
    ? `https://${code}.daymap.net/daymap/student/assignment.aspx?d=1&TaskID=${task.id}`
    : "";

  const desktop = isTauri();
  const [assignment, setAssignment] = useState<AssignmentBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!desktop) return;
    setLoading(true);
    setLoadError(null);
    let hadCached = false;
    try {
      const cached = await invoke<AssignmentBundle | null>("cached_assignment", {
        taskId: task.id,
      }).catch(() => null);
      if (cached) {
        hadCached = true;
        setAssignment(cached);
      }
      const bundle = await invoke<AssignmentBundle>("load_assignment", { taskId: task.id });
      setAssignment(bundle);
    } catch (cause) {
      if (!hadCached) setLoadError(errorText(cause));
    } finally {
      setLoading(false);
    }
  }, [desktop, task.id]);

  useEffect(() => {
    setAssignment(null);
    setActionError(null);
    setActionMessage(null);
    void load();
  }, [load]);

  const upload = async () => {
    setActionError(null);
    setActionMessage(null);
    try {
      const selected = await openDialog({
        multiple: false,
        directory: false,
        title: t("Choose a file to upload"),
      });
      const path = Array.isArray(selected) ? selected[0] : selected;
      if (!path) return;
      setUploading(true);
      await invoke("upload_assignment_file", { taskId: task.id, path });
      await load();
      setActionMessage(t("Uploaded {name}", { name: fileNameFromPath(path) }));
    } catch (cause) {
      setActionError(errorText(cause));
    } finally {
      setUploading(false);
    }
  };

  const download = async (file: AssignmentFile) => {
    if (file.externalUrl) {
      void openExternal(file.externalUrl);
      return;
    }
    if (file.id == null) return;
    setActionError(null);
    setActionMessage(null);
    try {
      const destination = await saveDialog({ defaultPath: file.name, title: t("Save file") });
      if (!destination) return;
      setDownloadingId(file.id);
      const saved = await invoke<string>("download_assignment_file", {
        fileId: file.id,
        destination,
      });
      setActionMessage(t("Saved {name}", { name: fileNameFromPath(saved) || file.name }));
    } catch (cause) {
      setActionError(errorText(cause));
    } finally {
      setDownloadingId(null);
    }
  };

  const setOverdueOverride = (hidden: boolean) => {
    const ids = new Set(overdueSettings.notOverdueTaskIds);
    if (hidden) ids.add(task.id);
    else ids.delete(task.id);
    onOverdueSettingsChange({
      ...overdueSettings,
      notOverdueTaskIds: [...ids],
    });
  };

  const muteClass = () => {
    if (!className || mutedClass) return;
    onOverdueSettingsChange({
      ...overdueSettings,
      mutedClasses: [...overdueSettings.mutedClasses, className],
    });
  };

  const unmuteClass = () => {
    const labels = [task.className, task.classCode]
      .map(normalizeClassLabel)
      .filter(Boolean);
    onOverdueSettingsChange({
      ...overdueSettings,
      mutedClasses: overdueSettings.mutedClasses.filter(
        (value) => !labels.includes(normalizeClassLabel(value)),
      ),
    });
  };

  const description = plainText(assignment?.detail.description);
  const result = assignment?.result ?? null;
  const releasedMark =
    result && (result.mark != null || result.grade)
      ? [
          result.grade,
          result.mark != null
            ? `${formatMark(result.mark)}${
                result.maxMark != null ? `/${formatMark(result.maxMark)}` : ""
              }`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : null;

  return (
    <div className="task-detail">
      <div className="detail-badges">
        {onOpenClass && (task.className || task.classCode) ? (
          <button
            type="button"
            className="pill outline pill-button"
            style={{ color: taskTint(profile, task) }}
            title={t("Open {name}", { name: classLabel })}
            onClick={() =>
              onOpenClass({ className: task.className, classCode: task.classCode })
            }
          >
            {classIcon && <span className="class-icon">{classIcon}</span>}
            {classLabel.toUpperCase()}
          </button>
        ) : (
          (task.className || task.classCode) && (
            <span className="pill outline" style={{ color: taskTint(profile, task) }}>
              {classIcon && <span className="class-icon">{classIcon}</span>}
              {classLabel.toUpperCase()}
            </span>
          )
        )}
        {task.type && <span className="pill outline muted">{task.type.toUpperCase()}</span>}
      </div>

      <h2>{task.name}</h2>

      <div className="status-box" style={{ borderColor: `${statusTint}55`, background: `${statusTint}14` }}>
        <Icon name={overdue ? "warning" : complete ? "tasks" : "clock"} size={16} />
        <span style={{ color: statusTint }}>{taskShortStatus(task, overdueSettings)}</span>
        {releasedMark ? (
          <small>{releasedMark}</small>
        ) : (
          task.maxMark != null &&
          task.maxMark > 0 &&
          task.graded && (
            <small>
              {t("{count} marks available", {
                count: formatNumber(Math.round(task.maxMark)),
              })}
            </small>
          )
        )}
      </div>

      {task.overdue && !overdue && (
        <div className="notice-line muted">
          <Icon name="info" size={13} />
          <span>
            {locallyNotOverdue
              ? t("You marked this task as not overdue on this computer.")
              : t("Overdue is muted for {class} on this computer.", {
                  class: classLabel || t("this class"),
                })}
          </span>
        </div>
      )}

      <div className="detail-grid">
        <DetailRow label={t("Due")} value={formatDueLabel(parseDaymapDate(task.dueDate))} danger={overdue} />
        <DetailRow
          label={t("Set date")}
          value={task.setDate ? formatDueLabel(parseDaymapDate(task.setDate)) : "—"}
        />
        <DetailRow label={t("Class")} value={classLabel || "—"} />
        <DetailRow label={t("Teacher")} value={teacherLabel || "—"} />
        {(task.workReceived || assignment?.workReceived) && (
          <DetailRow
            label={t("Work received")}
            value={formatFullStamp(
              parseDaymapDate(task.workReceived ?? assignment?.workReceived ?? null),
            )}
          />
        )}
      </div>

      {task.status && !(task.overdue && !overdue) && (
        <div className="daymap-status">
          <h4>{t("DAYMAP STATUS")}</h4>
          <p>{task.status}</p>
        </div>
      )}

      {desktop && loading && assignment === null && (
        <div className="detail-card assignment-loading">
          <span className="spinner" />
          <span>{t("Obtaining assignment…")}</span>
        </div>
      )}

      {loadError && (
        <div className="notice-line error">
          <Icon name="warning" size={13} />
          <span>{loadError}</span>
        </div>
      )}

      {description && (
        <section className="detail-card assignment-body">
          <h4>{t("DESCRIPTION")}</h4>
          <p>{description}</p>
        </section>
      )}

      {assignment && assignment.resources.length > 0 && (
        <FileCard
          title={t("RESOURCES")}
          files={assignment.resources}
          busyId={downloadingId}
          profile={profile}
          onAction={(file) => void download(file)}
        />
      )}

      {assignment && (
        <section className="detail-card">
          <header className="file-card-head">
            <h4>{t("YOUR WORK")}</h4>
            {assignment.detail.studentCanUpload && desktop && (
              <button
                type="button"
                className="secondary-button compact"
                onClick={() => void upload()}
                disabled={uploading}
              >
                <Icon name="external" size={12} />
                <span>{uploading ? t("Uploading…") : t("Upload")}</span>
              </button>
            )}
          </header>
          {assignment.work.length === 0 ? (
            <p className="assignment-empty">{t("No work uploaded")}</p>
          ) : (
            <FileList
              files={assignment.work}
              busyId={downloadingId}
              profile={profile}
              onAction={(file) => void download(file)}
            />
          )}
        </section>
      )}

      {assignment && (assignment.results ?? []).length > 0 && (
        <FileCard
          title={t("RESULTS")}
          files={assignment.results ?? []}
          busyId={downloadingId}
          profile={profile}
          onAction={(file) => void download(file)}
        />
      )}

      {assignment && (result || assignment.detail.graded) && (
        <ResultCard result={result ?? {}} graded={assignment.detail.graded} />
      )}

      {actionError && (
        <div className="notice-line error">
          <Icon name="warning" size={13} />
          <span>{actionError}</span>
        </div>
      )}
      {actionMessage && (
        <div className="notice-line success">
          <Icon name="tasks" size={13} />
          <span>{actionMessage}</span>
        </div>
      )}

      <div className="task-colour-row">
        <span>{t("Assignment colour")}</span>
        <ColourSwatches
          label={t("Colour for {name}", { name: task.name })}
          value={profile.taskColours?.[String(task.id)] ?? ""}
          onPick={(colour) =>
            onProfileChange(withTaskColour(profile, task.id, colour))
          }
        />
      </div>

      <div className="detail-actions">
        {task.overdue && (
          <button
            type="button"
            className="secondary-button"
            onClick={() => setOverdueOverride(!locallyNotOverdue)}
          >
            <Icon name={locallyNotOverdue ? "refresh" : "check"} size={15} />
            <span>{locallyNotOverdue ? t("Restore overdue") : t("Mark as not overdue")}</span>
          </button>
        )}
        {className && (
          <button
            type="button"
            className="secondary-button"
            onClick={mutedClass ? unmuteClass : muteClass}
          >
            <Icon name={mutedClass ? "refresh" : "warning"} size={15} />
            <span>{mutedClass ? t("Unmute class") : t("Mute class")}</span>
          </button>
        )}
        <button
          type="button"
          className="secondary-button"
          disabled={!daymapUrl}
          onClick={() => void openExternal(daymapUrl)}
        >
          <Icon name="external" size={15} />
          <span>{t("Open in Daymap")}</span>
        </button>
      </div>
    </div>
  );
}

/// The released mark and the plagiarism check sit together, since both belong
/// to the finished submission.
function ResultCard({ result, graded }: { result: AssignmentResult; graded: boolean }) {
  const mark = result.mark ?? null;
  const max = result.maxMark ?? null;
  const grade = result.grade?.trim() || null;
  const similarity = result.similarity != null ? Math.round(result.similarity) : null;
  const reportUrl = result.reportUrl?.trim() || null;

  // Daymap marks a task as graded before the mark is released and reports the
  // missing mark as -1, so say it isn't out yet instead of showing a mark.
  if (mark == null && !grade && !graded && similarity == null && !reportUrl) return null;

  return (
    <section className="detail-card assignment-result">
      <header className="file-card-head">
        <h4>{t("RESULT")}</h4>
        {grade && <span className="pill outline">{grade}</span>}
      </header>
      <div className="result-grid">
        <div className="result-stat">
          <span>{t("Mark")}</span>
          <strong>
            {mark != null
              ? `${formatMark(mark)}${max != null ? ` / ${formatMark(max)}` : ""}`
              : (grade ?? (
                  <span className="result-muted">{t("Not released yet")}</span>
                ))}
          </strong>
        </div>
        <div className="result-stat">
          <span>{t("Plagiarism check")}</span>
          {similarity != null ? (
            <strong>{t("{value}% similar", { value: formatNumber(similarity) })}</strong>
          ) : (
            <strong className="result-muted">{t("Not reported")}</strong>
          )}
        </div>
      </div>
      {reportUrl && (
        <button
          type="button"
          className="secondary-button compact result-report-button"
          onClick={() => void openExternal(reportUrl)}
        >
          <Icon name="external" size={12} />
          <span>{t("Open similarity report")}</span>
        </button>
      )}
      {similarity != null && !reportUrl && (
        <p className="result-note">{t("Daymap didn't include a link to the full report.")}</p>
      )}
    </section>
  );
}

function formatMark(value: number): string {
  return formatNumber(value, {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
    maximumFractionDigits: Number.isInteger(value) ? 0 : 1,
  });
}

function FileCard({
  title,
  files,
  busyId,
  profile,
  onAction,
}: {
  title: string;
  files: AssignmentFile[];
  busyId: number | null;
  profile: LocalProfile;
  onAction: (file: AssignmentFile) => void;
}) {
  return (
    <section className="detail-card">
      <header className="file-card-head">
        <h4>{title}</h4>
      </header>
      <FileList files={files} busyId={busyId} profile={profile} onAction={onAction} />
    </section>
  );
}

function FileList({
  files,
  busyId,
  profile,
  onAction,
}: {
  files: AssignmentFile[];
  busyId: number | null;
  profile: LocalProfile;
  onAction: (file: AssignmentFile) => void;
}) {
  return (
    <div className="file-list">
      {files.map((file, index) => (
        <div className="file-row" key={`${file.id ?? file.name}-${index}`}>
          <FileTypeBadge
            name={file.name}
            fileId={file.id}
            extension={file.extension}
            profile={profile}
          />
          <span className="file-copy">
            <span className="file-name">{file.name}</span>
            {file.description ? (
              <small className="file-meta">{plainText(file.description)}</small>
            ) : file.modified ? (
              <small className="file-meta">
                {t("Modified {when}", {
                  when: formatFullStamp(parseDaymapDate(file.modified)),
                })}
              </small>
            ) : null}
          </span>
          <button
            type="button"
            className="secondary-button compact"
            disabled={busyId === file.id}
            onClick={() => onAction(file)}
          >
            {file.externalUrl
              ? t("Open")
              : busyId === file.id
                ? t("Saving…")
                : t("Download")}
          </button>
        </div>
      ))}
    </div>
  );
}

function DetailRow({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong className={danger ? "danger-text" : ""}>{value}</strong>
    </div>
  );
}

function plainText(value?: string | null): string {
  if (!value) return "";
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function filterTasks(
  tasks: AssessmentTask[],
  filter: TaskFilter,
  query: string,
  settings: OverdueSettings,
): AssessmentTask[] {
  let base: AssessmentTask[];
  switch (filter) {
    case "upcoming":
      base = tasks.filter(
        (task) =>
          !taskIsComplete(task) &&
          !task.overdue &&
          !taskIsOverdue(task, settings),
      );
      break;
    case "overdue":
      base = tasks.filter((task) => taskIsOverdue(task, settings));
      break;
    case "completed":
      base = tasks.filter(taskIsComplete);
      break;
    default:
      base = tasks;
  }

  const term = query.trim().toLowerCase();
  if (!term) return base;
  // A search looks through every task, not only the ones the chosen filter is
  // showing: typing a class name should find its tasks whatever the tab says.
  return tasks.filter((task) =>
    [task.name, task.className, task.teacherName]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(term)),
  );
}

function sortTasks(tasks: AssessmentTask[], sort: TaskSort): AssessmentTask[] {
  const list = [...tasks];
  if (sort === "class") {
    return list.sort((left, right) =>
      (left.className ?? "").localeCompare(right.className ?? ""),
    );
  }
  if (sort === "name") {
    return list.sort((left, right) => left.name.localeCompare(right.name));
  }
  return list.sort(
    (left, right) =>
      (parseDaymapDate(left.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER) -
      (parseDaymapDate(right.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER),
  );
}

function groupTasks(
  tasks: AssessmentTask[],
  filter: TaskFilter,
  settings: OverdueSettings,
  grouping: TaskGrouping,
  sort: TaskSort,
  profile: LocalProfile,
): TaskGroup[] {
  if (grouping === "class") {
    const groups = new Map<string, AssessmentTask[]>();
    for (const task of sortTasks(tasks, sort)) {
      const label =
        classNameFor(profile, task.className, task.classCode) || "Other";
      const existing = groups.get(label);
      if (existing) existing.push(task);
      else groups.set(label, [task]);
    }
    return [...groups.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([title, values]) => ({
        id: `class:${title}`,
        title,
        titleKey: title === "Other" ? "Other" : undefined,
        tasks: values,
      }));
  }

  if (filter === "completed") {
    const sorted =
      sort === "due"
        ? [...tasks].sort(
            (left, right) =>
              (parseDaymapDate(right.dueDate)?.getTime() ?? 0) -
              (parseDaymapDate(left.dueDate)?.getTime() ?? 0),
          )
        : sortTasks(tasks, sort);
    return sorted.length
      ? [{ id: "done", title: "Completed", titleKey: "Completed", tasks: sorted }]
      : [];
  }

  const overdue: AssessmentTask[] = [];
  const cleared: AssessmentTask[] = [];
  const today: AssessmentTask[] = [];
  const tomorrow: AssessmentTask[] = [];
  const week: AssessmentTask[] = [];
  const later: AssessmentTask[] = [];
  const none: AssessmentTask[] = [];
  const now = new Date();
  const weekEnd = addDays(startOfDay(now), 7);

  for (const task of tasks) {
    if (taskIsOverdue(task, settings)) {
      overdue.push(task);
      continue;
    }
    if (task.overdue) {
      cleared.push(task);
      continue;
    }
    const due = parseDaymapDate(task.dueDate);
    if (!due) {
      none.push(task);
    } else if (sameDay(due, now)) {
      today.push(task);
    } else if (sameDay(due, addDays(now, 1))) {
      tomorrow.push(task);
    } else if (due < weekEnd) {
      week.push(task);
    } else {
      later.push(task);
    }
  }

  const buckets: Array<[string, AssessmentTask[]]> = [
    ["Overdue", overdue],
    ["Not overdue", cleared],
    ["Today", today],
    ["Tomorrow", tomorrow],
    ["This week", week],
    ["Later", later],
    ["No due date", none],
  ];

  return buckets
    .filter(([, values]) => values.length > 0)
    .map(([title, values]) => ({
      id: title,
      title,
      titleKey: title,
      tasks: sortTasks(values, sort),
    }));
}

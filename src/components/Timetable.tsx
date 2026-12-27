import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { save as saveDialog } from "@tauri-apps/plugin-dialog";
import { errorText, fileNameFromPath, invoke, isTauri, listen, openExternal } from "../api";
import { formatNumber, t } from "../i18n";
import {
  absoluteDaymapUrl,
  addDays,
  attendanceLabel,
  attendanceStatusForLesson,
  attendanceTint,
  extractLinks,
  formatDayNumber,
  formatShortDate,
  formatTime,
  formatWeekday,
  isoDate,
  lessonOnDay,
  parseDaymapDate,
  sameDay,
  startOfDay,
  weekOf,
} from "../dates";
import { Icon } from "../icons";
import {
  classIconFor,
  classKey,
  classNameFor,
  classTintFor,
  teacherDisplayName,
  withClassColour,
} from "../localProfile";
import type {
  AssignmentFile,
  ClassTarget,
  Dashboard,
  DiaryItem,
  LocalProfile,
} from "../types";
import { useNarrowScreen } from "../useNarrowScreen";
import { ColourSwatches } from "./ColourSwatches";
import { FileTypeBadge } from "./FileTypeBadge";

type ViewMode = "day" | "week";

function lessonTime(lesson: DiaryItem): number {
  return parseDaymapDate(lesson.start)?.getTime() ?? 0;
}

function weekRangeLabel(week: Date[]): string {
  return `${formatShortDate(week[0])} – ${formatShortDate(week[week.length - 1])}`;
}

function lessonHeading(lesson: DiaryItem): { title: string; room: string | null } {
  const title = lesson.title.trim();
  const explicit = lesson.room?.trim();
  if (explicit) {
    if (title.toLowerCase().endsWith(explicit.toLowerCase())) {
      return {
        title: title.slice(0, title.length - explicit.length).replace(/[\s,–—-]+$/, "").trim(),
        room: explicit,
      };
    }
    return { title, room: explicit };
  }

  // Daymap appends the room to the lesson title when the diary response does
  // not carry a separate room field. Only strip a final code-like token, and
  // only on a full lesson title, so ordinary class names stay untouched.
  const words = title.split(/\s+/);
  const last = words[words.length - 1] ?? "";
  if (
    words.length >= 4 &&
    /^[A-Z][A-Z0-9]{1,5}$/.test(last) &&
    (/[0-9]/.test(last) || last.length >= 4)
  ) {
    return { title: words.slice(0, -1).join(" "), room: last };
  }

  return { title, room: null };
}

interface DownloadState {
  fileId: number;
  name: string;
  downloaded: number;
  total: number | null;
  percent: number | null;
}

interface DownloadProgressEvent {
  fileId: number;
  downloaded: number;
  total: number | null;
}

/** Daymap links can point straight at a stored file; those download in-app. */
function fileIdFromHref(href: string): number | null {
  const match =
    /\/(?:api\/)?files?\/file\/(\d+)/i.exec(href) ?? /[?&]fileId=(\d+)/i.exec(href);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isFinite(id) && id > 0 ? id : null;
}

function LessonMeta({
  lesson,
  profile,
}: {
  lesson: DiaryItem;
  profile: LocalProfile;
}) {
  const { room } = lessonHeading(lesson);
  const teacher = teacherDisplayName(profile, lesson.teacherName);
  return (
    <>
      {room && (
        <span className="lesson-meta">{t("Room: {room}", { room })}</span>
      )}
      {teacher && (
        <span className="lesson-meta">{t("Teacher: {teacher}", { teacher })}</span>
      )}
      {lesson.substituteName?.trim() && (
        <span className="lesson-meta lesson-substitute">
          {t("SUB: {name}", { name: lesson.substituteName })}
        </span>
      )}
    </>
  );
}

interface TimetableProps {
  dashboard: Dashboard;
  demo: boolean;
  onOpenClass?: (target: ClassTarget) => void;
  profile: LocalProfile;
  onProfileChange: (profile: LocalProfile) => void;
  /// Changes when the user presses reload, which is the only reason a week
  /// already saved in this run is fetched again.
  reloadToken?: number;
}

export function Timetable({
  dashboard,
  demo,
  onOpenClass,
  profile,
  onProfileChange,
  reloadToken,
}: TimetableProps) {
  const [day, setDay] = useState(() => startOfDay(new Date()));
  const narrow = useNarrowScreen();
  // Day view is the default; the saved view is used only when the user asked
  // for the last one to be remembered in Appearance.
  const [view, setView] = useState<ViewMode>(
    profile.timetableSaveView ? profile.timetableView : "day",
  );

  useEffect(() => {
    if (!profile.timetableSaveView || profile.timetableView === view) return;
    onProfileChange({ ...profile, timetableView: view });
  }, [view, profile.timetableSaveView]);
  // The dashboard only carries a short diary window, so each week the user
  // opens is fetched on demand and kept for the rest of this visit.
  const [loadedWeeks, setLoadedWeeks] = useState<Record<string, DiaryItem[]>>({});
  const [weekError, setWeekError] = useState<string | null>(null);
  const [weekAttempt, setWeekAttempt] = useState(0);
  const fetchedWeeks = useRef<Set<string>>(new Set());
  const prefetchedPrevious = useRef(false);
  // A reload pressed in the app, or this page's retry, is the only reason a
  // saved week is asked for again.
  const appliedReload = useRef(reloadToken ?? 0);
  const appliedAttempt = useRef(0);
  const canFetchWeeks = isTauri() && !demo;
  const [lessonFiles, setLessonFiles] = useState<Record<number, AssignmentFile[]>>({});
  const [download, setDownload] = useState<DownloadState | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [savedFile, setSavedFile] = useState<{ path: string; name: string } | null>(null);
  const [colourEditorOpen, setColourEditorOpen] = useState(false);

  const selectedWeek = useMemo(() => weekOf(day), [day]);
  const selectedWeekKey = isoDate(selectedWeek[0]);
  const weekOptions = useMemo(() => {
    const monday = selectedWeek[0];
    return Array.from({ length: 5 }, (_, index) =>
      weekOf(addDays(monday, (index - 2) * 7)),
    );
  }, [selectedWeek]);
  const thisWeekStart = weekOf(new Date())[0];

  const diary = useMemo(() => {
    const loaded = loadedWeeks[selectedWeekKey];
    if (!loaded) return dashboard.diary;
    const byId = new Map<number, DiaryItem>();
    for (const lesson of dashboard.diary) byId.set(lesson.id, lesson);
    for (const lesson of loaded) byId.set(lesson.id, lesson);
    return [...byId.values()];
  }, [dashboard.diary, loadedWeeks, selectedWeekKey]);

  // Only real class lessons get a colour; events and free periods keep theirs.
  const lessonClasses = useMemo(() => {
    const classes = new Map<string, string>();
    for (const lesson of diary) {
      if (lesson.type !== 2) continue;
      const name = lesson.title.trim();
      const key = classKey(name);
      if (key && !classes.has(key)) classes.set(key, name);
    }
    return [...classes.entries()]
      .map(([key, name]) => ({ key, name }))
      .sort((left, right) => left.name.localeCompare(right.name));
  }, [diary]);

  useEffect(() => {
    if (!canFetchWeeks) return;
    const force =
      (reloadToken ?? 0) !== appliedReload.current ||
      weekAttempt !== appliedAttempt.current;
    if (force) {
      appliedReload.current = reloadToken ?? 0;
      appliedAttempt.current = weekAttempt;
      fetchedWeeks.current.delete(selectedWeekKey);
    }
    if (fetchedWeeks.current.has(selectedWeekKey)) return;
    fetchedWeeks.current.add(selectedWeekKey);
    let cancelled = false;
    const key = selectedWeekKey;
    const to = isoDate(addDays(selectedWeek[0], 6));

    void (async () => {
      // Paint the saved week first, then replace it with fresh lessons.
      if (!loadedWeeks[key]) {
        try {
          const cached = await invoke<DiaryItem[] | null>("cached_timetable_week", {
            from: key,
          });
          if (!cancelled && cached) {
            setLoadedWeeks((current) =>
              current[key] ? current : { ...current, [key]: cached },
            );
          }
        } catch {
          // The network request below is still the source of truth.
        }
      }

      try {
        const lessons = await invoke<DiaryItem[]>("load_timetable", {
          from: key,
          to,
          refresh: force,
        });
        if (cancelled) return;
        setWeekError(null);
        setLoadedWeeks((current) => ({ ...current, [key]: lessons }));
      } catch (cause) {
        if (!cancelled) setWeekError(errorText(cause));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [canFetchWeeks, loadedWeeks, reloadToken, selectedWeek, selectedWeekKey, weekAttempt]);

  // Ask the backend to fill in the weeks around this one and each past lesson's
  // class overview, so attendance, notes and files are saved before they are
  // opened. It runs in the background, waits for the page to be idle, ignores
  // repeat calls and does nothing while content caching is off.
  useEffect(() => {
    if (!canFetchWeeks) return;
    void invoke("prefetch_timetable").catch(() => {});
  }, [canFetchWeeks]);

  // Cache the week before the selected one once per visit so stepping back is
  // instant and keeps working without a connection.
  useEffect(() => {
    if (!canFetchWeeks || prefetchedPrevious.current) return;
    prefetchedPrevious.current = true;
    const previous = isoDate(addDays(selectedWeek[0], -7));
    let cancelled = false;

    void (async () => {
      try {
        const cached = await invoke<DiaryItem[] | null>("cached_timetable_week", {
          from: previous,
        });
        if (cancelled || cached) return;
        const lessons = await invoke<DiaryItem[]>("load_timetable", {
          from: previous,
          to: isoDate(addDays(selectedWeek[0], -1)),
        });
        if (!cancelled) {
          setLoadedWeeks((current) =>
            current[previous] ? current : { ...current, [previous]: lessons },
          );
        }
      } catch {
        // Best effort; opening that week retries it.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [canFetchWeeks, selectedWeek]);

  const weekDays = useMemo(() => {
    return selectedWeek.filter((date) => {
      if (date.getDay() !== 0 && date.getDay() !== 6) return true;
      return diary.some((lesson) => lessonOnDay(lesson, date));
    });
  }, [diary, selectedWeek]);
  const stripDays = useMemo(() => {
    return selectedWeek.filter((date) => {
      if (weekDays.includes(date)) return true;
      return sameDay(date, day);
    });
  }, [day, selectedWeek, weekDays]);
  const lessons = useMemo(
    () =>
      diary
        .filter((lesson) => lessonOnDay(lesson, day))
        .sort((left, right) => lessonTime(left) - lessonTime(right)),
    [day, diary],
  );

  // Lesson files come from Daymap's file list rather than the lesson text, so
  // they can download here instead of opening a browser. Each lesson is asked
  // once per visit; a lesson without files (or a failed request) stays empty.
  const lessonFileIds = useMemo(
    () =>
      diary
        .filter((lesson) => lessonOnDay(lesson, day) && lesson.type === 2)
        .map((lesson) => lesson.id),
    [day, diary],
  );

  useEffect(() => {
    if (!canFetchWeeks) return;
    const pending = lessonFileIds.filter((id) => !(id in lessonFiles));
    if (pending.length === 0) return;
    let cancelled = false;
    void Promise.all(
      pending.map(async (id) => {
        try {
          const files = await invoke<AssignmentFile[]>("load_lesson_files", {
            eventId: id,
          });
          return [id, files] as const;
        } catch {
          return [id, [] as AssignmentFile[]] as const;
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      setLessonFiles((current) => {
        const next = { ...current };
        for (const [id, files] of entries) next[id] = files;
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [canFetchWeeks, lessonFileIds, lessonFiles]);

  const downloadFile = async (file: AssignmentFile) => {
    if (!isTauri() || file.id == null || download) return;
    setDownloadError(null);
    try {
      const destination = await saveDialog({ defaultPath: file.name, title: t("Save file") });
      if (!destination) return;
      setDownload({
        fileId: file.id,
        name: file.name,
        downloaded: 0,
        total: null,
        percent: null,
      });
      const stop = await listen<DownloadProgressEvent>(
        "assignment-download-progress",
        (event) => {
          if (event.payload.fileId !== file.id) return;
          const total =
            typeof event.payload.total === "number" && event.payload.total > 0
              ? event.payload.total
              : null;
          setDownload((current) =>
            current && current.fileId === file.id
              ? {
                  ...current,
                  downloaded: Math.max(0, event.payload.downloaded || 0),
                  total,
                  percent:
                    total === null
                      ? null
                      : Math.min(
                          100,
                          Math.round((event.payload.downloaded / total) * 100),
                        ),
                }
              : current,
          );
        },
      );
      try {
        const saved = await invoke<string>("download_assignment_file", {
          fileId: file.id,
          destination,
        });
        setSavedFile({ path: saved, name: fileNameFromPath(saved) || file.name });
      } finally {
        stop();
      }
    } catch (cause) {
      setDownloadError(errorText(cause));
    } finally {
      setDownload(null);
    }
  };

  const openSaved = (kind: "file" | "folder") => {
    if (!savedFile) return;
    void invoke(kind === "file" ? "open_downloaded_file" : "open_downloaded_folder", {
      path: savedFile.path,
    }).catch((cause) => {
      setDownloadError(errorText(cause));
      setSavedFile(null);
    });
  };

  const lessonsFor = (date: Date) =>
    diary
      .filter((lesson) => lessonOnDay(lesson, date))
      .sort((left, right) => lessonTime(left) - lessonTime(right));

  const shiftWeek = (weeks: number) => {
    setDay(startOfDay(addDays(day, weeks * 7)));
  };

  const retryWeek = () => {
    fetchedWeeks.current.delete(selectedWeekKey);
    setWeekError(null);
    setWeekAttempt((value) => value + 1);
  };

  const weekReady = !canFetchWeeks || Boolean(loadedWeeks[selectedWeekKey]);
  const weekPending = !weekReady;
  const showLoadError = weekPending && Boolean(weekError);
  const weekLoading = weekPending && !weekError;
  const weekHasLessons = useMemo(
    () => weekDays.some((date) => diary.some((lesson) => lessonOnDay(lesson, date))),
    [diary, weekDays],
  );
  const hasVisibleLessons = view === "week" ? weekHasLessons : lessons.length > 0;

  return (
    <div className="timetable">
      <div className="day-strip">
        {view === "day" ? (
          <div className="day-chips" role="group" aria-label={t("Choose day")}>
            {stripDays.map((date) => {
              const active = sameDay(date, day);
              const today = sameDay(date, new Date());
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  className={`day-chip ${active ? "active" : ""}`}
                  onClick={() => setDay(startOfDay(date))}
                >
                  <span>{today ? t("TODAY") : formatWeekday(date).toUpperCase()}</span>
                  <strong>{formatDayNumber(date)}</strong>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="week-chips" role="group" aria-label={t("Choose week")}>
            {weekOptions.map((week) => {
              const active = sameDay(week[0], selectedWeek[0]);
              const current = sameDay(week[0], thisWeekStart);
              return (
                <button
                  key={week[0].toISOString()}
                  type="button"
                  className={`week-range-chip ${active ? "active" : ""}`}
                  onClick={() => setDay(startOfDay(week[0]))}
                >
                  <span>{current ? t("THIS WEEK") : t("WEEK OF")}</span>
                  <strong>{weekRangeLabel(week)}</strong>
                </button>
              );
            })}
          </div>
        )}
        <div className="timetable-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => shiftWeek(-1)}
            aria-label={t("Previous week")}
            title={t("Previous week")}
          >
            <Icon name="left" size={15} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => shiftWeek(1)}
            aria-label={t("Next week")}
            title={t("Next week")}
          >
            <Icon name="right" size={15} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => setColourEditorOpen(true)}
            aria-label={t("Edit lesson colours")}
            title={t("Edit lesson colours")}
          >
            <Icon name="compose" size={15} />
          </button>
          <div className="view-switch" role="group" aria-label={t("Timetable view")}>
            <button
              type="button"
              className={view === "day" ? "active" : ""}
              aria-pressed={view === "day"}
              onClick={() => setView("day")}
            >
              {t("Day")}
            </button>
            <button
              type="button"
              className={view === "week" ? "active" : ""}
              aria-pressed={view === "week"}
              onClick={() => setView("week")}
            >
              {t("Week")}
            </button>
          </div>
          <button
            type="button"
            className="today-link"
            onClick={() => setDay(startOfDay(new Date()))}
          >
            <Icon name="refresh" size={14} />
            <span>{t("Today")}</span>
          </button>
        </div>
      </div>

      <div className="timetable-divider" />

      {weekError && !showLoadError && (
        <div className="error-banner compact" role="alert">
          <Icon name="warning" size={14} />
          <span>{weekError}</span>
          <button type="button" className="link-button" onClick={retryWeek}>
            {t("Retry")}
          </button>
        </div>
      )}

      {downloadError && (
        <div className="error-banner compact" role="alert">
          <Icon name="warning" size={14} />
          <span>{downloadError}</span>
        </div>
      )}

      {weekLoading && hasVisibleLessons && (
        <div className="timetable-loading-note" role="status" aria-live="polite">
          <span className="spinner" />
          <span>
            {t("Loading the full week of {range}…", {
              range: weekRangeLabel(selectedWeek),
            })}
          </span>
        </div>
      )}

      {showLoadError ? (
        <div className="timetable-empty" role="alert">
          <Icon name="warning" size={38} />
          <strong>{t("Couldn't load this week's timetable")}</strong>
          <span>{weekError}</span>
          <button type="button" className="secondary-button" onClick={retryWeek}>
            {t("Try again")}
          </button>
        </div>
      ) : weekLoading && !hasVisibleLessons ? (
        <div className="timetable-empty" role="status" aria-live="polite">
          <span className="spinner large" />
          <strong>{t("Loading timetable")}</strong>
          <span>{weekRangeLabel(selectedWeek)}</span>
        </div>
      ) : view === "week" && narrow ? (
        /* Seven columns cannot work on a phone, so the week becomes a stacked
           agenda: one section per day, full width, tap the header for the day. */
        <div className="week-agenda">
          {weekDays.map((date) => {
            const dayLessons = lessonsFor(date);
            const today = sameDay(date, new Date());
            return (
              <section
                key={date.toISOString()}
                className={`week-agenda-day ${today ? "today" : ""}`}
              >
                <button
                  type="button"
                  className="week-agenda-head"
                  onClick={() => {
                    setDay(startOfDay(date));
                    setView("day");
                  }}
                >
                  <span>{today ? t("TODAY") : formatWeekday(date)}</span>
                  <strong>{formatDayNumber(date)}</strong>
                  <Icon name="right" size={13} />
                </button>
                {dayLessons.length === 0 ? (
                  <span className="week-empty">{t("No lessons")}</span>
                ) : (
                  <div className="week-lessons">
                    {dayLessons.map((lesson) => (
                      <WeekLesson
                        key={lesson.id}
                        lesson={lesson}
                        onOpenClass={onOpenClass}
                        profile={profile}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : view === "week" ? (
        <div
          className="week-grid"
          style={{ "--week-columns": weekDays.length } as CSSProperties}
        >
          {weekDays.map((date) => {
            const dayLessons = lessonsFor(date);
            const today = sameDay(date, new Date());
            return (
              <section
                key={date.toISOString()}
                className={`week-column ${today ? "today" : ""}`}
              >
                <button
                  type="button"
                  className="week-day-head"
                  title={t("Open {name}", {
                    name: `${formatWeekday(date)} ${formatDayNumber(date)}`,
                  })}
                  onClick={() => {
                    setDay(startOfDay(date));
                    setView("day");
                  }}
                >
                  <span>{today ? t("TODAY") : formatWeekday(date).toUpperCase()}</span>
                  <strong>{formatDayNumber(date)}</strong>
                </button>
                {dayLessons.length === 0 ? (
                  <span className="week-empty">{t("No lessons")}</span>
                ) : (
                  <div className="week-lessons">
                    {dayLessons.map((lesson) => (
                      <WeekLesson
                        key={lesson.id}
                        lesson={lesson}
                        onOpenClass={onOpenClass}
                        profile={profile}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : lessons.length === 0 ? (
        <div className="timetable-empty">
          <Icon name="calendar" size={38} />
          <strong>{t("Nothing scheduled")}</strong>
          <span>{t("No lessons or events for this day.")}</span>
        </div>
      ) : (
        <div className="lesson-list">
          {lessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              schoolCode={dashboard.user.schoolCode}
              onOpenClass={onOpenClass}
              files={lessonFiles[lesson.id] ?? []}
              download={download}
              onDownload={(file) => void downloadFile(file)}
              profile={profile}
            />
          ))}
        </div>
      )}

      {savedFile && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSavedFile(null);
          }}
        >
          <div
            className="modal-card confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="download-done-title"
          >
            <div className="modal-head">
              <div>
                <h2 id="download-done-title">{t("Download complete")}</h2>
                <p>{t("{name} was saved.", { name: savedFile.name })}</p>
              </div>
            </div>
            <div className="modal-body">
              <p className="download-done-path">{savedFile.path}</p>
            </div>
            <div className="modal-footer">
              <span />
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setSavedFile(null)}
                >
                  {t("Close")}
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => openSaved("folder")}
                >
                  {t("Show in folder")}
                </button>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => openSaved("file")}
                >
                  {t("Open file")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {colourEditorOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setColourEditorOpen(false);
          }}
        >
          <div
            className="modal-card colour-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lesson-colours-title"
          >
            <div className="modal-head">
              <div>
                <h2 id="lesson-colours-title">{t("Lesson colours")}</h2>
                <p>{t("Choose the colour each class uses in the timetable.")}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setColourEditorOpen(false)}
                aria-label={t("Close lesson colours")}
              >
                <Icon name="close" size={17} />
              </button>
            </div>
            <div className="modal-body">
              {lessonClasses.length === 0 ? (
                <p className="empty-copy">{t("No classes are visible in this week.")}</p>
              ) : (
                <div className="sender-colour-list">
                  {lessonClasses.map((entry) => (
                    <div className="sender-colour-row" key={entry.key}>
                      <span className="sender-colour-name">
                        <span
                          className="sender-tag"
                          style={{ background: classTintFor(profile, entry.name) }}
                          aria-hidden="true"
                        />
                        {entry.name}
                      </span>
                      <ColourSwatches
                        label={t("Colour for {name}", { name: entry.name })}
                        value={profile.classColours?.[entry.key] ?? ""}
                        onPick={(colour) =>
                          onProfileChange(
                            withClassColour(profile, [entry.name], colour),
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <span>{t("Saved on this computer.")}</span>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setColourEditorOpen(false)}
              >
                {t("Done")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function WeekLesson({
  lesson,
  onOpenClass,
  profile,
}: {
  lesson: DiaryItem;
  onOpenClass?: (target: ClassTarget) => void;
  profile: LocalProfile;
}) {
  const { title } = lessonHeading(lesson);
  const classLabel = classNameFor(profile, title);
  const displayTitle = classLabel || title;
  const icon = classIconFor(profile, title);
  const status = attendanceStatusForLesson(lesson);
  const attendance = attendanceLabel(status);
  const tint = attendanceTint(status);
  const canOpenClass = Boolean(onOpenClass) && lesson.type === 2;

  return (
    <article
      className="week-lesson"
      style={{
        borderLeftColor: classTintFor(profile, lesson.title),
      }}
    >
      <span className="week-lesson-time">
        {formatTime(parseDaymapDate(lesson.start))} – {formatTime(parseDaymapDate(lesson.finish))}
      </span>
      {canOpenClass ? (
        <button
          type="button"
          className="lesson-title-button compact"
          title={t("Open {name}", { name: displayTitle })}
          onClick={() => onOpenClass?.({ eventId: lesson.id, className: title })}
        >
          {icon && <span className="class-icon">{icon}</span>}
          <strong className="week-lesson-title">{displayTitle}</strong>
        </button>
      ) : (
        <strong className="week-lesson-title">
          {icon && <span className="class-icon">{icon}</span>}
          {displayTitle}
        </strong>
      )}
      <LessonMeta lesson={lesson} profile={profile} />
      {attendance && (
        <span className="week-attendance" style={{ color: tint }}>
          {attendance.toUpperCase()}
        </span>
      )}
    </article>
  );
}

function LessonRow({
  lesson,
  schoolCode,
  onOpenClass,
  files,
  download,
  onDownload,
  profile,
}: {
  lesson: DiaryItem;
  schoolCode?: string | null;
  onOpenClass?: (target: ClassTarget) => void;
  files: AssignmentFile[];
  download: DownloadState | null;
  onDownload: (file: AssignmentFile) => void;
  profile: LocalProfile;
}) {
  const { title } = lessonHeading(lesson);
  const classLabel = classNameFor(profile, title);
  const displayTitle = classLabel || title;
  const icon = classIconFor(profile, title);
  const status = attendanceStatusForLesson(lesson);
  const attendance = attendanceLabel(status);
  const tint = attendanceTint(status);
  const links = extractLinks(lesson.text);
  const canOpenClass = Boolean(onOpenClass) && lesson.type === 2;
  const activeDownload =
    download &&
    (files.some((file) => file.id === download.fileId) ||
      links.some((link) => fileIdFromHref(link.href) === download.fileId))
      ? download
      : null;

  return (
    <article className="lesson-row">
      <div className="lesson-times">
        <strong>{formatTime(parseDaymapDate(lesson.start))}</strong>
        <span>{formatTime(parseDaymapDate(lesson.finish))}</span>
      </div>
      <span
        className="lesson-row-stripe"
        style={{ background: classTintFor(profile, lesson.title) }}
      />
      <div className="lesson-body">
        <div className="lesson-title-line">
          {canOpenClass ? (
            <button
              type="button"
              className="lesson-title-button"
              title={t("Open {name}", { name: displayTitle })}
              onClick={() => onOpenClass?.({ eventId: lesson.id, className: title })}
            >
              {icon && <span className="class-icon">{icon}</span>}
              <strong>{displayTitle}</strong>
              <Icon name="right" size={13} />
            </button>
          ) : (
            <strong>
              {icon && <span className="class-icon">{icon}</span>}
              {displayTitle}
            </strong>
          )}
          {attendance && (
            <span
              className="attendance-pill"
              style={{ color: tint, background: `${tint}1c` }}
            >
              {attendance.toUpperCase()}
            </span>
          )}
        </div>
        <LessonMeta lesson={lesson} profile={profile} />
        {lesson.calendar && !/^class lessons$/i.test(lesson.calendar.trim()) && (
          <span className="lesson-calendar">{lesson.calendar}</span>
        )}
        {attendance && lesson.attendanceReason?.trim() && (
          <span className="lesson-reason" style={{ color: tint }}>
            <Icon name="info" size={12} />
            {lesson.attendanceReason}
          </span>
        )}
        {files.length > 0 && (
          <div className="lesson-links">
            {files.map((file) => {
              const busy = download?.fileId === file.id;
              return (
                <button
                  key={file.id ?? file.name}
                  type="button"
                  className="link-chip"
                  title={t("Download {name}", { name: file.name })}
                  disabled={busy}
                  onClick={() => file.id != null && onDownload(file)}
                >
                  <FileTypeBadge
                    name={file.name}
                    fileId={file.id}
                    extension={file.extension}
                    profile={profile}
                  />
                  <span>{file.name}</span>
                  {busy && (
                    <small>
                      {download?.percent != null
                        ? `${formatNumber(download.percent)}%`
                        : t("Saving…")}
                    </small>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {links.length > 0 && (
          <div className="lesson-links">
            {links.slice(0, 3).map((link) => (
              <button
                key={`${link.href}-${link.title}`}
                type="button"
                className="link-chip"
                onClick={() => {
                  const fileId = fileIdFromHref(link.href);
                  if (fileId != null) onDownload({ id: fileId, name: link.title || t("File") });
                  else void openExternal(absoluteDaymapUrl(schoolCode, link.href));
                }}
              >
                <Icon name="link" size={12} />
                <span>{link.title}</span>
              </button>
            ))}
          </div>
        )}
        {activeDownload && (
          <div className="lesson-download" role="status" aria-live="polite">
            <span className="lesson-download-label">
              {activeDownload.percent != null
                ? t("Saving {name} · {percent}%", {
                    name: activeDownload.name,
                    percent: formatNumber(activeDownload.percent),
                  })
                : t("Saving {name}…", { name: activeDownload.name })}
            </span>
            {activeDownload.percent != null && (
              <div
                className="update-progress"
                role="progressbar"
                aria-label={t("Download progress")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={activeDownload.percent}
              >
                <span style={{ width: `${activeDownload.percent}%` }} />
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

import type { CSSProperties, ReactNode } from "react";
import type {
  AssessmentTask,
  ClassTarget,
  Dashboard,
  DiaryItem,
  DaymapMessage,
  LocalProfile,
  OverdueSettings,
  Section,
  TaskFilterId,
} from "../types";
import {
  attendanceLabel,
  attendanceStatusForLesson,
  attendanceTint,
  decodeHtmlEntities,
  dueWithinWeek,
  formatDueLabel,
  formatHeaderDate,
  formatRelativeShort,
  formatTime,
  greeting,
  lessonOnDay,
  parseDaymapDate,
  sortTasksByDue,
  stripHtml,
  taskIsComplete,
  taskIsOverdue,
} from "../dates";
import { Icon, type IconName } from "../icons";
import {
  classIconFor,
  classNameFor,
  classTintFor,
  localDisplayName,
  taskTint,
} from "../localProfile";
import { formatNumber, t } from "../i18n";
import { SenderLabel } from "./SenderLabel";

/// Where a summary card or a row on Overview takes the user. AppShell turns
/// this into a page change plus the item to open there.
export type OverviewOpen =
  | { kind: "tasks"; filter: TaskFilterId }
  | { kind: "task"; id: number }
  | { kind: "messages" }
  | { kind: "message"; id: number }
  | { kind: "notices" };

interface OverviewProps {
  dashboard: Dashboard;
  goTo: (section: Section) => void;
  onOpen: (target: OverviewOpen) => void;
  obtaining: boolean;
  overdueSettings: OverdueSettings;
  profile: LocalProfile;
  onOpenClass?: (target: ClassTarget) => void;
  headerActions?: ReactNode;
}

export function Overview({
  dashboard,
  goTo,
  onOpen,
  obtaining,
  overdueSettings,
  profile,
  onOpenClass,
  headerActions,
}: OverviewProps) {
  const today = new Date();
  const upcoming = sortTasksByDue(
    dashboard.tasks.filter(
      (task) =>
        !taskIsComplete(task) &&
        !task.overdue &&
        !taskIsOverdue(task, overdueSettings),
    ),
  );
  const overdue = dashboard.tasks.filter((task) => taskIsOverdue(task, overdueSettings));
  const dueSoon = dashboard.tasks.filter((task) =>
    dueWithinWeek(task, today, overdueSettings),
  );
  const unread = dashboard.messages.filter((message) => !message.read);
  const todayLessons = dashboard.diary
    .filter((lesson) => lessonOnDay(lesson, today))
    .sort(
      (left, right) =>
        (parseDaymapDate(left.start)?.getTime() ?? 0) -
        (parseDaymapDate(right.start)?.getTime() ?? 0),
    );
  const firstName = localDisplayName(dashboard.user, profile).split(/\s+/)[0];
  const stats = profile.overviewStats;

  return (
    <div className="overview">
      <div className="page-heading">
        <div>
          <h2>
            {greeting()}, {firstName}
          </h2>
          <p>{formatHeaderDate(today)}</p>
        </div>
        {/* On a phone the top bar is gone, so the account and the refresh /
            open actions live here instead. */}
        {headerActions}
      </div>

      {stats.length > 0 && (
        <div
          className="stat-grid"
          data-count={stats.length}
          style={{ "--stat-cols": stats.length } as CSSProperties}
        >
          {stats.includes("dueSoon") && (
            <StatCard
              title={t("Due soon")}
              value={dueSoon.length}
              detail={t("next 7 days")}
              icon="clock"
              tint="#2e66de"
              onClick={() => onOpen({ kind: "tasks", filter: "upcoming" })}
            />
          )}
          {stats.includes("overdue") && (
            <StatCard
              title={t("Overdue")}
              value={overdue.length}
              detail={t("need attention")}
              icon="warning"
              tint="#d94047"
              onClick={() => onOpen({ kind: "tasks", filter: "overdue" })}
            />
          )}
          {stats.includes("unread") && (
            <StatCard
              title={t("Unread")}
              value={unread.length}
              detail={t("messages")}
              icon="messages"
              tint="#eb8c21"
              onClick={() => onOpen({ kind: "messages" })}
            />
          )}
          {stats.includes("notices") && (
            <StatCard
              title={t("Notices")}
              value={dashboard.notices.length}
              detail={t("school updates")}
              icon="notices"
              tint="#7b55d9"
              onClick={() => onOpen({ kind: "notices" })}
            />
          )}
        </div>
      )}

      <div className="overview-columns">
        <Card title={t("Up next")} actionLabel={t("View all")} onAction={() => goTo("tasks")}>
          {obtaining && upcoming.length === 0 ? (
            <p className="empty-copy">{t("Obtaining tasks…")}</p>
          ) : upcoming.length === 0 ? (
            <p className="empty-copy">
              {overdue.length === 0
                ? t("No upcoming tasks. Enjoy the break.")
                : t("Nothing due next — {count} task overdue.", { count: overdue.length })}
            </p>
          ) : (
            <div className="compact-list">
              {upcoming.slice(0, 4).map((task) => (
                <CompactTask
                  key={task.id}
                  task={task}
                  settings={overdueSettings}
                  profile={profile}
                  onOpen={onOpen}
                />
              ))}
            </div>
          )}
        </Card>

        <Card title={t("Today")} actionLabel={t("Timetable")} onAction={() => goTo("timetable")}>
          {obtaining && todayLessons.length === 0 ? (
            <p className="empty-copy">{t("Obtaining lessons…")}</p>
          ) : todayLessons.length === 0 ? (
            <p className="empty-copy">{t("No lessons scheduled today.")}</p>
          ) : (
            <div className="lesson-compact-list">
              {todayLessons.slice(0, 5).map((lesson) => (
                <CompactLesson
                  key={lesson.id}
                  lesson={lesson}
                  profile={profile}
                  onOpenClass={onOpenClass}
                />
              ))}
              {todayLessons.length > 5 && (
                <p className="empty-copy small">
                  {t("+ {count} more lesson", { count: todayLessons.length - 5 })}
                </p>
              )}
            </div>
          )}
        </Card>
      </div>

      <Card title={t("Latest messages")} actionLabel={t("Inbox")} onAction={() => goTo("messages")}>
        {obtaining && dashboard.messages.length === 0 ? (
          <p className="empty-copy">{t("Obtaining messages…")}</p>
        ) : dashboard.messages.length === 0 ? (
          <p className="empty-copy">{t("No messages yet.")}</p>
        ) : (
          <div className="message-list">
            {dashboard.messages.slice(0, 3).map((message) => (
              <MessageRow
                key={message.id}
                message={message}
                profile={profile}
                user={dashboard.user}
                onOpen={onOpen}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  detail,
  icon,
  tint,
  onClick,
}: {
  title: string;
  value: number;
  detail: string;
  icon: IconName;
  tint: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="stat-card" onClick={onClick} title={title}>
      <span className="stat-icon" style={{ color: tint, background: `${tint}1c` }}>
        <Icon name={icon} size={20} />
      </span>
      <strong>{formatNumber(value)}</strong>
      <span className="stat-title">{title}</span>
      <small>{detail}</small>
    </button>
  );
}

function Card({
  title,
  actionLabel,
  onAction,
  children,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="card">
      <div className="card-heading">
        <h3>{title}</h3>
        {actionLabel && onAction && (
          <button type="button" className="card-action" onClick={onAction}>
            {actionLabel}
            <Icon name="right" size={12} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function CompactTask({
  task,
  settings,
  profile,
  onOpen,
}: {
  task: AssessmentTask;
  settings: OverdueSettings;
  profile: LocalProfile;
  onOpen: (target: OverviewOpen) => void;
}) {
  const overdue = taskIsOverdue(task, settings);
  return (
    <button
      type="button"
      className="task-compact"
      onClick={() => onOpen({ kind: "task", id: task.id })}
      title={task.name}
    >
      <span className="task-dot" style={{ background: taskTint(profile, task) }} />
      <div className="task-compact-copy">
        <strong>{task.name}</strong>
        <small>
          {(() => {
            const icon = classIconFor(profile, task.className, task.classCode);
            return icon ? <span className="class-icon">{icon}</span> : null;
          })()}
          {classNameFor(profile, task.className, task.classCode) || t("Assessment")}
        </small>
      </div>
      <span className={`task-time ${overdue ? "danger" : ""}`}>
        {formatDueLabel(parseDaymapDate(task.dueDate))}
      </span>
    </button>
  );
}

function CompactLesson({
  lesson,
  profile,
  onOpenClass,
}: {
  lesson: DiaryItem;
  profile: LocalProfile;
  onOpenClass?: (target: ClassTarget) => void;
}) {
  const status = attendanceStatusForLesson(lesson);
  const attendance = attendanceLabel(status);
  const canOpenClass = Boolean(onOpenClass) && lesson.type === 2;
  const displayTitle = classNameFor(profile, lesson.title) || lesson.title;
  const icon = classIconFor(profile, lesson.title);
  return (
    <div className="lesson-compact">
      <div className="lesson-compact-top">
        <span
          className="lesson-stripe"
          style={{ background: classTintFor(profile, lesson.title) }}
        />
        {canOpenClass ? (
          <button
            type="button"
            className="lesson-title-button"
            title={t("Open {name}", { name: displayTitle })}
            onClick={() => onOpenClass?.({ eventId: lesson.id, className: lesson.title })}
          >
            {icon && <span className="class-icon">{icon}</span>}
            <strong>{displayTitle}</strong>
            <Icon name="right" size={12} />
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
            style={{
              color: attendanceTint(status),
              background: `${attendanceTint(status)}1c`,
            }}
          >
            {attendance.toUpperCase()}
          </span>
        )}
      </div>
      <span className="lesson-time-line">
        {formatTime(parseDaymapDate(lesson.start))} – {formatTime(parseDaymapDate(lesson.finish))}
      </span>
    </div>
  );
}

function MessageRow({
  message,
  profile,
  user,
  onOpen,
}: {
  message: DaymapMessage;
  profile: LocalProfile;
  user: Dashboard["user"];
  onOpen: (target: OverviewOpen) => void;
}) {
  const subject = decodeHtmlEntities(message.subject);
  return (
    <button
      type="button"
      className="message-row"
      onClick={() => onOpen({ kind: "message", id: message.id })}
      title={subject}
    >
      <span className={`unread-dot ${message.read ? "read" : ""}`} />
      <div className="message-copy">
        <div className="message-meta">
          <SenderLabel name={message.senderName} profile={profile} user={user} />
          <span>
            {message.hasAttachments && <Icon name="link" size={12} />}
            {formatRelativeShort(parseDaymapDate(message.sentOn))}
          </span>
        </div>
        <strong title={subject}>{subject}</strong>
        <p title={stripHtml(message.text, 1_000) || undefined}>
          {stripHtml(message.text, 150) || t("No preview available.")}
        </p>
      </div>
    </button>
  );
}

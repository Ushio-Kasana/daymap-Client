export interface DaymapUser {
  username?: string | null;
  schoolCode?: string | null;
  schoolName?: string | null;
  daymapID?: number | null;
  contactID?: number | null;
  firstname?: string | null;
  surname?: string | null;
  year?: string | null;
  group?: string | null;
}

export interface AssessmentTask {
  id: number;
  name: string;
  className?: string | null;
  classCode?: string | null;
  type?: string | null;
  teacherName?: string | null;
  status?: string | null;
  overdue: boolean;
  graded: boolean;
  marked: boolean;
  maxMark?: number | null;
  dueDate?: string | null;
  setDate?: string | null;
  workReceived?: string | null;
}

export interface OverdueSettings {
  mutedClasses: string[];
  notOverdueTaskIds: number[];
}

export interface CacheSettings {
  content: boolean;
  contacts: boolean;
  files: boolean;
}

/// A colour in the advanced theme, with its place along the gradient.
export interface CustomThemeColour {
  colour: string;
  /// 0–100 along the gradient's direction.
  position: number;
}

/// A user-built gradient surface for the advanced theme.
export interface CustomTheme {
  colours: CustomThemeColour[];
  /// Degrees, 0–360.
  angle: number;
  /// Softening in pixels, 0–50.
  blur: number;
}

/// A gradient the user saved, shown as its own theme tile.
export interface SavedGradient {
  id: string;
  name: string;
  theme: CustomTheme;
}

export type Density = "comfortable" | "compact";
export type TextSize = "small" | "medium" | "large" | "xlarge";
/// Interface font. `"dyslexia"` is the bundled Atkinson Hyperlegible face
/// with looser letter and word spacing.
export type FontChoice = "system" | "rounded" | "serif" | "mono" | "dyslexia";
export type BackgroundFit = "cover" | "contain";
export type TaskFilterId = "upcoming" | "overdue" | "completed" | "all";
/// The summary cards that can sit at the top of Overview.
export type OverviewStat = "dueSoon" | "overdue" | "unread" | "notices";
export type TaskSort = "due" | "class" | "name";
export type TaskGrouping = "date" | "class";
export type MessagePreview = "full" | "subject" | "compact";
export type TimetableView = "day" | "week";

/// The five pages in the sidebar's main list. Appearance and Settings always
/// stay pinned at the bottom, in the same place.

/// Cosmetic settings kept on this computer for one Daymap account. None of it
/// is sent to Daymap, so a custom name or colour only changes what this app
/// shows.
export interface LocalProfile {
  /// Replaces the name Daymap returns when it is set.
  displayName: string;
  /// Replaces the default blue-to-violet avatar with a solid colour.
  avatarColour: string;
  /// A small data URL from a picture on this device. Empty uses initials.
  avatarImage: string;
  /// Load this account's school picture from Daymap and show it in place of
  /// the initials. Off stops the picture being requested at all.
  useDaymapPhoto: boolean;
  /// Theme preset id; empty follows the operating system. `"custom"` uses
  /// `customTheme`.
  theme: string;
  /// The advanced theme's gradient, kept even while another theme is active.
  customTheme: CustomTheme;
  /// Background preset id; empty is the theme's plain background.
  background: string;
  /// A local wallpaper data URL. Takes priority over the background preset.
  backgroundImage: string;
  /// Extend the background behind the sidebar and top bar instead of keeping
  /// it in the main content area.
  backgroundFull: boolean;
  /// How much the theme's surface colour veils a wallpaper picture, 0–90.
  backgroundDim: number;
  /// Wallpaper softening in pixels, 0–40.
  backgroundBlur: number;
  /// Whether a wallpaper fills the window or is fully visible inside it.
  backgroundFit: BackgroundFit;
  /// Overrides the theme accent. Empty uses the theme's own accent.
  accent: string;
  /// Gradients the user saved from the advanced editor.
  gradientPresets: SavedGradient[];
  /// Interface spacing.
  density: Density;
  /// Overall interface scale.
  textSize: TextSize;
  /// Font family used across the interface.
  font: FontChoice;
  /// Removes transitions and animation across the interface.
  reduceMotion: boolean;
  /// Makes panels opaque instead of frosted glass.
  reduceTransparency: boolean;
  /// Sidebar collapses to its icons.
  sidebarCollapsed: boolean;
  /// Main sections removed from the sidebar.
  hiddenSections: MainSection[];
  /// Main section order in the sidebar.
  sectionOrder: MainSection[];
  /// Page opened when the app starts.
  defaultSection: Section;
  /// Show overdue and unread counts next to the sidebar items.
  showBadges: boolean;
  /// Which summary cards Overview shows, in their fixed display order. All
  /// four are on by default.
  overviewStats: OverviewStat[];
  /// Timetable opens in Day view unless this remembers the last one.
  timetableSaveView: boolean;
  timetableView: TimetableView;
  /// Tasks remember the filter, sort and grouping below.
  taskSaveView: boolean;
  taskFilter: TaskFilterId;
  taskSort: TaskSort;
  taskGrouping: TaskGrouping;
  /// How much of a message appears in the list.
  messagePreview: MessagePreview;
  /// Announce a new release with the update banner once, and stay quiet until
  /// a version newer than the one already announced is published. Off by
  /// default, so Daymap only mentions updates when asked.
  updateAlerts: boolean;
  /// Local class names by normalised class name or code (see `classKey`).
  classNames: Record<string, string>;
  /// A short emoji or letter shown beside a class name, by `classKey`.
  classIcons: Record<string, string>;
  /// Local teacher names by normalised name (see `senderKey`).
  teacherNames: Record<string, string>;
  /// Message colours by normalised sender name (see `senderKey`).
  senderColours: Record<string, string>;
  /// Class colours by normalised class name or code (see `classKey`). Used in
  /// the timetable, task lists and class overview.
  classColours: Record<string, string>;
  /// Per-assignment colours by task id. These win over the class colour.
  taskColours: Record<string, string>;
  /// File badge colours, by file type group (see `FILE_TYPE_GROUPS`) or by a
  /// single extension the user added.
  fileTypeColours: Record<string, string>;
}

export interface DaymapMessage {
  id: number;
  subject: string;
  text?: string | null;
  senderName?: string | null;
  sentOn?: string | null;
  threadCount: number;
  hasAttachments: boolean;
  read: boolean;
  sentTo?: string | null;
  priority: number;
}

export interface DiaryItem {
  id: number;
  title: string;
  start?: string | null;
  finish?: string | null;
  text?: string | null;
  calendar?: string | null;
  attendanceStatus?: number | null;
  attendanceReason?: string | null;
  room?: string | null;
  teacherName?: string | null;
  substituteName?: string | null;
  type?: number | null;
}

export interface Dashboard {
  user: DaymapUser;
  tasks: AssessmentTask[];
  messages: DaymapMessage[];
  notices: DaymapMessage[];
  diary: DiaryItem[];
  fetchedAt: string;
  offline?: boolean;
}

export type MainSection = "overview" | "tasks" | "messages" | "notices" | "timetable";

export type Section = MainSection | "appearance" | "settings";

export interface MessageFolder {
  id: string;
  title: string;
  folderType?: number | null;
  itemCount: number;
}

export interface MessagePerson {
  id: number;
  title: string;
  typeLabel: string;
}

export interface LessonLink {
  title: string;
  href: string;
}

export interface AssignmentFile {
  id: number | null;
  name: string;
  /// The type Daymap sent with the list, when it sent one (e.g. "docx").
  extension?: string | null;
  description?: string | null;
  modified?: string | null;
  externalUrl?: string | null;
}

export interface AssignmentDetail {
  id: number;
  name: string;
  description?: string | null;
  className?: string | null;
  classCode?: string | null;
  type?: string | null;
  teacherName?: string | null;
  status?: string | null;
  maxMark?: number | null;
  dueDate?: string | null;
  setDate?: string | null;
  workReceived?: string | null;
  studentCanUpload: boolean;
  studentCanDeleteWork: boolean;
  overdue: boolean;
  marked: boolean;
  graded: boolean;
}

export interface AssignmentResult {
  mark?: number | null;
  maxMark?: number | null;
  grade?: string | null;
  similarity?: number | null;
  reportUrl?: string | null;
}

export interface AssignmentBundle {
  detail: AssignmentDetail;
  resources: AssignmentFile[];
  work: AssignmentFile[];
  workReceived?: string | null;
  result?: AssignmentResult | null;
  results?: AssignmentFile[] | null;
}

export interface ClassNote {
  noteId: number;
  eventId: number;
  title: string;
  category?: string | null;
  date?: string | null;
  period?: string | null;
  published?: string | null;
  preview?: string | null;
}

export interface ClassFile {
  file: AssignmentFile;
  eventId: number;
  date?: string | null;
  period?: string | null;
}

export interface ClassAttendance {
  attended: number;
  absent: number;
  excused: number;
  marked: number;
  percentage?: number | null;
}

export interface ClassOverview {
  id: number;
  name: string;
  code?: string | null;
  subject?: string | null;
  teachers?: string | null;
  room?: string | null;
  attendance: ClassAttendance;
  notes: ClassNote[];
  files: ClassFile[];
  offline?: boolean;
  fetchedAt?: string | null;
}

export interface ClassTarget {
  eventId?: number | null;
  className?: string | null;
  classCode?: string | null;
}

/// A connected Canvas account. It is stored apart from the Daymap session: its
/// token sits in its own keychain entry and its record in its own folder, so
/// the two portals can be connected and signed out independently.
export interface CanvasAccount {
  /// The address as it was typed, without the scheme.
  instance: string;
  /// The API base, for example https://canvas.example.edu.
  baseUrl: string;
  userId: string;
  name: string;
  savedAt: string;
  /// Set for an account shared from a paired device before this device has
  /// signed in to it.
  needsSignIn?: boolean;
}

/// One active Canvas course, as `/api/v1/courses` returns it.
export interface CanvasCourse {
  id: string;
  name: string;
  code: string;
}

/// A course with the grade Canvas releases for it, if the school releases one.
export interface CanvasCourseSummary {
  id: string;
  name: string;
  code: string;
  score?: string | null;
  grade?: string | null;
}

/// One Canvas assignment with the current user's submission inline.
export interface CanvasTask {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  dueAt?: string | null;
  points?: number | null;
  htmlUrl?: string | null;
  description?: string | null;
  submitted: boolean;
  graded: boolean;
  missing: boolean;
  late: boolean;
  score?: number | null;
  submissionTypes: string[];
  /// Files the teacher attached to the assignment, or linked in its brief.
  files?: CanvasFile[];
  /// Files the student uploaded for their submission.
  work?: CanvasFile[];
}

export interface CanvasAnnouncement {
  id: string;
  title: string;
  message: string;
  postedAt?: string | null;
  author?: string | null;
  courseName?: string | null;
  htmlUrl?: string | null;
}

export interface CanvasConversation {
  id: string;
  subject: string;
  preview: string;
  updatedAt?: string | null;
  unread: boolean;
  people: string[];
  messageCount: number;
}

export interface CanvasEvent {
  id: string;
  title: string;
  startAt?: string | null;
  endAt?: string | null;
  allDay?: boolean;
  location?: string | null;
  description?: string | null;
  courseName?: string | null;
  htmlUrl?: string | null;
}

export interface CanvasDashboard {
  account: CanvasAccount;
  courses: CanvasCourseSummary[];
  tasks: CanvasTask[];
  announcements: CanvasAnnouncement[];
  conversations: CanvasConversation[];
  events: CanvasEvent[];
  fetchedAt: string;
  partial?: boolean;
  /// True when this copy came from the offline cache rather than Canvas.
  offline?: boolean;
}

export interface CanvasAttachment {
  name: string;
  url?: string | null;
}

export interface CanvasThreadMessage {
  id: string;
  body: string;
  createdAt?: string | null;
  author: string;
  attachments: CanvasAttachment[];
}

export interface CanvasThread {
  id: string;
  subject: string;
  people: string[];
  messages: CanvasThreadMessage[];
}

export interface CanvasFile {
  id: string;
  name: string;
  url?: string | null;
  size?: number | null;
  contentType?: string | null;
  updatedAt?: string | null;
}

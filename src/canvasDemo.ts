import type {
  CanvasAccount,
  CanvasAnnouncement,
  CanvasConversation,
  CanvasCourseSummary,
  CanvasDashboard,
  CanvasEvent,
  CanvasFile,
  CanvasTask,
  CanvasThread,
} from "./types";

// Everything in this file is invented for the signed-out Canvas preview. No
// real university, course, teacher or student content belongs here: preview
// data ships inside the desktop binaries and is visible before any sign-in.

function at(days: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function thisWeek(dayFromMonday: number, hour: number, minute = 0): string {
  const date = new Date();
  const weekday = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - weekday + dayFromMonday);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

const COURSES: CanvasCourseSummary[] = [
  {
    id: "preview-course-1",
    name: "Introduction to Psychological Science",
    code: "PSY101",
    score: "84.5%",
    grade: null,
  },
  {
    id: "preview-course-2",
    name: "Academic Writing and Research",
    code: "ENG120",
    score: "78%",
    grade: null,
  },
  {
    id: "preview-course-3",
    name: "Data, Evidence and Decisions",
    code: "DAT210",
    score: null,
    grade: null,
  },
];

const COURSE_NAMES: Record<string, string> = {
  "preview-course-1": "Introduction to Psychological Science",
  "preview-course-2": "Academic Writing and Research",
  "preview-course-3": "Data, Evidence and Decisions",
};

const TASKS: CanvasTask[] = [
  {
    id: "preview-task-1",
    courseId: "preview-course-1",
    courseName: COURSE_NAMES["preview-course-1"],
    title: "Research report: memory and attention",
    dueAt: at(2, 23, 59),
    points: 100,
    htmlUrl: "https://preview.canvas/courses/1/assignments/1",
    description:
      "<p>Write a 1,500 word report on one experiment from the reading list.</p><p>Include the aim, method, results and one limitation. Reference at least four sources using APA 7.</p><p>Submit as a PDF through Canvas.</p>",
    submitted: false,
    graded: false,
    missing: false,
    late: false,
    score: null,
    submissionTypes: ["online_upload"],
    files: [
      {
        id: "preview-teacher-file-1",
        name: "Research report brief.pdf",
        url: null,
        size: 214_000,
        contentType: "application/pdf",
        updatedAt: at(-6, 9, 0),
      },
      {
        id: "preview-teacher-file-2",
        name: "APA 7 referencing guide.docx",
        url: null,
        size: 86_000,
        contentType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        updatedAt: at(-6, 9, 5),
      },
    ],
    work: [],
  },
  {
    id: "preview-task-2",
    courseId: "preview-course-2",
    courseName: COURSE_NAMES["preview-course-2"],
    title: "Annotated bibliography",
    dueAt: at(1, 17, 0),
    points: 40,
    htmlUrl: "https://preview.canvas/courses/2/assignments/2",
    description:
      "<p>Annotate six sources: a short summary of each, then a sentence on how you will use it.</p>",
    submitted: false,
    graded: false,
    missing: false,
    late: false,
    score: null,
    submissionTypes: ["online_upload", "online_text_entry"],
  },
  {
    id: "preview-task-3",
    courseId: "preview-course-2",
    courseName: COURSE_NAMES["preview-course-2"],
    title: "Peer review of a partner's draft",
    dueAt: at(0, 23, 59),
    points: 20,
    htmlUrl: "https://preview.canvas/courses/2/assignments/3",
    description:
      "<p>Read the draft shared with you and leave feedback in the review form.</p><p>Submit the link to your completed review.</p>",
    submitted: false,
    graded: false,
    missing: false,
    late: false,
    score: null,
    submissionTypes: ["online_url"],
  },
  {
    id: "preview-task-4",
    courseId: "preview-course-3",
    courseName: COURSE_NAMES["preview-course-3"],
    title: "Data cleaning exercise",
    dueAt: at(-3, 23, 59),
    points: 30,
    htmlUrl: "https://preview.canvas/courses/3/assignments/4",
    description:
      "<p>Clean the supplied survey data and document every decision you made.</p>",
    submitted: false,
    graded: false,
    missing: true,
    late: false,
    score: null,
    submissionTypes: ["online_upload"],
  },
  {
    id: "preview-task-5",
    courseId: "preview-course-2",
    courseName: COURSE_NAMES["preview-course-2"],
    title: "Discussion post: sentence structure",
    dueAt: at(-1, 12, 0),
    points: 10,
    htmlUrl: "https://preview.canvas/courses/2/assignments/5",
    description: "<p>Post one example of a sentence you revised this week, and why.</p>",
    submitted: true,
    graded: false,
    missing: false,
    late: false,
    score: null,
    submissionTypes: ["online_text_entry"],
    files: [],
    work: [
      {
        id: "preview-work-1",
        name: "Discussion post 3.docx",
        url: null,
        size: 38_000,
        contentType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        updatedAt: at(-1, 11, 45),
      },
    ],
  },
  {
    id: "preview-task-6",
    courseId: "preview-course-1",
    courseName: COURSE_NAMES["preview-course-1"],
    title: "Lab participation check",
    dueAt: at(-6, 9, 0),
    points: 10,
    htmlUrl: "https://preview.canvas/courses/1/assignments/6",
    description: "<p>A short check-in on the week's lab activities.</p>",
    submitted: true,
    graded: true,
    missing: false,
    late: false,
    score: 8,
    submissionTypes: ["online_upload"],
    files: [
      {
        id: "preview-teacher-file-3",
        name: "Lab check-in sheet.pdf",
        url: null,
        size: 120_000,
        contentType: "application/pdf",
        updatedAt: at(-8, 8, 30),
      },
    ],
    work: [
      {
        id: "preview-work-2",
        name: "Lab participation check.pdf",
        url: null,
        size: 340_000,
        contentType: "application/pdf",
        updatedAt: at(-7, 14, 20),
      },
    ],
  },
  {
    id: "preview-task-7",
    courseId: "preview-course-3",
    courseName: COURSE_NAMES["preview-course-3"],
    title: "Reflective journal entry 2",
    dueAt: at(8, 23, 59),
    points: 15,
    htmlUrl: "https://preview.canvas/courses/3/assignments/7",
    description:
      "<p>Half a page on what surprised you in this module's data work, and what you would do differently.</p>",
    submitted: false,
    graded: false,
    missing: false,
    late: false,
    score: null,
    submissionTypes: ["online_text_entry"],
  },
  {
    id: "preview-task-8",
    courseId: "preview-course-1",
    courseName: COURSE_NAMES["preview-course-1"],
    title: "Weekly quiz 4",
    dueAt: at(5, 20, 0),
    points: 20,
    htmlUrl: "https://preview.canvas/courses/1/assignments/8",
    description: "<p>Ten multiple choice questions on chapters 9 and 10.</p>",
    submitted: false,
    graded: false,
    missing: false,
    late: false,
    score: null,
    submissionTypes: ["online_quiz"],
  },
];

const ANNOUNCEMENTS: CanvasAnnouncement[] = [
  {
    id: "preview-notice-1",
    title: "Week 6: what's coming up",
    message:
      "<p>The research report is due at the end of next week. I have added a worked example to the module page.</p><p>Next week's live session moves to Thursday at 10am.</p>",
    postedAt: at(0, 8, 40),
    author: "Dr Nadia Okafor",
    courseName: COURSE_NAMES["preview-course-1"],
    htmlUrl: "https://preview.canvas/courses/1/announcements/1",
  },
  {
    id: "preview-notice-2",
    title: "Library workshop recording available",
    message:
      "<p>If you missed the referencing workshop, the recording and slides are in the course files.</p>",
    postedAt: at(-2, 15, 10),
    author: "James Rivas",
    courseName: COURSE_NAMES["preview-course-2"],
    htmlUrl: "https://preview.canvas/courses/2/announcements/2",
  },
  {
    id: "preview-notice-3",
    title: "Assignment 2 rubric published",
    message:
      "<p>The marking rubric for the data cleaning exercise is now available. Read it before you submit.</p>",
    postedAt: at(-4, 11, 5),
    author: "Priya Tanaka",
    courseName: COURSE_NAMES["preview-course-3"],
    htmlUrl: "https://preview.canvas/courses/3/announcements/3",
  },
];

const CONVERSATIONS: CanvasConversation[] = [
  {
    id: "preview-thread-1",
    subject: "Question about the research report",
    preview: "Yes, you can use the second experiment from the reading list as long as…",
    updatedAt: at(0, 9, 12),
    unread: true,
    people: ["Dr Nadia Okafor"],
    messageCount: 2,
  },
  {
    id: "preview-thread-2",
    subject: "Group 4 — presentation times",
    preview: "Thursday works for me. Shall we meet in the break-out room at 2?",
    updatedAt: at(-1, 18, 30),
    unread: true,
    people: ["Kit Vance", "Remy Moreau"],
    messageCount: 3,
  },
  {
    id: "preview-thread-3",
    subject: "Draft feedback",
    preview: "I've left comments on paragraphs two and four, mostly about signposting.",
    updatedAt: at(-3, 13, 0),
    unread: false,
    people: ["James Rivas"],
    messageCount: 1,
  },
  {
    id: "preview-thread-4",
    subject: "Extension request",
    preview: "Thanks for letting me know — that's fine, submit by Monday.",
    updatedAt: at(-5, 10, 45),
    unread: false,
    people: ["Priya Tanaka"],
    messageCount: 2,
  },
];

const EVENTS: CanvasEvent[] = [
  {
    id: "preview-event-1",
    title: "PSY101 live tutorial",
    startAt: thisWeek(0, 10, 0),
    endAt: thisWeek(0, 11, 0),
    location: "Online room A",
    courseName: COURSE_NAMES["preview-course-1"],
    htmlUrl: "https://preview.canvas/calendar/1",
  },
  {
    id: "preview-event-2",
    title: "ENG120 writing workshop",
    startAt: thisWeek(2, 14, 0),
    endAt: thisWeek(2, 15, 30),
    location: "Online room C",
    courseName: COURSE_NAMES["preview-course-2"],
    htmlUrl: "https://preview.canvas/calendar/2",
  },
  {
    id: "preview-event-3",
    title: "DAT210 drop-in session",
    startAt: thisWeek(4, 9, 30),
    endAt: thisWeek(4, 10, 30),
    location: null,
    courseName: COURSE_NAMES["preview-course-3"],
    htmlUrl: "https://preview.canvas/calendar/3",
  },
  {
    id: "preview-event-4",
    title: "PSY101 weekly Q&A",
    startAt: at(0, 11, 0),
    endAt: at(0, 12, 0),
    location: "Online room B",
    courseName: COURSE_NAMES["preview-course-1"],
    htmlUrl: "https://preview.canvas/calendar/4",
  },
];

const THREADS: Record<string, CanvasThread> = {
  "preview-thread-1": {
    id: "preview-thread-1",
    subject: "Question about the research report",
    people: ["Dr Nadia Okafor"],
    messages: [
      {
        id: "preview-message-1",
        author: "Ari Hollis",
        createdAt: at(-1, 16, 20),
        body: "<p>Hi Nadia, can I use the second experiment from the reading list instead of the first? The method section is clearer to me.</p>",
        attachments: [],
      },
      {
        id: "preview-message-2",
        author: "Dr Nadia Okafor",
        createdAt: at(0, 9, 12),
        body: "<p>Yes, you can use the second experiment from the reading list as long as you cover all four sections in the brief.</p><p>I've attached the worked example again in case it helps.</p>",
        attachments: [{ name: "worked-example.pdf", url: null }],
      },
    ],
  },
  "preview-thread-2": {
    id: "preview-thread-2",
    subject: "Group 4 — presentation times",
    people: ["Kit Vance", "Remy Moreau"],
    messages: [
      {
        id: "preview-message-3",
        author: "Kit Vance",
        createdAt: at(-2, 9, 0),
        body: "<p>Which day suits everyone for the rehearsal? I can do Tuesday or Thursday afternoon.</p>",
        attachments: [],
      },
      {
        id: "preview-message-4",
        author: "Remy Moreau",
        createdAt: at(-1, 17, 40),
        body: "<p>Thursday works for me. Shall we meet in the break-out room at 2?</p>",
        attachments: [],
      },
      {
        id: "preview-message-5",
        author: "Ari Hollis",
        createdAt: at(-1, 18, 30),
        body: "<p>Thursday at 2 is good. I'll bring the slides.</p>",
        attachments: [],
      },
    ],
  },
  "preview-thread-3": {
    id: "preview-thread-3",
    subject: "Draft feedback",
    people: ["James Rivas"],
    messages: [
      {
        id: "preview-message-6",
        author: "James Rivas",
        createdAt: at(-3, 13, 0),
        body: "<p>I've left comments on paragraphs two and four, mostly about signposting.</p><p>Your evidence is strong — the structure just needs to do more of the work.</p>",
        attachments: [{ name: "draft-comments.docx", url: null }],
      },
    ],
  },
  "preview-thread-4": {
    id: "preview-thread-4",
    subject: "Extension request",
    people: ["Priya Tanaka"],
    messages: [
      {
        id: "preview-message-7",
        author: "Ari Hollis",
        createdAt: at(-6, 8, 15),
        body: "<p>I've had a rough week and I'm behind on the data exercise. Could I have a short extension?</p>",
        attachments: [],
      },
      {
        id: "preview-message-8",
        author: "Priya Tanaka",
        createdAt: at(-5, 10, 45),
        body: "<p>Thanks for letting me know — that's fine, submit by Monday.</p>",
        attachments: [],
      },
    ],
  },
};

const COURSE_FILES: Record<string, CanvasFile[]> = {
  "preview-course-1": [
    {
      id: "preview-file-1",
      name: "Week 5 slides.pdf",
      url: null,
      size: 1_842_000,
      contentType: "application/pdf",
      updatedAt: at(-2, 9, 0),
    },
    {
      id: "preview-file-2",
      name: "Research report rubric.pdf",
      url: null,
      size: 214_000,
      contentType: "application/pdf",
      updatedAt: at(-4, 16, 30),
    },
    {
      id: "preview-file-3",
      name: "Worked example.pdf",
      url: null,
      size: 512_000,
      contentType: "application/pdf",
      updatedAt: at(-1, 8, 0),
    },
  ],
  "preview-course-2": [
    {
      id: "preview-file-4",
      name: "Referencing workshop recording.mp4",
      url: null,
      size: 48_300_000,
      contentType: "video/mp4",
      updatedAt: at(-2, 15, 10),
    },
    {
      id: "preview-file-5",
      name: "Annotated bibliography template.docx",
      url: null,
      size: 86_000,
      contentType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      updatedAt: at(-7, 12, 0),
    },
  ],
  "preview-course-3": [
    {
      id: "preview-file-6",
      name: "survey-data.csv",
      url: null,
      size: 1_120_000,
      contentType: "text/csv",
      updatedAt: at(-9, 10, 0),
    },
    {
      id: "preview-file-7",
      name: "Assignment 2 rubric.pdf",
      url: null,
      size: 198_000,
      contentType: "application/pdf",
      updatedAt: at(-4, 11, 5),
    },
  ],
};

const MY_FILES: CanvasFile[] = [
  {
    id: "preview-mine-1",
    name: "Research report draft.pdf",
    url: null,
    size: 742_000,
    contentType: "application/pdf",
    updatedAt: at(-1, 20, 5),
  },
  {
    id: "preview-mine-2",
    name: "Discussion post 3.docx",
    url: null,
    size: 38_000,
    contentType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    updatedAt: at(-3, 12, 40),
  },
  {
    id: "preview-mine-3",
    name: "lab-notes.png",
    url: null,
    size: 2_140_000,
    contentType: "image/png",
    updatedAt: at(-8, 9, 25),
  },
];

export function createCanvasPreviewAccount(): CanvasAccount {
  return {
    instance: "preview.canvas",
    baseUrl: "https://preview.canvas",
    userId: "preview-user",
    name: "Ari Hollis",
    savedAt: new Date().toISOString(),
  };
}

export function createCanvasPreviewDashboard(account: CanvasAccount): CanvasDashboard {
  return {
    account,
    courses: COURSES.map((course) => ({ ...course })),
    // Canvas returns coursework already ordered by due date, so the sample data
    // is ordered the same way; otherwise the preview reads as a jumbled list.
    tasks: [...TASKS]
      .sort((left, right) => (left.dueAt ?? "").localeCompare(right.dueAt ?? ""))
      .map((task) => ({ ...task })),
    announcements: ANNOUNCEMENTS.map((notice) => ({ ...notice })),
    conversations: CONVERSATIONS.map((conversation) => ({
      ...conversation,
      people: [...conversation.people],
    })),
    events: EVENTS.map((event) => ({ ...event })),
    fetchedAt: new Date().toISOString(),
    partial: false,
  };
}

export function createCanvasPreviewThread(id: string): CanvasThread {
  return (
    THREADS[id] ?? {
      id,
      subject: "Canvas conversation",
      people: ["Canvas"],
      messages: [],
    }
  );
}

export function createCanvasPreviewCourseFiles(courseId: string): CanvasFile[] {
  return (COURSE_FILES[courseId] ?? []).map((file) => ({ ...file }));
}

export function createCanvasPreviewMyFiles(): CanvasFile[] {
  return MY_FILES.map((file) => ({ ...file }));
}

/// A stand-in for an upload that never leaves the computer.
export function createCanvasPreviewUpload(path: string): CanvasFile {
  const name = path.split(/[\\/]/).pop() || "upload";
  return {
    id: `preview-upload-${Date.now()}`,
    name,
    url: null,
    size: 128_000,
    contentType: null,
    updatedAt: new Date().toISOString(),
  };
}

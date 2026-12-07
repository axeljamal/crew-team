// Shapes returned by The Crew's team API (worker/crew.ts in the portfolio repo).
// Kept by hand: this app only reads, so a copy of the few fields it uses is enough.

export type Health = {
  members: number;
  joinedThisWeek: number;
  activationRate: number | null; // share of members who finished every welcome quest
  returnRate7d: number | null; // of members who joined 7+ days ago, share seen again 7+ days after joining
  feedbackPerTester: number | null; // feedback items per member who gave any
  openReports: number;
  reportsPer100: number | null; // all reports per 100 members
  players?: number;
  playersActivated?: number;
  makers?: number;
  makersActivated?: number;
};

export type ProjectHealth = { active: number; stalled: number; doneThisMonth: number };

export type HealthResponse = { health: Health; hangouts: Record<string, number>; projects?: ProjectHealth; demo: boolean };

export type Wave = {
  id: string;
  title: string;
  build: string;
  ask: string;
  play_url: string;
  status: "open" | "closed" | string;
  created_at: string;
  responses: number;
};

export type WavesResponse = { waves: Wave[] };

export type Mood = "positive" | "mixed" | "negative";

export type BriefTheme = { theme: string; label: string; players: number; quotes: string[] };

export type Brief = {
  responses: number;
  averageScore: number | null;
  moods: Record<Mood, number>;
  fixFirst: BriefTheme[];
  keep: BriefTheme[];
};

export type FeedbackItem = {
  id: string;
  score: number;
  liked: string;
  blocked: string;
  theme: string | null;
  mood: Mood | null;
  tagged_by: string | null;
  created_at: string;
};

export type WaveBriefResponse = { brief: Brief; byModel: number; items: FeedbackItem[] };

export type Report = {
  id: string;
  created_at: string;
  target_type: "post" | "feedback" | string;
  target_id: string;
  reports: number;
  reason: string | null; // comma-joined distinct reasons (GROUP_CONCAT)
  note: string | null; // " · "-joined notes
  target_text: string | null;
  author: string | null;
};

export type ReportsResponse = { reports: Report[] };

export type ProjectRow = {
  id: string;
  title: string;
  stage: string;
  kind: "community" | "game" | string;
  area: string;
  participation: string;
  status: "active" | "paused" | "closed" | "done" | string;
  members: number;
  activeMembers14d: number; // team members who added, moved or played back in the last 14 days
  lastPlayback: string | null;
  lastActivity: string;
  stalled: boolean; // active, and nothing added for 14+ days
  playbackDue: boolean; // active, and no playback to the crew for 14+ days
  leadMissing: boolean;
  suggestion: { id: string; title: string; source: { label: string; url: string } } | null; // started from a suggested project
  stillToAdd: string[]; // for a suggested project: what it still needs before meeting people
};

export type DueRecord = { projectId: string; title: string; code: string; retainUntil: string };

export type ProjectsResponse = { projects: ProjectRow[]; dueForDeletion: DueRecord[] };

export type ProjectMove = { kind: string; from_stage: string | null; to_stage: string | null; reason: string; created_at: string; name: string };

export type ProjectPlayback = {
  stage: string;
  learned: string;
  decided: string;
  next: string;
  role_wanted: string | null;
  created_at: string;
  name: string;
};

export type ProjectResponse = {
  project: { id: string; title: string; hill: string; challenge: string; area: string; kind: string; participation: string; stage: string; status: string; created_at: string; updated_at: string };
  moves: ProjectMove[];
  countsByStage: Record<string, number>;
  playbacks: ProjectPlayback[];
};

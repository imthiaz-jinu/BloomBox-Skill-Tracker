/**
 * Pure data layer for BloomBox localStorage persistence.
 *
 * All data lives under a single key ("bloombox_data") as a JSON blob.
 * No network requests. No shared state across devices or browsers.
 * Each browser profile is a completely isolated workspace.
 */

import { sanitizeText, sanitizeUrl } from "./sanitize";

export const STORAGE_KEY = "bloombox_data";

// ─── Raw stored types ────────────────────────────────────────────────────────

export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type ResourceType = "link" | "note" | "pdf";

export interface StoredProfile {
  name: string;
  bio: string;
  goal: string;
  createdAt: string;
}

export interface StoredSkill {
  id: number;
  name: string;
  category: string;
  level: SkillLevel;
  description: string;
  color: string;
  createdAt: string;
}

export interface StoredSession {
  id: number;
  skillId: number;
  durationMinutes: number;
  selfRating: number;
  notes: string;
  date: string;
  createdAt: string;
}

export interface StoredResource {
  id: number;
  skillId: number;
  title: string;
  type: ResourceType;
  url: string;
  content: string;
  createdAt: string;
}

export interface BloomBoxData {
  profile: StoredProfile;
  skills: StoredSkill[];
  sessions: StoredSession[];
  resources: StoredResource[];
  scratchpads: Record<string, string>;
  nextId: number;
}

// ─── Derived / enriched types (computed at read time) ────────────────────────

export interface SkillWithStats extends StoredSkill {
  totalMinutes: number;
  sessionCount: number;
}

export interface SessionWithSkill extends StoredSession {
  skillName: string;
  skillColor: string;
}

export interface ActivityItem {
  id: number;
  skillId: number;
  skillName: string;
  skillColor: string;
  durationMinutes: number;
  selfRating: number;
  date: string;
}

export interface GrowthPoint {
  date: string;
  minutes: number;
  sessions: number;
}

export interface DashboardSummary {
  totalSkills: number;
  totalMinutes: number;
  totalSessions: number;
  streakDays: number;
  avgRating: number | null;
  topSkill: string | null;
}

// ─── Mutation input types ─────────────────────────────────────────────────────

export interface CreateSkillInput {
  name: string;
  category: string;
  level: SkillLevel;
  description?: string;
  color: string;
}

export interface CreateSessionInput {
  skillId: number;
  durationMinutes: number;
  selfRating: number;
  notes?: string;
  date: string;
}

export interface CreateResourceInput {
  skillId: number;
  title: string;
  type: ResourceType;
  url?: string;
  content?: string;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const makeDefault = (): BloomBoxData => ({
  profile: { name: "Learner", bio: "", goal: "", createdAt: new Date().toISOString() },
  skills: [],
  sessions: [],
  resources: [],
  scratchpads: {},
  nextId: 1,
});

// ─── Storage ──────────────────────────────────────────────────────────────────

/**
 * Load persisted data from localStorage.
 * Returns a clean default object on first visit or if data is corrupted.
 * Deep-merges with defaults so future schema additions get their default values.
 */
export function loadData(): BloomBoxData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return makeDefault();
    const parsed = JSON.parse(raw) as Partial<BloomBoxData>;
    const def = makeDefault();
    return {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...parsed.profile },
    };
  } catch {
    return makeDefault();
  }
}

/**
 * Persist data to localStorage.
 * Gracefully handles QuotaExceededError (5 MB browser limit) without crashing.
 */
export function saveData(data: BloomBoxData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    if (e instanceof DOMException && (e.name === "QuotaExceededError" || e.code === 22)) {
      console.error("[BloomBox] localStorage quota exceeded — latest changes could not be saved.");
    } else {
      throw e;
    }
  }
}

/** Returns the next auto-increment ID and an updated data object with nextId bumped. */
export function getNextId(data: BloomBoxData): [number, BloomBoxData] {
  const id = data.nextId;
  return [id, { ...data, nextId: id + 1 }];
}

// ─── Enrichment ───────────────────────────────────────────────────────────────

export function enrichSkills(skills: StoredSkill[], sessions: StoredSession[]): SkillWithStats[] {
  return skills.map((skill) => {
    const ss = sessions.filter((s) => s.skillId === skill.id);
    return {
      ...skill,
      totalMinutes: ss.reduce((sum, s) => sum + s.durationMinutes, 0),
      sessionCount: ss.length,
    };
  });
}

export function enrichSessions(sessions: StoredSession[], skills: StoredSkill[]): SessionWithSkill[] {
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  return [...sessions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .map((session) => {
      const skill = skillMap.get(session.skillId);
      return { ...session, skillName: skill?.name ?? "Unknown", skillColor: skill?.color ?? "#6366f1" };
    });
}

// ─── Dashboard computations ───────────────────────────────────────────────────

export function computeSummary(data: BloomBoxData): DashboardSummary {
  const { skills, sessions } = data;
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const avgRating = sessions.length
    ? Math.round((sessions.reduce((sum, s) => sum + s.selfRating, 0) / sessions.length) * 10) / 10
    : null;

  const minutesBySkill = new Map<number, number>();
  for (const s of sessions) minutesBySkill.set(s.skillId, (minutesBySkill.get(s.skillId) ?? 0) + s.durationMinutes);
  let topSkillId: number | null = null;
  let maxMin = 0;
  for (const [sid, m] of minutesBySkill) { if (m > maxMin) { maxMin = m; topSkillId = sid; } }
  const topSkill = topSkillId !== null ? (skills.find((s) => s.id === topSkillId)?.name ?? null) : null;

  return {
    totalSkills: skills.length,
    totalMinutes,
    totalSessions: sessions.length,
    streakDays: computeStreak(sessions),
    avgRating,
    topSkill,
  };
}

export function computeStreak(sessions: StoredSession[]): number {
  if (!sessions.length) return 0;
  const dates = new Set(sessions.map((s) => s.date));
  const today = new Date();
  const todayStr = toDateStr(today);
  let cursor = dates.has(todayStr) ? today : new Date(today.getTime() - 86_400_000);
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    if (dates.has(toDateStr(cursor))) { streak++; cursor = new Date(cursor.getTime() - 86_400_000); }
    else break;
  }
  return streak;
}

export function computeGrowth(sessions: StoredSession[], days = 14): GrowthPoint[] {
  const today = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today.getTime() - (days - 1 - i) * 86_400_000);
    const dateStr = toDateStr(d);
    const ds = sessions.filter((s) => s.date === dateStr);
    return { date: dateStr, minutes: ds.reduce((sum, s) => sum + s.durationMinutes, 0), sessions: ds.length };
  });
}

export function computeActivity(sessions: StoredSession[], skills: StoredSkill[], limit = 10): ActivityItem[] {
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  return [...sessions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, limit)
    .map((s) => {
      const skill = skillMap.get(s.skillId);
      return { id: s.id, skillId: s.skillId, skillName: skill?.name ?? "Unknown", skillColor: skill?.color ?? "#6366f1", durationMinutes: s.durationMinutes, selfRating: s.selfRating, date: s.date };
    });
}

function toDateStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

// ─── Sanitized write helpers ──────────────────────────────────────────────────

export function sanitizedCreateSkill(data: BloomBoxData, input: CreateSkillInput): BloomBoxData {
  const [id, d1] = getNextId(data);
  return {
    ...d1,
    skills: [...d1.skills, {
      id, color: input.color, level: input.level,
      name: sanitizeText(input.name, 100),
      category: sanitizeText(input.category, 100),
      description: sanitizeText(input.description ?? "", 500),
      createdAt: new Date().toISOString(),
    }],
  };
}

export function sanitizedCreateSession(data: BloomBoxData, input: CreateSessionInput): BloomBoxData {
  const [id, d1] = getNextId(data);
  return {
    ...d1,
    sessions: [...d1.sessions, {
      id, skillId: input.skillId, date: input.date,
      durationMinutes: Math.max(1, Math.round(input.durationMinutes)),
      selfRating: Math.min(10, Math.max(1, Math.round(input.selfRating))),
      notes: sanitizeText(input.notes ?? "", 2000),
      createdAt: new Date().toISOString(),
    }],
  };
}

export function sanitizedCreateResource(data: BloomBoxData, input: CreateResourceInput): BloomBoxData {
  const [id, d1] = getNextId(data);
  return {
    ...d1,
    resources: [...d1.resources, {
      id, skillId: input.skillId, type: input.type,
      title: sanitizeText(input.title, 200),
      url: sanitizeUrl(input.url ?? ""),
      content: sanitizeText(input.content ?? "", 2000),
      createdAt: new Date().toISOString(),
    }],
  };
}

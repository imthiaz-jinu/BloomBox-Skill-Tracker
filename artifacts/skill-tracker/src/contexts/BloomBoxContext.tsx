import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from "react";
import {
  BloomBoxData, StoredProfile, StoredResource, SkillWithStats, SessionWithSkill,
  ActivityItem, GrowthPoint, DashboardSummary,
  CreateSkillInput, CreateSessionInput, CreateResourceInput,
  loadData, saveData,
  enrichSkills, enrichSessions,
  computeSummary, computeGrowth, computeActivity,
  sanitizedCreateSkill, sanitizedCreateSession, sanitizedCreateResource,
} from "@/lib/bloombox-store";
import { sanitizeText } from "@/lib/sanitize";

interface BloomBoxContextValue {
  profile: StoredProfile;
  updateProfile: (updates: { name: string; bio?: string; goal?: string }) => void;

  skills: SkillWithStats[];
  getSkill: (id: number) => SkillWithStats | undefined;
  createSkill: (input: CreateSkillInput) => void;
  deleteSkill: (id: number) => void;

  sessions: SessionWithSkill[];
  getSkillSessions: (skillId: number) => SessionWithSkill[];
  createSession: (input: CreateSessionInput) => void;
  deleteSession: (id: number) => void;

  getSkillResources: (skillId: number) => StoredResource[];
  createResource: (input: CreateResourceInput) => void;
  deleteResource: (id: number) => void;

  getScratchpad: (skillId: number) => string;
  upsertScratchpad: (skillId: number, content: string) => void;

  summary: DashboardSummary;
  growth: GrowthPoint[];
  activity: ActivityItem[];
}

const BloomBoxContext = createContext<BloomBoxContextValue | null>(null);

export function BloomBoxProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BloomBoxData>(loadData);

  // Single dispatcher — all mutations go through here so saving is never forgotten
  const mutate = useCallback((updater: (d: BloomBoxData) => BloomBoxData) => {
    setData((prev) => {
      const next = updater(prev);
      saveData(next);
      return next;
    });
  }, []);

  // Memoised enriched views — only recompute when underlying raw arrays change
  const skills   = useMemo(() => enrichSkills(data.skills, data.sessions),   [data.skills, data.sessions]);
  const sessions = useMemo(() => enrichSessions(data.sessions, data.skills), [data.sessions, data.skills]);
  const summary  = useMemo(() => computeSummary(data),                        [data]);
  const growth   = useMemo(() => computeGrowth(data.sessions),                [data.sessions]);
  const activity = useMemo(() => computeActivity(data.sessions, data.skills), [data.sessions, data.skills]);

  const value = useMemo<BloomBoxContextValue>(() => ({
    // ── Profile ───────────────────────────────────────────────────────────────
    profile: data.profile,
    updateProfile: ({ name, bio = "", goal = "" }) =>
      mutate((d) => ({
        ...d,
        profile: {
          ...d.profile,
          name: sanitizeText(name, 100),
          bio:  sanitizeText(bio,  500),
          goal: sanitizeText(goal, 200),
        },
      })),

    // ── Skills ────────────────────────────────────────────────────────────────
    skills,
    getSkill: (id) => skills.find((s) => s.id === id),
    createSkill: (input) => mutate((d) => sanitizedCreateSkill(d, input)),
    deleteSkill: (id) =>
      mutate((d) => ({
        ...d,
        skills:     d.skills.filter((s)   => s.id !== id),
        sessions:   d.sessions.filter((s) => s.skillId !== id),
        resources:  d.resources.filter((r) => r.skillId !== id),
        scratchpads: Object.fromEntries(
          Object.entries(d.scratchpads).filter(([k]) => k !== String(id))
        ),
      })),

    // ── Sessions ──────────────────────────────────────────────────────────────
    sessions,
    getSkillSessions: (skillId) => sessions.filter((s) => s.skillId === skillId),
    createSession: (input) => mutate((d) => sanitizedCreateSession(d, input)),
    deleteSession: (id)    => mutate((d) => ({ ...d, sessions:  d.sessions.filter((s)  => s.id !== id) })),

    // ── Resources ─────────────────────────────────────────────────────────────
    getSkillResources: (skillId) => data.resources.filter((r) => r.skillId === skillId),
    createResource: (input) => mutate((d) => sanitizedCreateResource(d, input)),
    deleteResource: (id)    => mutate((d) => ({ ...d, resources: d.resources.filter((r) => r.id !== id) })),

    // ── Scratchpad ────────────────────────────────────────────────────────────
    getScratchpad: (skillId) => data.scratchpads[String(skillId)] ?? "",
    upsertScratchpad: (skillId, content) =>
      mutate((d) => ({
        ...d,
        scratchpads: { ...d.scratchpads, [String(skillId)]: sanitizeText(content, 50_000) },
      })),

    // ── Dashboard ─────────────────────────────────────────────────────────────
    summary,
    growth,
    activity,
  }), [data, skills, sessions, summary, growth, activity, mutate]);

  return <BloomBoxContext.Provider value={value}>{children}</BloomBoxContext.Provider>;
}

export function useBloomBox() {
  const ctx = useContext(BloomBoxContext);
  if (!ctx) throw new Error("useBloomBox must be used within <BloomBoxProvider>");
  return ctx;
}

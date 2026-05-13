import { Router, type IRouter } from "express";
import { sql, eq, gte } from "drizzle-orm";
import { db, skillsTable, sessionsTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetActivityFeedResponse,
  GetGrowthStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [skillCount] = await db.select({ count: sql<number>`count(*)` }).from(skillsTable);
  const [sessionStats] = await db.select({
    totalMinutes: sql<number>`coalesce(sum(${sessionsTable.durationMinutes}), 0)`,
    totalSessions: sql<number>`count(*)`,
    avgRating: sql<number>`avg(${sessionsTable.selfRating})`,
  }).from(sessionsTable);

  const topSkillRow = await db
    .select({
      name: skillsTable.name,
      totalMinutes: sql<number>`coalesce(sum(${sessionsTable.durationMinutes}), 0)`,
    })
    .from(sessionsTable)
    .innerJoin(skillsTable, eq(sessionsTable.skillId, skillsTable.id))
    .groupBy(skillsTable.id, skillsTable.name)
    .orderBy(sql`sum(${sessionsTable.durationMinutes}) desc`)
    .limit(1);

  // Calculate streak: count consecutive days with at least one session ending today/yesterday
  const recentDays = await db
    .select({ date: sessionsTable.date })
    .from(sessionsTable)
    .groupBy(sessionsTable.date)
    .orderBy(sql`${sessionsTable.date} desc`)
    .limit(60);

  let streakDays = 0;
  if (recentDays.length > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateSet = new Set(recentDays.map((r) => r.date));
    let current = new Date(today);
    // Allow streak to count if today or yesterday had a session
    const fmt = (d: Date) => d.toISOString().split("T")[0];
    if (!dateSet.has(fmt(current))) {
      current.setDate(current.getDate() - 1);
    }
    while (dateSet.has(fmt(current))) {
      streakDays++;
      current.setDate(current.getDate() - 1);
    }
  }

  res.json(
    GetDashboardSummaryResponse.parse({
      totalSkills: Number(skillCount?.count ?? 0),
      totalMinutes: Number(sessionStats?.totalMinutes ?? 0),
      totalSessions: Number(sessionStats?.totalSessions ?? 0),
      streakDays,
      topSkill: topSkillRow[0]?.name ?? null,
      avgRating: sessionStats?.avgRating ? Number(Number(sessionStats.avgRating).toFixed(1)) : null,
    }),
  );
});

router.get("/dashboard/activity", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: sessionsTable.id,
      skillId: sessionsTable.skillId,
      skillName: skillsTable.name,
      skillColor: skillsTable.color,
      durationMinutes: sessionsTable.durationMinutes,
      selfRating: sessionsTable.selfRating,
      notes: sessionsTable.notes,
      date: sessionsTable.date,
    })
    .from(sessionsTable)
    .innerJoin(skillsTable, eq(sessionsTable.skillId, skillsTable.id))
    .orderBy(sql`${sessionsTable.date} desc, ${sessionsTable.createdAt} desc`)
    .limit(10);

  res.json(GetActivityFeedResponse.parse(rows));
});

router.get("/dashboard/growth", async (_req, res): Promise<void> => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const fromDate = thirtyDaysAgo.toISOString().split("T")[0];

  const rows = await db
    .select({
      date: sessionsTable.date,
      minutes: sql<number>`sum(${sessionsTable.durationMinutes})`,
      sessions: sql<number>`count(*)`,
    })
    .from(sessionsTable)
    .where(gte(sessionsTable.date, fromDate))
    .groupBy(sessionsTable.date)
    .orderBy(sessionsTable.date);

  // Fill in missing days with zeros
  const dataMap = new Map(rows.map((r) => [r.date, r]));
  const result = [];
  for (let i = 30; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const entry = dataMap.get(dateStr);
    result.push({
      date: dateStr,
      minutes: entry ? Number(entry.minutes) : 0,
      sessions: entry ? Number(entry.sessions) : 0,
    });
  }

  res.json(GetGrowthStatsResponse.parse(result));
});

export default router;

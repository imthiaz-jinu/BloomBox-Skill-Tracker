import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, skillsTable, sessionsTable, resourcesTable, scratchpadsTable } from "@workspace/db";
import {
  CreateSkillBody,
  GetSkillParams,
  GetSkillResponse,
  UpdateSkillParams,
  UpdateSkillBody,
  UpdateSkillResponse,
  DeleteSkillParams,
  ListSkillsResponse,
  ListSkillSessionsParams,
  ListSkillSessionsResponse,
  ListSkillResourcesParams,
  ListSkillResourcesResponse,
  GetScratchpadParams,
  GetScratchpadResponse,
  UpsertScratchpadParams,
  UpsertScratchpadBody,
  UpsertScratchpadResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function parseId(raw: unknown): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const n = parseInt(String(str), 10);
  return isNaN(n) ? null : n;
}

router.get("/skills", async (_req, res): Promise<void> => {
  const skills = await db.select().from(skillsTable).orderBy(skillsTable.createdAt);

  const skillsWithStats = await Promise.all(
    skills.map(async (skill) => {
      const [stats] = await db
        .select({
          totalMinutes: sql<number>`coalesce(sum(${sessionsTable.durationMinutes}), 0)`,
          sessionCount: sql<number>`count(*)`,
        })
        .from(sessionsTable)
        .where(eq(sessionsTable.skillId, skill.id));
      return {
        ...skill,
        totalMinutes: Number(stats?.totalMinutes ?? 0),
        sessionCount: Number(stats?.sessionCount ?? 0),
        createdAt: skill.createdAt.toISOString(),
        updatedAt: skill.updatedAt.toISOString(),
      };
    }),
  );

  res.json(ListSkillsResponse.parse(skillsWithStats));
});

router.post("/skills", async (req, res): Promise<void> => {
  const parsed = CreateSkillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [skill] = await db.insert(skillsTable).values(parsed.data).returning();
  res.status(201).json(
    GetSkillResponse.parse({
      ...skill,
      totalMinutes: 0,
      sessionCount: 0,
      createdAt: skill.createdAt.toISOString(),
      updatedAt: skill.updatedAt.toISOString(),
    }),
  );
});

router.get("/skills/:id", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = GetSkillParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, params.data.id));
  if (!skill) { res.status(404).json({ error: "Skill not found" }); return; }

  const [stats] = await db
    .select({
      totalMinutes: sql<number>`coalesce(sum(${sessionsTable.durationMinutes}), 0)`,
      sessionCount: sql<number>`count(*)`,
    })
    .from(sessionsTable)
    .where(eq(sessionsTable.skillId, skill.id));

  res.json(
    GetSkillResponse.parse({
      ...skill,
      totalMinutes: Number(stats?.totalMinutes ?? 0),
      sessionCount: Number(stats?.sessionCount ?? 0),
      createdAt: skill.createdAt.toISOString(),
      updatedAt: skill.updatedAt.toISOString(),
    }),
  );
});

router.patch("/skills/:id", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = UpdateSkillParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = UpdateSkillBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [skill] = await db
    .update(skillsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(skillsTable.id, params.data.id))
    .returning();
  if (!skill) { res.status(404).json({ error: "Skill not found" }); return; }

  const [stats] = await db
    .select({
      totalMinutes: sql<number>`coalesce(sum(${sessionsTable.durationMinutes}), 0)`,
      sessionCount: sql<number>`count(*)`,
    })
    .from(sessionsTable)
    .where(eq(sessionsTable.skillId, skill.id));

  res.json(
    UpdateSkillResponse.parse({
      ...skill,
      totalMinutes: Number(stats?.totalMinutes ?? 0),
      sessionCount: Number(stats?.sessionCount ?? 0),
      createdAt: skill.createdAt.toISOString(),
      updatedAt: skill.updatedAt.toISOString(),
    }),
  );
});

router.delete("/skills/:id", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = DeleteSkillParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [skill] = await db.delete(skillsTable).where(eq(skillsTable.id, params.data.id)).returning();
  if (!skill) { res.status(404).json({ error: "Skill not found" }); return; }
  res.sendStatus(204);
});

router.get("/skills/:id/sessions", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = ListSkillSessionsParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const rows = await db
    .select({
      id: sessionsTable.id,
      skillId: sessionsTable.skillId,
      skillName: skillsTable.name,
      durationMinutes: sessionsTable.durationMinutes,
      selfRating: sessionsTable.selfRating,
      notes: sessionsTable.notes,
      date: sessionsTable.date,
      createdAt: sessionsTable.createdAt,
    })
    .from(sessionsTable)
    .innerJoin(skillsTable, eq(sessionsTable.skillId, skillsTable.id))
    .where(eq(sessionsTable.skillId, params.data.id))
    .orderBy(sql`${sessionsTable.date} desc`);

  res.json(ListSkillSessionsResponse.parse(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))));
});

router.get("/skills/:id/resources", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = ListSkillResourcesParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const rows = await db
    .select({
      id: resourcesTable.id,
      skillId: resourcesTable.skillId,
      skillName: skillsTable.name,
      title: resourcesTable.title,
      url: resourcesTable.url,
      type: resourcesTable.type,
      content: resourcesTable.content,
      createdAt: resourcesTable.createdAt,
    })
    .from(resourcesTable)
    .innerJoin(skillsTable, eq(resourcesTable.skillId, skillsTable.id))
    .where(eq(resourcesTable.skillId, params.data.id))
    .orderBy(resourcesTable.createdAt);

  res.json(ListSkillResourcesResponse.parse(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))));
});

router.get("/skills/:id/scratchpad", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = GetScratchpadParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  let [pad] = await db.select().from(scratchpadsTable).where(eq(scratchpadsTable.skillId, params.data.id));
  if (!pad) {
    [pad] = await db.insert(scratchpadsTable).values({ skillId: params.data.id, content: "" }).returning();
  }
  res.json(GetScratchpadResponse.parse({ ...pad, updatedAt: pad.updatedAt.toISOString() }));
});

router.put("/skills/:id/scratchpad", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = UpsertScratchpadParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = UpsertScratchpadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const existing = await db.select().from(scratchpadsTable).where(eq(scratchpadsTable.skillId, params.data.id));
  let pad;
  if (existing.length === 0) {
    [pad] = await db.insert(scratchpadsTable).values({ skillId: params.data.id, content: parsed.data.content, updatedAt: new Date() }).returning();
  } else {
    [pad] = await db.update(scratchpadsTable)
      .set({ content: parsed.data.content, updatedAt: new Date() })
      .where(eq(scratchpadsTable.skillId, params.data.id))
      .returning();
  }
  res.json(UpsertScratchpadResponse.parse({ ...pad, updatedAt: pad.updatedAt.toISOString() }));
});

export default router;

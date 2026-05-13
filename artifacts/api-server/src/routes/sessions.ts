import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, sessionsTable, skillsTable } from "@workspace/db";
import {
  CreateSessionBody,
  UpdateSessionParams,
  UpdateSessionBody,
  UpdateSessionResponse,
  DeleteSessionParams,
  ListSessionsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function parseId(raw: unknown): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const n = parseInt(String(str), 10);
  return isNaN(n) ? null : n;
}

router.get("/sessions", async (_req, res): Promise<void> => {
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
    .orderBy(sql`${sessionsTable.date} desc`)
    .limit(50);

  res.json(ListSessionsResponse.parse(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))));
});

router.post("/sessions", async (req, res): Promise<void> => {
  const parsed = CreateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, parsed.data.skillId));
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }

  const [session] = await db.insert(sessionsTable).values(parsed.data).returning();
  res.status(201).json({
    ...session,
    skillName: skill.name,
    createdAt: session.createdAt.toISOString(),
  });
});

router.patch("/sessions/:id", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = UpdateSessionParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = UpdateSessionBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [session] = await db
    .update(sessionsTable)
    .set(parsed.data)
    .where(eq(sessionsTable.id, params.data.id))
    .returning();
  if (!session) { res.status(404).json({ error: "Session not found" }); return; }

  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, session.skillId));

  res.json(UpdateSessionResponse.parse({
    ...session,
    skillName: skill?.name ?? "",
    createdAt: session.createdAt.toISOString(),
  }));
});

router.delete("/sessions/:id", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = DeleteSessionParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [session] = await db.delete(sessionsTable).where(eq(sessionsTable.id, params.data.id)).returning();
  if (!session) { res.status(404).json({ error: "Session not found" }); return; }
  res.sendStatus(204);
});

export default router;

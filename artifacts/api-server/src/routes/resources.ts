import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, resourcesTable, skillsTable } from "@workspace/db";
import {
  CreateResourceBody,
  UpdateResourceParams,
  UpdateResourceBody,
  UpdateResourceResponse,
  DeleteResourceParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function parseId(raw: unknown): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const n = parseInt(String(str), 10);
  return isNaN(n) ? null : n;
}

router.post("/resources", async (req, res): Promise<void> => {
  const parsed = CreateResourceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, parsed.data.skillId));
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }

  const [resource] = await db.insert(resourcesTable).values(parsed.data).returning();
  res.status(201).json({
    ...resource,
    skillName: skill.name,
    createdAt: resource.createdAt.toISOString(),
  });
});

router.patch("/resources/:id", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = UpdateResourceParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = UpdateResourceBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [resource] = await db
    .update(resourcesTable)
    .set(parsed.data)
    .where(eq(resourcesTable.id, params.data.id))
    .returning();
  if (!resource) { res.status(404).json({ error: "Resource not found" }); return; }

  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, resource.skillId));

  res.json(UpdateResourceResponse.parse({
    ...resource,
    skillName: skill?.name ?? "",
    createdAt: resource.createdAt.toISOString(),
  }));
});

router.delete("/resources/:id", async (req, res): Promise<void> => {
  const id = parseId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const params = DeleteResourceParams.safeParse({ id });
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [resource] = await db.delete(resourcesTable).where(eq(resourcesTable.id, params.data.id)).returning();
  if (!resource) { res.status(404).json({ error: "Resource not found" }); return; }
  res.sendStatus(204);
});

export default router;

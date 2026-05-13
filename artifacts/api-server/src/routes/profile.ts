import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, profilesTable } from "@workspace/db";
import { UpdateProfileBody, GetProfileResponse, UpdateProfileResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/profile", async (req, res): Promise<void> => {
  const profiles = await db.select().from(profilesTable).limit(1);
  if (profiles.length === 0) {
    const [profile] = await db.insert(profilesTable).values({ name: "Learner" }).returning();
    res.json(GetProfileResponse.parse({ ...profile, createdAt: profile.createdAt.toISOString() }));
    return;
  }
  const profile = profiles[0];
  res.json(GetProfileResponse.parse({ ...profile, createdAt: profile.createdAt.toISOString() }));
});

router.put("/profile", async (req, res): Promise<void> => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const profiles = await db.select().from(profilesTable).limit(1);
  let profile;
  if (profiles.length === 0) {
    [profile] = await db.insert(profilesTable).values(parsed.data).returning();
  } else {
    [profile] = await db.update(profilesTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(profilesTable.id, profiles[0].id))
      .returning();
  }
  res.json(UpdateProfileResponse.parse({ ...profile, createdAt: profile.createdAt.toISOString() }));
});

export default router;

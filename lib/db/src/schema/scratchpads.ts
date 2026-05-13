import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { skillsTable } from "./skills";

export const scratchpadsTable = pgTable("scratchpads", {
  id: serial("id").primaryKey(),
  skillId: integer("skill_id").notNull().unique().references(() => skillsTable.id, { onDelete: "cascade" }),
  content: text("content").notNull().default(""),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertScratchpadSchema = createInsertSchema(scratchpadsTable).omit({ id: true });
export type InsertScratchpad = z.infer<typeof insertScratchpadSchema>;
export type Scratchpad = typeof scratchpadsTable.$inferSelect;

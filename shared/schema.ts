import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const giveaways = pgTable("giveaways", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  status: text("status").notNull().default('idle'), // idle, active, paused, completed
  winnerId: integer("winner_id"),
});

export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  giveawayId: integer("giveaway_id").notNull(),
  name: text("name").notNull(),
  identifier: text("identifier").notNull(), // IP hash, fingerprint, or local UUID
  joinedAt: timestamp("created_at").defaultNow(),
});

export const insertGiveawaySchema = createInsertSchema(giveaways).omit({ id: true });
export const insertParticipantSchema = createInsertSchema(participants).omit({ id: true, joinedAt: true });

export type Giveaway = typeof giveaways.$inferSelect;
export type InsertGiveaway = z.infer<typeof insertGiveawaySchema>;

export type Participant = typeof participants.$inferSelect;
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;

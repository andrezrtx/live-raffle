import { db } from "./db";
import {
  giveaways,
  participants,
  type Giveaway,
  type InsertGiveaway,
  type Participant,
  type InsertParticipant
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getLatestGiveaway(): Promise<Giveaway | undefined>;
  createGiveaway(giveaway: InsertGiveaway): Promise<Giveaway>;
  updateGiveawayStatus(id: number, status: string): Promise<Giveaway | undefined>;
  setGiveawayWinner(id: number, winnerId: number): Promise<Giveaway | undefined>;
  
  getParticipants(giveawayId: number): Promise<Participant[]>;
  getParticipantByIdentifier(giveawayId: number, identifier: string): Promise<Participant | undefined>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  clearParticipants(giveawayId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getLatestGiveaway(): Promise<Giveaway | undefined> {
    const [latest] = await db.select().from(giveaways).orderBy(desc(giveaways.id)).limit(1);
    return latest;
  }

  async createGiveaway(insertGiveaway: InsertGiveaway): Promise<Giveaway> {
    const [giveaway] = await db.insert(giveaways).values(insertGiveaway).returning();
    return giveaway;
  }

  async updateGiveawayStatus(id: number, status: string): Promise<Giveaway | undefined> {
    const [updated] = await db.update(giveaways)
      .set({ status })
      .where(eq(giveaways.id, id))
      .returning();
    return updated;
  }

  async setGiveawayWinner(id: number, winnerId: number): Promise<Giveaway | undefined> {
    const [updated] = await db.update(giveaways)
      .set({ winnerId, status: 'completed' })
      .where(eq(giveaways.id, id))
      .returning();
    return updated;
  }

  async getParticipants(giveawayId: number): Promise<Participant[]> {
    return await db.select().from(participants).where(eq(participants.giveawayId, giveawayId));
  }

  async getParticipantByIdentifier(giveawayId: number, identifier: string): Promise<Participant | undefined> {
    const [participant] = await db.select()
      .from(participants)
      .where(and(eq(participants.giveawayId, giveawayId), eq(participants.identifier, identifier)))
      .limit(1);
    return participant;
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const [participant] = await db.insert(participants).values(insertParticipant).returning();
    return participant;
  }

  async clearParticipants(giveawayId: number): Promise<void> {
    await db.delete(participants).where(eq(participants.giveawayId, giveawayId));
  }
}

export const storage = new DatabaseStorage();

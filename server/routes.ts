import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, WS_EVENTS } from "@shared/routes";
import { z } from "zod";
import { WebSocketServer, WebSocket } from "ws";
import { requireAdmin, isValidAdminPassword } from "./auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  const clients = new Set<WebSocket>();

  wss.on("connection", (ws) => {
    clients.add(ws);
    ws.on("close", () => clients.delete(ws));
  });

  function broadcast(type: string, payload: any) {
    const message = JSON.stringify({ type, payload });
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  }

  app.post("/api/admin/login", (req, res) => {
    if (!process.env.ADMIN_PASSWORD) {
      return res
        .status(503)
        .json({ message: "ADMIN_PASSWORD no está configurada en el servidor" });
    }
    if (!isValidAdminPassword(req.body?.password)) {
      return res.status(401).json({ message: "Contraseña incorrecta" });
    }
    res.json({ ok: true });
  });

  app.get(api.giveaways.getLatest.path, async (req, res) => {
    const giveaway = await storage.getLatestGiveaway();
    let parts: any[] = [];
    if (giveaway) {
      parts = await storage.getParticipants(giveaway.id);
    }
    res.json({
      giveaway: giveaway || null,
      participants: parts,
      totalParticipants: parts.length,
    });
  });

  app.post(api.giveaways.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.giveaways.create.input.parse(req.body);
      const giveaway = await storage.createGiveaway(input);
      broadcast(WS_EVENTS.STATE_UPDATE, giveaway);
      res.status(201).json(giveaway);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.patch(api.giveaways.updateStatus.path, requireAdmin, async (req, res) => {
    try {
      const id = parseInt(String(req.params.id));
      const input = api.giveaways.updateStatus.input.parse(req.body);
      const updated = await storage.updateGiveawayStatus(id, input.status);
      if (!updated) {
        return res.status(404).json({ message: "Giveaway not found" });
      }
      broadcast(WS_EVENTS.STATE_UPDATE, updated);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.post(api.giveaways.drawWinner.path, requireAdmin, async (req, res) => {
    const id = parseInt(String(req.params.id));
    const parts = await storage.getParticipants(id);
    if (parts.length === 0) {
      return res.status(400).json({ message: "No participants to draw from" });
    }
    const winner = parts[Math.floor(Math.random() * parts.length)];
    const updated = await storage.setGiveawayWinner(id, winner.id);
    if (!updated) {
      return res.status(404).json({ message: "Giveaway not found" });
    }
    broadcast(WS_EVENTS.WINNER_DRAWN, { giveaway: updated, winner });
    res.json(updated);
  });

  app.post(api.giveaways.reset.path, requireAdmin, async (req, res) => {
    const id = parseInt(String(req.params.id));
    await storage.clearParticipants(id);
    const updated = await storage.updateGiveawayStatus(id, 'idle');
    if (!updated) {
      return res.status(404).json({ message: "Giveaway not found" });
    }
    broadcast(WS_EVENTS.STATE_UPDATE, updated);
    res.json(updated);
  });

  app.post(api.participants.join.path, async (req, res) => {
    try {
      const giveawayId = parseInt(String(req.params.id));
      const giveaway = await storage.getLatestGiveaway();
      if (!giveaway || giveaway.id !== giveawayId) {
        return res.status(400).json({ message: "Invalid giveaway" });
      }
      if (giveaway.status !== 'active') {
        return res.status(400).json({ message: "Giveaway is not active" });
      }

      const input = api.participants.join.input.parse(req.body);
      const existing = await storage.getParticipantByIdentifier(giveawayId, input.identifier);
      if (existing) {
        return res.status(200).json(existing);
      }

      const participant = await storage.createParticipant({
        giveawayId,
        identifier: input.identifier,
        name: input.name,
      });

      broadcast(WS_EVENTS.PARTICIPANT_JOINED, participant);
      res.status(201).json(participant);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // Seed initial DB state
  async function seedDatabase() {
    let latest = await storage.getLatestGiveaway();
    if (!latest) {
      latest = await storage.createGiveaway({ title: "Welcome Giveaway" });
    }
  }
  
  seedDatabase().catch(console.error);

  return httpServer;
}

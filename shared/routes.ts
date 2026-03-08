import { z } from 'zod';
import { insertGiveawaySchema, insertParticipantSchema, giveaways, participants } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  giveaways: {
    getLatest: {
      method: 'GET' as const,
      path: '/api/giveaways/latest' as const,
      responses: {
        200: z.object({
          giveaway: z.custom<typeof giveaways.$inferSelect>().nullable(),
          participants: z.array(z.custom<typeof participants.$inferSelect>()),
          totalParticipants: z.number(),
        }),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/giveaways' as const,
      input: z.object({ title: z.string() }),
      responses: {
        201: z.custom<typeof giveaways.$inferSelect>(),
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/giveaways/:id/status' as const,
      input: z.object({ status: z.enum(['idle', 'active', 'paused', 'completed']) }),
      responses: {
        200: z.custom<typeof giveaways.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    drawWinner: {
      method: 'POST' as const,
      path: '/api/giveaways/:id/draw' as const,
      responses: {
        200: z.custom<typeof giveaways.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    reset: {
      method: 'POST' as const,
      path: '/api/giveaways/:id/reset' as const,
      responses: {
        200: z.custom<typeof giveaways.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  participants: {
    join: {
      method: 'POST' as const,
      path: '/api/giveaways/:id/join' as const,
      input: z.object({ identifier: z.string(), name: z.string() }),
      responses: {
        201: z.custom<typeof participants.$inferSelect>(),
        200: z.custom<typeof participants.$inferSelect>(), // if already joined
        400: errorSchemas.validation,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export const WS_EVENTS = {
  STATE_UPDATE: 'state-update',
  PARTICIPANT_JOINED: 'participant-joined',
  WINNER_DRAWN: 'winner-drawn',
} as const;

export interface WsMessage<T = unknown> {
  type: keyof typeof WS_EVENTS | string;
  payload: T;
}

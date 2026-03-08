import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, WS_EVENTS } from "@shared/routes";

export function useGiveawayWs() {
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Only connect in browser
    if (typeof window === 'undefined') return;

    const connect = () => {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        console.log("[WS] Connected to live giveaway events");
      };

      socket.onmessage = (event) => {
        try {
          const { type, payload } = JSON.parse(event.data);
          
          if (type === WS_EVENTS.PARTICIPANT_JOINED) {
            // Optimistic update for blazing fast UI
            queryClient.setQueryData([api.giveaways.getLatest.path], (old: any) => {
              if (!old) return old;
              
              // Avoid duplicates
              const exists = old.participants?.some((p: any) => p.id === payload.id);
              if (exists) return old;

              return {
                ...old,
                participants: [payload, ...(old.participants || [])],
                totalParticipants: (old.totalParticipants || 0) + 1
              };
            });
          } else if (type === WS_EVENTS.STATE_UPDATE || type === WS_EVENTS.WINNER_DRAWN) {
            // Full refresh for state changes and winner drawn to get the winner data
            queryClient.invalidateQueries({ queryKey: [api.giveaways.getLatest.path] });
          }
        } catch (err) {
          console.error('[WS] Message parse error:', err);
        }
      };

      socket.onclose = () => {
        // Simple reconnect logic with 3s backoff
        setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [queryClient]);
}

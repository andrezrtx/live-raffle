import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { adminHeaders } from "@/lib/admin-auth";

// ============================================
// HOOKS FOR GIVEAWAY & PARTICIPANT API
// ============================================

export function useLatestGiveaway() {
  return useQuery({
    queryKey: [api.giveaways.getLatest.path],
    queryFn: async () => {
      const res = await fetch(api.giveaways.getLatest.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch latest giveaway");
      return api.giveaways.getLatest.responses[200].parse(await res.json());
    },
  });
}

export function useCreateGiveaway() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { title: string }) => {
      const res = await fetch(api.giveaways.create.path, {
        method: api.giveaways.create.method,
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create giveaway");
      return api.giveaways.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.giveaways.getLatest.path] }),
  });
}

export function useUpdateGiveawayStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: 'idle' | 'active' | 'paused' | 'completed' }) => {
      const url = buildUrl(api.giveaways.updateStatus.path, { id });
      const res = await fetch(url, {
        method: api.giveaways.updateStatus.method,
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update status");
      return api.giveaways.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.giveaways.getLatest.path] }),
  });
}

export function useDrawWinner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.giveaways.drawWinner.path, { id });
      const res = await fetch(url, {
        method: api.giveaways.drawWinner.method,
        headers: adminHeaders(),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = await res.json();
          throw new Error(err.message || "Cannot draw winner");
        }
        throw new Error("Failed to draw winner");
      }
      return api.giveaways.drawWinner.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.giveaways.getLatest.path] }),
  });
}

export function useResetGiveaway() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.giveaways.reset.path, { id });
      const res = await fetch(url, {
        method: api.giveaways.reset.method,
        headers: adminHeaders(),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to reset giveaway");
      return api.giveaways.reset.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.giveaways.getLatest.path] }),
  });
}

export function useJoinGiveaway() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { identifier: string; name: string } }) => {
      const url = buildUrl(api.participants.join.path, { id });
      const res = await fetch(url, {
        method: api.participants.join.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Failed to join giveaway");
      }
      // Can be 200 (already joined) or 201 (new join)
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.giveaways.getLatest.path] }),
  });
}

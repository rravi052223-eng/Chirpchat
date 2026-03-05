import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Message } from "../backend.d.ts";
import { useActor } from "./useActor";

export type { Message };

export function useGetMessages() {
  const { actor, isFetching } = useActor();
  return useQuery<Message[]>({
    queryKey: ["messages"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMessages();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3000,
    staleTime: 0,
  });
}

export function usePostMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      username,
      text,
    }: {
      username: string;
      text: string;
    }) => {
      if (!actor) throw new Error("No actor available");
      return actor.postMessage(username, text);
    },
    onSuccess: (newMessages) => {
      queryClient.setQueryData<Message[]>(["messages"], (prev) => {
        const existing: Message[] = prev ?? [];
        const existingIds = new Set(existing.map((m) => m.id.toString()));
        const merged: Message[] = [
          ...existing,
          ...newMessages.filter((m) => !existingIds.has(m.id.toString())),
        ];
        merged.sort((a, b) => Number(a.timestamp - b.timestamp));
        return merged;
      });
    },
  });
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { getConversations } from "../services/chat-service";
import { sortConversations } from "@/lib/sort-conversations";

export function useConversations(enabled = true) {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
    enabled,
    select: sortConversations,
  });
}

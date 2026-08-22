"use client";

import { useQuery } from "@tanstack/react-query";
import { getMessages } from "../services/chat-service";
import { queryClient } from "@/lib/query-client";

export const conversationMessagesQueryKey = (conversationId) => [
  "conversation-messages",
  conversationId,
];

export function addMessageToCachedConversation(conversationId, message) {
  if (!conversationId || !message?._id) return;
  queryClient.setQueryData(
    conversationMessagesQueryKey(conversationId),
    (current) => {
      if (!current) return current;
      if (current.messages.some((item) => item._id === message._id)) {
        return current;
      }
      return {
        ...current,
        messages: [...current.messages, message],
      };
    },
  );
}

async function fetchConversationMessages(conversationId) {
  const data = await getMessages(conversationId, { limit: 20 });
  return {
    messages: [...(data.messages || [])].reverse(),
    hasMore: Boolean(data.hasMore),
  };
}

export function useConversationMessages(conversationId) {
  return useQuery({
    queryKey: conversationMessagesQueryKey(conversationId),
    queryFn: () => fetchConversationMessages(conversationId),
    enabled: Boolean(conversationId),
  });
}

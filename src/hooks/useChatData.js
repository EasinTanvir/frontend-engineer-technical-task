"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getId } from "@/lib/chat/format";
import { useConversations } from "./useConversations";
import { useCurrentUser } from "./useCurrentUser";

export function useChatData(enabled) {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState("connecting");
  const [error, setError] = useState("");
  const [membershipChange, setMembershipChange] = useState(null);

  const selfLeavingConversationRef = useRef(null);

  const currentUserQuery = useCurrentUser(enabled);
  const conversationsQuery = useConversations(enabled);

  const user = currentUserQuery.data ?? null;
  const conversations = conversationsQuery.data ?? [];

  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    if (currentUserQuery.error || conversationsQuery.error) {
      setError("We couldn't load your chats. Try refreshing the page.");
      return;
    }
    if (currentUserQuery.data && conversationsQuery.data) {
      setError("");

      setStatus((current) => (current === "connecting" ? "online" : current));
    }
  }, [
    conversationsQuery.data,
    conversationsQuery.error,
    currentUserQuery.data,
    currentUserQuery.error,
  ]);

  const refreshConversations = useCallback(async () => {
    const result = await conversationsQuery.refetch();
    return result.data ?? [];
  }, [conversationsQuery.refetch]);

  const applyConversation = useCallback(
    (payload, directContact) => {
      const conversation = payload?.conversation || payload;
      if (!conversation?._id) return;

      const normalized = {
        ...conversation,
        ...(directContact && !conversation.participant
          ? { type: conversation.type || "direct", participant: directContact }
          : {}),
      };

      const isMember = normalized.participants?.some(
        (participant) => getId(participant) === userRef.current?._id,
      );

      if (normalized.type === "group" && isMember) {
        setMembershipChange((current) =>
          current?.conversation?._id === normalized._id ? null : current,
        );
        if (selfLeavingConversationRef.current === normalized._id) {
          selfLeavingConversationRef.current = null;
        }
      }

      const removedFromGroup =
        normalized.type === "group" &&
        Array.isArray(normalized.participants) &&
        userRef.current?._id &&
        !normalized.participants.some(
          (participant) => getId(participant) === userRef.current._id,
        );

      if (removedFromGroup) {
        queryClient.setQueryData(["conversations"], (items = []) =>
          items.filter((item) => item._id !== normalized._id),
        );
        setMembershipChange({
          conversation: normalized,
          type:
            selfLeavingConversationRef.current === normalized._id
              ? "left"
              : "removed",
        });
        selfLeavingConversationRef.current = null;
        return;
      }

      queryClient.setQueryData(["conversations"], (items = []) => [
        normalized,
        ...items.filter((item) => item._id !== conversation._id),
      ]);
    },
    [queryClient],
  );

  const applyMessagePreview = useCallback(
    (conversationId, message) => {
      if (!conversationId || !message) return;

      queryClient.setQueryData(["conversations"], (items = []) => {
        const conversation = items.find((item) => item._id === conversationId);
        if (!conversation) return items;
        return [
          {
            ...conversation,
            lastMessage: {
              text: message.text,
              sender: message.sender,
              createdAt: message.createdAt,
            },
            updatedAt: message.createdAt || conversation.updatedAt,
          },
          ...items.filter((item) => item._id !== conversationId),
        ];
      });
    },
    [queryClient],
  );

  const markSelfLeaving = useCallback((conversationId) => {
    selfLeavingConversationRef.current = conversationId;
  }, []);

  const clearSelfLeaving = useCallback((conversationId) => {
    if (selfLeavingConversationRef.current === conversationId) {
      selfLeavingConversationRef.current = null;
    }
  }, []);

  return {
    user,
    conversations,
    status,
    setStatus,
    error,
    setError,
    membershipChange,
    conversationsRef,
    userRef,
    refreshConversations,
    applyConversation,
    applyMessagePreview,
    markSelfLeaving,
    clearSelfLeaving,
  };
}

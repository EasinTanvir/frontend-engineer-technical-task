"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { SOCKET_URL } from "@/lib/api/config";
import { getId } from "@/lib/chat/format";
import { addMessageToCachedConversation } from "./useConversationMessages";

export function useChatSocket({
  token,
  tokenReady,
  applyConversation,
  applyMessagePreview,
  refreshConversations,
  conversationsRef,
  userRef,
  setStatus,
  setError,
}) {
  const queryClient = useQueryClient();

  const [lastMessage, setLastMessage] = useState(null);
  const [unreadByConversation, setUnreadByConversation] = useState({});

  const socketRef = useRef(null);
  const activeConversationIdRef = useRef(null);
  const unknownConversationRefreshesRef = useRef(new Set());

  const applyConversationRef = useRef(applyConversation);
  const applyMessagePreviewRef = useRef(applyMessagePreview);
  const refreshConversationsRef = useRef(refreshConversations);
  useEffect(() => {
    applyConversationRef.current = applyConversation;
    applyMessagePreviewRef.current = applyMessagePreview;
    refreshConversationsRef.current = refreshConversations;
  });

  const markConversationRead = useCallback((conversationId) => {
    if (!conversationId) return;

    setUnreadByConversation((items) => {
      if (!items[conversationId]) return items;
      const next = { ...items };
      delete next[conversationId];
      return next;
    });
  }, []);

  const setActiveConversation = useCallback(
    (conversationId) => {
      activeConversationIdRef.current = conversationId || null;
      if (conversationId) markConversationRead(conversationId);
    },
    [markConversationRead],
  );

  const applySentMessage = useCallback((conversationId, message) => {
    if (!conversationId || !message) return;
    applyMessagePreviewRef.current(conversationId, message);
  }, []);

  useEffect(() => {
    if (!tokenReady) return undefined;

    if (!token) {
      setError("Your session has expired. Please sign in again.");
      return undefined;
    }

    let active = true;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      if (!active) return;
      setStatus("online");

      refreshConversationsRef.current();
    });
    socket.on("disconnect", () => active && setStatus("reconnecting"));
    socket.on("connect_error", () => active && setStatus("offline"));

    socket.on("message:new", (payload) => {
      if (!active) return;

      const incoming = payload?.message || payload;
      const conversationId = getId(incoming?.conversation);

      if (!incoming || !conversationId) return;

      const message = { ...incoming, _id: incoming._id || incoming.id };
      addMessageToCachedConversation(conversationId, message, queryClient);
      setLastMessage(message);

      const cachedConversations = queryClient.getQueryData(["conversations"]);
      const known =
        conversationsRef.current.some((item) => item._id === conversationId) ||
        cachedConversations?.some((item) => item._id === conversationId);

      applyMessagePreviewRef.current(conversationId, message);

      if (!known) {
        const embeddedConversation =
          typeof incoming.conversation === "object"
            ? incoming.conversation
            : null;
        if (embeddedConversation?._id) {
          applyConversationRef.current(embeddedConversation);
        } else if (
          !unknownConversationRefreshesRef.current.has(conversationId)
        ) {
          unknownConversationRefreshesRef.current.add(conversationId);
          refreshConversationsRef
            .current()
            .then((items) => {
              if (items.some((item) => item._id === conversationId)) {
                applyMessagePreviewRef.current(conversationId, message);
              }
            })
            .catch(() => {})
            .finally(() => {
              unknownConversationRefreshesRef.current.delete(conversationId);
            });
        }
      }

      const isIncoming = getId(message.sender) !== userRef.current?._id;
      if (isIncoming && activeConversationIdRef.current !== conversationId) {
        setUnreadByConversation((items) => ({
          ...items,
          [conversationId]: (items[conversationId] || 0) + 1,
        }));
      }
    });

    socket.on("conversation:updated", (payload) => {
      if (!active) return;
      applyConversationRef.current(payload);
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [
    token,
    tokenReady,
    setStatus,
    setError,
    queryClient,
    conversationsRef,
    userRef,
  ]);

  return {
    lastMessage,
    unreadByConversation,
    markConversationRead,
    setActiveConversation,
    applySentMessage,
  };
}

"use client";

import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { useChatData } from "@/hooks/useChatData";
import { useChatSocket } from "@/hooks/useChatSocket";
import { AUTH_TOKEN_KEY } from "@/lib/api/config";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [token, setToken] = useState(null);
  const [tokenReady, setTokenReady] = useState(false);

  const {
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
  } = useChatData(Boolean(token));

  const {
    lastMessage,
    unreadByConversation,
    markConversationRead,
    setActiveConversation,
    applySentMessage,
  } = useChatSocket({
    token,
    tokenReady,
    applyConversation,
    applyMessagePreview,
    refreshConversations,
    conversationsRef,
    userRef,
    setStatus,
    setError,
  });

  useEffect(() => {
    setToken(window.localStorage.getItem(AUTH_TOKEN_KEY));
    setTokenReady(true);
  }, []);

  const value = useMemo(
    () => ({
      user,
      conversations,
      status,
      error,
      lastMessage,
      unreadByConversation,
      refreshConversations,
      applyConversation,
      applySentMessage,
      membershipChange,
      markSelfLeaving,
      clearSelfLeaving,
      markConversationRead,
      setActiveConversation,
      setError,
    }),
    [
      user,
      conversations,
      status,
      error,
      lastMessage,
      unreadByConversation,
      refreshConversations,
      applyConversation,
      applySentMessage,
      membershipChange,
      markSelfLeaving,
      clearSelfLeaving,
      markConversationRead,
      setActiveConversation,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used inside ChatProvider");
  return context;
}

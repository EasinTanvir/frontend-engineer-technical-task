"use client";

import {
  ArrowLeft,
  ChevronDown,
  LoaderCircle,
  Send,
  Users,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { useChat } from "@/providers/ChatProvider";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import {
  addMessageToCachedConversation,
  conversationMessagesQueryKey,
  useConversationMessages,
} from "../../hooks/useConversationMessages";
import { conversationTitle, getId, isMine } from "../../lib/chat/format";
import { getMessages, sendMessage } from "../../services/chat-service";

import Avatar from "./Avatar";
import GroupDetails from "./GroupDetails";
import MessageBubble from "./MessageBubble";

const ConversationScreen = ({ id }) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [pendingMessages, setPendingMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");
  const [details, setDetails] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const sendingRef = useRef(false);
  const loadingOlderRef = useRef(false);
  const lastErrorShownRef = useRef(null);

  const {
    conversations,
    user,
    lastMessage,
    setActiveConversation,
    applySentMessage,
    membershipChange,
  } = useChat();

  const {
    data: messageData,
    isLoading: loading,
    error: messagesError,
  } = useConversationMessages(id);

  const cachedMessages = messageData?.messages ?? [];
  const hasMore = Boolean(messageData?.hasMore);

  useEffect(() => {
    if (!pendingMessages.length) return;
    setPendingMessages((items) =>
      items.filter(
        (pending) =>
          !cachedMessages.some(
            (message) =>
              getId(message.sender) === getId(pending.sender) &&
              message.text === pending.text &&
              new Date(message.createdAt) >= new Date(pending.createdAt),
          ),
      ),
    );
  }, [cachedMessages, pendingMessages.length]);

  const messages = [...cachedMessages, ...pendingMessages];

  const accessChange =
    membershipChange?.conversation?._id === id ? membershipChange : null;
  const conversation =
    conversations.find((item) => item._id === id) || accessChange?.conversation;

  const accessLost = Boolean(accessChange);

  const { containerRef, unread, onScroll, scrollToBottom } = useAutoScroll(
    messages,
    id,
  );

  const title = conversationTitle(conversation, user?._id);

  useEffect(() => {
    setActiveConversation(id);
    return () => setActiveConversation(null);
  }, [id, setActiveConversation]);

  useEffect(() => {
    setPendingMessages([]);
    setText("");
    lastErrorShownRef.current = null;
  }, [id]);

  useEffect(() => {
    if (accessChange?.type === "left") router.replace("/chat");
  }, [accessChange, router]);

  useEffect(() => {
    if (!messagesError) return;
    if (lastErrorShownRef.current === messagesError) return;
    lastErrorShownRef.current = messagesError;
    toast.error("We couldn't load this conversation.");
  }, [messagesError]);

  useEffect(() => {
    if (lastMessage && getId(lastMessage.conversation) === id) {
      addMessageToCachedConversation(id, lastMessage, queryClient);
    }
  }, [lastMessage, id, queryClient]);

  async function loadOlder() {
    if (loadingOlderRef.current || !hasMore) return;
    const first = cachedMessages[0];
    if (!first) return;

    loadingOlderRef.current = true;
    setLoadingOlder(true);
    const beforeHeight = containerRef.current?.scrollHeight || 0;

    try {
      const data = await getMessages(id, { limit: 20, before: first._id });
      const olderMessages = [...(data.messages || [])].reverse();

      queryClient.setQueryData(conversationMessagesQueryKey(id), (current) => {
        const existingIds = new Set(
          (current?.messages || []).map((message) => message._id),
        );
        return {
          messages: [
            ...olderMessages.filter((message) => !existingIds.has(message._id)),
            ...(current?.messages || []),
          ],
          hasMore: Boolean(data.hasMore),
        };
      });

      requestAnimationFrame(() => {
        if (containerRef.current)
          containerRef.current.scrollTop +=
            containerRef.current.scrollHeight - beforeHeight;
      });
    } catch {
      toast.error("Older messages couldn't be loaded.");
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  }

  async function sendCurrentMessage() {
    const value = text.trim();
    if (!value || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);

    const tempId = crypto.randomUUID();
    const optimisticMessage = {
      _id: tempId,
      text: value,
      createdAt: new Date().toISOString(),
      conversation: id,
      sender: user,
      pending: true,
    };

    setPendingMessages((items) => [...items, optimisticMessage]);
    setText("");
    scrollToBottom();

    try {
      const message = await sendMessage(id, value);
      applySentMessage(id, message);
      addMessageToCachedConversation(id, message, queryClient);
      setPendingMessages((items) =>
        items.filter((item) => item._id !== tempId),
      );
    } catch {
      setPendingMessages((items) =>
        items.filter((item) => item._id !== tempId),
      );
      setText(value);
      toast.error("Your message wasn't sent. Please try again.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  if (!conversation)
    return (
      <main className="grid min-h-full place-items-center bg-canvas p-8 text-center">
        <div>
          <Users className="mx-auto mb-4 text-muted" size={34} />
          <h1 className="text-lg font-semibold text-ink">
            Conversation unavailable
          </h1>
          <p className="mt-2 text-sm text-muted">
            It may have been removed or you no longer have access.
          </p>
        </div>
      </main>
    );

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-canvas">
      <header className="flex h-[76px] items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
        <button
          onClick={() => router.push("/chat")}
          className="rounded-control p-2 text-muted hover:bg-canvas focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow md:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft size={20} />
        </button>
        <Avatar name={title} group={conversation.type === "group"} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-semibold text-ink">{title}</h1>
          <p className="text-xs text-muted">
            {conversation.type === "group"
              ? `${conversation.participants?.length || 0} members`
              : ""}
          </p>
        </div>
        {conversation.type === "group" && (
          <button
            onClick={() => setDetails(true)}
            className="rounded-control border border-line p-2 text-muted hover:bg-canvas"
            aria-label="Group details"
          >
            <ChevronDown size={18} />
          </button>
        )}
      </header>
      <section
        ref={containerRef}
        onScroll={onScroll}
        className="chat-scrollbar relative min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7"
        aria-live="polite"
      >
        {loading ? (
          <div className="space-y-4">
            <div className="h-12 w-2/5 animate-pulse rounded-card bg-line" />
            <div className="ml-auto h-16 w-3/5 animate-pulse rounded-card bg-brand-glow" />
          </div>
        ) : (
          <>
            {hasMore && (
              <button
                onClick={loadOlder}
                disabled={loadingOlder}
                className="mx-auto mb-5 flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-xs font-medium text-muted hover:bg-canvas disabled:opacity-60"
              >
                <LoaderCircle
                  size={14}
                  className={loadingOlder ? "animate-spin" : ""}
                />
                {loadingOlder ? "Loading..." : "Load older messages"}
              </button>
            )}
            {messages.length === 0 ? (
              <div className="grid h-full place-items-center text-center text-sm text-muted">
                No messages yet. Send the first one.
              </div>
            ) : (
              messages.map((message) => (
                <MessageBubble
                  key={message._id}
                  message={message}
                  mine={message.pending ? true : isMine(message, user?._id)}
                />
              ))
            )}
          </>
        )}
        {unread > 0 && (
          <button
            onClick={() => scrollToBottom()}
            className="sticky bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white shadow-brand"
          >
            {unread} new {unread === 1 ? "message" : "messages"}
          </button>
        )}
      </section>
      {accessLost && (
        <div className="border-t border-danger-glow bg-danger-soft px-4 py-3 text-center text-sm font-medium text-danger">
          {accessChange.type === "left"
            ? "You left this group."
            : "You were removed from this group."}
        </div>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          sendCurrentMessage();
        }}
        className={`border-t border-line bg-surface p-3 sm:p-4 ${accessLost ? "opacity-70" : ""}`}
      >
        <div className="flex items-end gap-3 rounded-card border border-line bg-canvas p-2 pl-4 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand-glow">
          <textarea
            value={text}
            disabled={accessLost}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendCurrentMessage();
              }
            }}
            rows="1"
            maxLength="2000"
            className="scrollbar-hidden max-h-32 min-h-7 flex-1 resize-none overflow-y-auto bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            placeholder="Write a message..."
            aria-label="Message text"
          />
          <button
            disabled={accessLost || !text.trim() || sending}
            className="grid size-10 place-items-center rounded-control bg-brand text-white hover:bg-brand-strong disabled:opacity-40"
            aria-label="Send message"
          >
            {sending ? (
              <LoaderCircle className="animate-spin" size={18} />
            ) : (
              <Send size={18} />
            )}
          </button>
        </div>
      </form>
      {details && (
        <GroupDetails
          conversation={conversation}
          onClose={() => setDetails(false)}
        />
      )}
    </main>
  );
};

export default ConversationScreen;

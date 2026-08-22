"use client";

import Link from "next/link";
import {
  LogOut,
  MessageSquarePlus,
  RefreshCw,
  Search,
  UsersRound,
  Wifi,
  WifiOff,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { logoutAction } from "@/actions/auth";
import { AUTH_TOKEN_KEY } from "@/lib/api/config";
import { conversationTitle, timeLabel } from "../../lib/chat/format";

import Avatar from "./Avatar";
import NewConversationDialog from "./NewConversationDialog";
import { useChat } from "@/providers/ChatProvider";

const ChatSidebar = ({ mobilePage = false }) => {
  const {
    user,
    conversations,
    status,
    error,
    refreshConversations,
    unreadByConversation,
    markConversationRead,
  } = useChat();

  const [dialog, setDialog] = useState("");
  const [conversationQuery, setConversationQuery] = useState("");
  const [retrying, setRetrying] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const filteredConversations = useMemo(() => {
    const query = conversationQuery.trim().toLowerCase();
    if (!query) return conversations;
    return conversations.filter((conversation) =>
      conversationTitle(conversation, user?._id).toLowerCase().includes(query),
    );
  }, [conversationQuery, conversations, user?._id]);

  async function logout() {
    await logoutAction();
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    queryClient.clear();
    router.replace("/login");
  }

  async function retryLoad() {
    if (retrying) return;
    setRetrying(true);
    try {
      await refreshConversations();
    } finally {
      setRetrying(false);
    }
  }

  const href = pathname.startsWith("/chat/conversation/") ? "/chat" : "/";

  return (
    <>
      <aside
        className={
          mobilePage
            ? "flex h-full min-h-0 w-full flex-col bg-surface"
            : "hidden h-screen w-[19.5rem] shrink-0 flex-col border-r border-line bg-surface md:flex"
        }
        aria-label="Conversations"
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <Link
            href={href}
            className="flex items-center gap-2 font-semibold text-ink"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-brand text-sm text-white">
              C
            </span>
            Chorus
          </Link>
        </div>
        <div className="mx-4 flex gap-2 rounded-card bg-canvas p-1.5">
          <button
            className="flex flex-1 items-center justify-center gap-2 rounded-control bg-brand px-3 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow"
            onClick={() => setDialog("direct")}
          >
            <MessageSquarePlus size={17} />
            New chat
          </button>
          <button
            className="rounded-control border border-line bg-surface p-2.5 text-brand transition hover:bg-brand-glow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow"
            onClick={() => setDialog("group")}
            aria-label="Create group"
            title="Create a new group"
          >
            <UsersRound size={18} />
          </button>
        </div>
        <div className="px-5 pb-3 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
              Conversations
            </h2>
          </div>
          <label className="relative mt-3 block">
            <Search className="absolute left-3 top-2.5 text-muted" size={16} />
            <input
              value={conversationQuery}
              onChange={(event) => setConversationQuery(event.target.value)}
              className="w-full rounded-control border border-line bg-canvas py-2.5 pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand-glow"
              placeholder="Search conversations"
              aria-label="Search conversations by name"
            />
          </label>
        </div>
        <div className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {error ? (
            <div className="m-3 rounded-control bg-danger-soft p-3 text-sm text-danger">
              <p>{error}</p>
              <button
                onClick={retryLoad}
                disabled={retrying}
                className="mt-2 inline-flex items-center gap-1.5 rounded-control border border-danger/30 px-2.5 py-1.5 text-xs font-semibold text-danger transition hover:bg-danger/10 disabled:opacity-50"
              >
                <RefreshCw
                  size={12}
                  className={retrying ? "animate-spin" : ""}
                />
                {retrying ? "Retrying..." : "Retry"}
              </button>
            </div>
          ) : conversations.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted">
              No conversations yet. Start one to say hello.
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted">
              No conversations match your search.
            </div>
          ) : (
            filteredConversations.map((conversation) => {
              const href = `/chat/conversation/${conversation._id}/messages`;
              const selected = pathname === href;
              const title = conversationTitle(conversation, user?._id);
              const unread = unreadByConversation[conversation._id] || 0;
              return (
                <Link
                  key={conversation._id}
                  href={href}
                  onClick={() => {
                    markConversationRead(conversation._id);
                  }}
                  className={`mb-1 flex gap-3 rounded-card px-3 py-3 transition ${selected ? "bg-brand-glow text-ink" : "hover:bg-canvas"} ${unread ? "ring-1 ring-brand/30" : ""}`}
                >
                  <Avatar name={title} group={conversation.type === "group"} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={`truncate text-sm font-semibold ${unread ? "font-bold" : ""}`}
                      >
                        {title}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted">
                        {timeLabel(
                          conversation.lastMessage?.createdAt ||
                            conversation.updatedAt,
                        )}
                      </span>
                    </span>
                    <span
                      className={`mt-1 block truncate text-xs ${unread ? "font-semibold text-ink" : "text-muted"}`}
                    >
                      {conversation.lastMessage?.text ||
                        (conversation.type === "group"
                          ? "Group created"
                          : "Start the conversation")}
                    </span>
                    {unread > 0 && (
                      <span
                        className="mt-1 inline-flex items-center rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white"
                        aria-label={`${unread} unread ${unread === 1 ? "message" : "messages"}`}
                      >
                        {unread} unread
                      </span>
                    )}
                  </span>
                </Link>
              );
            })
          )}
        </div>
        <div className="m-3 flex items-center gap-3 rounded-card bg-canvas p-3">
          <Avatar name={user?.name || "You"} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">
              {user?.name || "Loading..."}
            </p>
            <p className="flex items-center gap-1 text-xs text-muted">
              {status === "online" ? (
                <Wifi size={12} className="text-emerald-600" />
              ) : (
                <WifiOff size={12} />
              )}{" "}
              {status === "online" ? "Connected" : status}
            </p>
          </div>
          <button
            className="rounded-control p-2 text-muted hover:bg-surface hover:text-danger"
            onClick={logout}
            aria-label="Log out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      {dialog && (
        <NewConversationDialog mode={dialog} onClose={() => setDialog("")} />
      )}
    </>
  );
};

export default ChatSidebar;

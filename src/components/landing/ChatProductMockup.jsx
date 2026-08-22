"use client";

import {
  MessageSquarePlus,
  MoreHorizontal,
  Radio,
  Search,
  Send,
  Wifi,
} from "lucide-react";
import { motion } from "framer-motion";
import { AvatarMark, Message } from "./LandingPrimitives";

const EASE = [0.22, 1, 0.36, 1];

const conversations = [
  {
    name: "Nadia Rahman",
    preview: "The launch notes look great.",
    time: "10:42 AM",
    active: true,
  },
  {
    name: "Product crew",
    preview: "Mina added a new member",
    time: "9:18 AM",
    group: true,
  },
  { name: "Arif Hasan", preview: "See you after lunch", time: "Yesterday" },
];

function ConversationRows() {
  return (
    <div className="space-y-1 p-2">
      {conversations.map((conversation) => (
        <div
          key={conversation.name}
          className={`flex items-center gap-3 rounded-control p-3 ${conversation.active ? "bg-brand-glow" : "hover:bg-canvas"}`}
        >
          <AvatarMark name={conversation.name} group={conversation.group} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-ink">
                {conversation.name}
              </p>
              <span className="shrink-0 text-[10px] text-muted">
                {conversation.time}
              </span>
            </div>
            <p className="mt-1 truncate text-[11px] text-muted">
              {conversation.preview}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ChatProductMockup() {
  return (
    <div
      className="overflow-hidden rounded-card border border-line bg-surface shadow-card"
      aria-label="Preview of the Chorus chat workspace"
    >
      <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-semibold text-ink">
            Chorus workspace
          </span>
          <span className="text-[10px] text-muted">Connected</span>
        </div>
        <MoreHorizontal size={17} className="text-muted" aria-hidden="true" />
      </div>
      <div className="grid min-h-[390px] md:grid-cols-[190px_1fr]">
        <aside
          className="hidden border-r border-line bg-surface md:block"
          aria-label="Conversation preview list"
        >
          <div className="flex items-center justify-between px-4 pb-2 pt-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
              Messages
            </span>
            <MessageSquarePlus size={14} className="text-brand" />
          </div>
          <div className="mx-3 flex items-center gap-2 rounded-control border border-line bg-canvas px-2 py-1.5">
            <Search size={13} className="text-muted" />
            <span className="text-[10px] text-muted">Search conversations</span>
          </div>
          <ConversationRows />
        </aside>
        <div className="flex min-w-0 flex-col bg-canvas">
          <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
            <AvatarMark name="Nadia Rahman" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">
                Nadia Rahman
              </p>
              <p className="text-[10px] text-muted">Direct conversation</p>
            </div>
            <Wifi
              size={15}
              className="text-emerald-600"
              aria-label="Connected"
            />
          </div>
          <div className="flex flex-1 flex-col justify-end gap-3 p-4 sm:p-6">
            <Message time="10:40 AM">
              Could you review the new conversation flow?
            </Message>
            <Message mine time="10:41 AM">
              Already on it. The empty state feels much clearer now.
            </Message>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6, ease: EASE }}
            >
              <Message time="10:42 AM">
                The launch notes look great. Sending them over.
              </Message>
            </motion.div>
            <motion.div
              className="flex items-center gap-2 self-end rounded-full bg-accent-glow px-3 py-1.5 text-[10px] font-semibold text-ink"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 1.1 }}
            >
              <motion.span
                className="grid size-3 place-items-center rounded-full bg-emerald-500/20"
                animate={{ scale: [1, 1.35, 1] }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <span className="size-1.5 rounded-full bg-emerald-600" />
              </motion.span>
              <Radio size={12} /> Arrived on its own — no refresh
            </motion.div>
          </div>
          <div className="border-t border-line bg-surface p-3">
            <div className="flex items-center gap-2 rounded-control border border-line bg-canvas px-3 py-2">
              <span className="flex-1 text-xs text-muted">
                Write a message...
              </span>
              <span className="grid size-7 place-items-center rounded-control bg-brand text-white">
                <Send size={13} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

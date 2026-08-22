"use client";

import {
  AlertTriangle,
  Clock3,
  Inbox,
  MessageCircle,
  Radio,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";
import { StateRow, WorkflowStep } from "./LandingPrimitives";

export default function WorkflowSection() {
  return (
    <section className="bg-surface">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-10 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            A considered workflow
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Less hunting. More talking.
          </h2>
          <div className="mt-8 space-y-7">
            <WorkflowStep
              number="01"
              title="Sign in with your details"
              text="Phone number and name are enough to get started. Returning users pick up where they left off."
            />
            <WorkflowStep
              number="02"
              title="Search, choose, connect"
              text="Look someone up by name or phone number, start a direct chat, or select several people for a group."
            />
            <WorkflowStep
              number="03"
              title="Read at your pace"
              text="New messages move the conversation forward without pulling you away from older history."
            />
          </div>
        </motion.div>
        <motion.div
          className="rounded-card border border-line bg-canvas p-4 shadow-card sm:p-6"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2">
              <Inbox size={17} className="text-brand" />
              <span className="text-sm font-semibold text-ink">
                Message states
              </span>
            </div>
            <span className="rounded-full bg-accent-glow px-2 py-1 text-[10px] font-semibold text-ink">
              Live
            </span>
          </div>
          <div className="mt-5 space-y-3">
            <StateRow
              icon={<Clock3 size={16} />}
              title="Loading history"
              detail="Previous messages are on their way"
              tone="bg-surface"
            />
            <StateRow
              icon={<Inbox size={16} />}
              title="No messages yet"
              detail="Send the first one when you are ready"
              tone="bg-surface"
            />
            <StateRow
              icon={<Radio size={16} />}
              title="Connected"
              detail="Incoming messages appear without refresh"
              tone="bg-accent-glow"
            />
            <StateRow
              icon={<MessageCircle size={16} />}
              title="Reading older messages"
              detail="New messages wait without forcing a jump"
              tone="bg-brand-glow"
            />
            <StateRow
              icon={<AlertTriangle size={16} className="text-danger" />}
              title="Message failed to send"
              detail="Shown clearly, with a way to retry"
              tone="bg-danger-soft"
              action={
                <span className="inline-flex shrink-0 items-center gap-1 rounded-control border border-danger-glow px-2 py-1 text-[10px] font-semibold text-danger">
                  <RefreshCw size={11} /> Retry
                </span>
              }
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

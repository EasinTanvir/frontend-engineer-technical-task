"use client";

import { ArrowRight, Check, CheckCheck, ChevronDown } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import ChatProductMockup from "./ChatProductMockup";

const EASE = [0.22, 1, 0.36, 1];

export default function HeroSection() {
  return (
    <section className="border-b border-line bg-canvas">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16 lg:px-10 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-muted">
            <span className="size-2 rounded-full bg-emerald-500" />A calmer way
            to stay in sync
          </div>
          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Every conversation, <span className="text-brand">in sync.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-muted sm:text-lg">
            Chorus brings direct messages and group conversations into one
            focused workspace that keeps up with the people who matter.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-control bg-brand px-5 py-3 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow"
            >
              Start chatting <ArrowRight size={17} />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-control border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow"
            >
              See how it works <ChevronDown size={17} />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-2">
              <CheckCheck size={14} className="text-emerald-600" />
              No separate signup
            </span>
            <span className="inline-flex items-center gap-2">
              <Check size={14} className="text-emerald-600" />
              Real-time by default
            </span>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
        >
          <ChatProductMockup />
        </motion.div>
      </div>
    </section>
  );
}

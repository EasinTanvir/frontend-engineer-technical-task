"use client";

import { Search, Smartphone, UsersRound, Zap } from "lucide-react";
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

export default function FeatureSection() {
  const features = [
    [
      <Smartphone key="onboarding" size={19} />,
      "Start in seconds",
      "Enter a phone number and name. New numbers are registered automatically, with no separate signup.",
    ],
    [
      <Search key="search" size={19} />,
      "Find people fast",
      "Search by name or number, then open a direct conversation from the result.",
    ],
    [
      <UsersRound key="groups" size={19} />,
      "Work one-to-one or together",
      "Keep private conversations focused and bring the right people into a group when you need to.",
    ],
    [
      <Zap key="realtime" size={19} />,
      "Stay in the moment",
      "Messages arrive in real time, while smart scrolling respects the history you are reading.",
    ],
  ];
  return (
    <section id="how-it-works" className="bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <motion.div
          className="max-w-2xl"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            Built for real conversations
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            The essentials are right where you need them.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            From your first login to the last message of the day, Chorus keeps
            the workflow direct and dependable.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {features.map(([icon, title, text], index) => (
            <motion.article
              key={title}
              className="border-t-2 border-brand pt-5"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: EASE }}
            >
              <div className="mb-5 grid size-10 place-items-center rounded-control bg-brand-glow text-brand">
                {icon}
              </div>
              <h3 className="text-base font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

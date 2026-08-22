"use client";

import { Search, UserPlus, Users } from "lucide-react";
import { motion } from "framer-motion";
import { AvatarMark } from "./LandingPrimitives";

const searchResults = [
  { name: "Nabila Chowdhury", meta: "+880 1711-223344" },
  { name: "Nadia Rahman", meta: "+880 1922-556677" },
];
const groupMembers = ["Mina T.", "Arif H.", "You", "Nabila C."];

export default function SearchAndGroupSection() {
  return (
    <section className="border-y border-line bg-canvas">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <motion.div
          className="max-w-2xl"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            Getting people in the room
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            One search bar, two ways to talk.
          </h2>
        </motion.div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <motion.div
            className="overflow-hidden rounded-card border border-line bg-surface shadow-card"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-sm font-semibold text-ink">
                Search by name or number
              </h3>
              <p className="mt-1 text-xs text-muted">
                Direct conversations start from a single result.
              </p>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 rounded-control border border-line bg-canvas px-3 py-2.5">
                <Search size={15} className="text-muted" />
                <span className="text-sm text-ink">nadia</span>
                <span className="ml-0.5 h-4 w-px animate-pulse bg-ink/40" />
              </div>
              <div className="mt-3 space-y-2">
                {searchResults.map((result) => (
                  <div
                    key={result.name}
                    className="flex items-center justify-between rounded-control p-2.5 hover:bg-canvas"
                  >
                    <div className="flex items-center gap-3">
                      <AvatarMark name={result.name} />
                      <div>
                        <p className="text-xs font-semibold text-ink">
                          {result.name}
                        </p>
                        <p className="text-[11px] text-muted">{result.meta}</p>
                      </div>
                    </div>
                    <span className="rounded-control border border-line px-2.5 py-1 text-[11px] font-semibold text-brand">
                      Message
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
          <motion.div
            className="overflow-hidden rounded-card border border-line bg-surface shadow-card"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-sm font-semibold text-ink">
                Bring several people into one thread
              </h3>
              <p className="mt-1 text-xs text-muted">
                Group conversations work the same way as direct ones.
              </p>
            </div>
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                {groupMembers.map((member) => (
                  <span
                    key={member}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-1.5 text-[11px] font-semibold text-ink"
                  >
                    <span className="grid size-4 place-items-center rounded-full bg-brand-glow text-[9px] text-brand">
                      {member[0]}
                    </span>
                    {member}
                  </span>
                ))}
                <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-line px-2.5 py-1.5 text-[11px] font-semibold text-muted">
                  <UserPlus size={12} /> Add
                </span>
              </div>
              <div className="mt-5 flex items-center justify-between rounded-control bg-brand-glow px-3.5 py-3">
                <span className="text-xs font-semibold text-ink">
                  <Users size={13} className="mr-1 inline" />4 people selected
                </span>
                <span className="rounded-control bg-brand px-3 py-1.5 text-[11px] font-semibold text-white shadow-brand">
                  Create group
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

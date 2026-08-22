import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CTASection() {
  return (
    <section className="bg-brand">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-white/70">
            Your next conversation starts here
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            A chat workspace that gets out of the way.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
            Open Chorus, sign in with your phone and name, and start talking.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex shrink-0 items-center gap-2 rounded-control bg-surface px-5 py-3 text-sm font-semibold text-brand hover:bg-brand-glow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
        >
          Try the live demo <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}

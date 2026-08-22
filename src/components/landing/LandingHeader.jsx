import { ArrowRight } from "lucide-react";
import Link from "next/link";

const LandingHeader = () => {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-3 text-ink"
          aria-label="Chorus home"
        >
          <span className="grid size-10 place-items-center rounded-2xl bg-brand text-lg font-bold text-white shadow-brand">
            C
          </span>
          <span className="text-lg font-semibold tracking-tight">Chorus</span>
        </Link>
        <nav className="flex items-center gap-3" aria-label="Main navigation">
          <a
            href="#how-it-works"
            className="hidden rounded-control px-3 py-2 text-sm font-medium text-muted hover:bg-canvas hover:text-ink sm:inline-flex"
          >
            How it works
          </a>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-control bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow"
          >
            Open Chorus <ArrowRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default LandingHeader;

import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <span className="grid size-10 place-items-center rounded-2xl bg-brand text-lg font-bold text-white shadow-brand">
            C
          </span>
          <span>Chorus</span>
        </div>
        <p>Direct and group conversations, kept in sync.</p>
        <Link
          href="/login"
          className="font-semibold text-brand hover:text-brand-strong"
        >
          Open the app <ArrowRight className="ml-1 inline" size={13} />
        </Link>
      </div>
    </footer>
  );
}

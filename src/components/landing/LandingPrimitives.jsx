import { Users } from "lucide-react";

export function AvatarMark({ name, group = false }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-glow text-xs font-bold text-brand">
      {group ? (
        <Users size={15} />
      ) : (
        name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
      )}
    </span>
  );
}

export function Message({ mine, children, time }) {
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[86%] rounded-card px-3.5 py-2.5 text-xs leading-5 ${mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border border-line bg-surface text-ink"}`}
      >
        <p>{children}</p>
        <p
          className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-muted"}`}
        >
          {time}
        </p>
      </div>
    </div>
  );
}

export function WorkflowStep({ number, title, text }) {
  return (
    <div className="flex gap-4">
      <span className="pt-1 text-xs font-bold text-brand">{number}</span>
      <div>
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
      </div>
    </div>
  );
}

export function StateRow({ icon, title, detail, tone, action }) {
  return (
    <div className={`flex items-center gap-3 rounded-control p-3 ${tone}`}>
      <span className="text-brand">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="mt-0.5 truncate text-xs text-muted">{detail}</p>
      </div>
      {action}
    </div>
  );
}

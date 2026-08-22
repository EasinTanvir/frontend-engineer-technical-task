import { Users } from "lucide-react";
import { initials } from "../../lib/chat/format";

export default function Avatar({ name, group = false, size = "md" }) {
  const sizes = {
    sm: "size-9 text-xs",
    md: "size-11 text-sm",
    lg: "size-12 text-base",
  };
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-2xl bg-brand-glow font-semibold text-brand ${sizes[size]}`}
    >
      {group ? <Users size={size === "sm" ? 16 : 19} /> : initials(name)}
    </span>
  );
}

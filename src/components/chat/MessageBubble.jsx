import { timeLabel } from "@/lib/chat/format";

const MessageBubble = ({ message, mine }) => {
  return (
    <div className={`mb-3 flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-card px-4 py-2.5 text-sm shadow-sm transition-opacity ${
          message.pending ? "opacity-60" : "opacity-100"
        } ${
          mine
            ? "rounded-br-md bg-brand text-white"
            : "rounded-bl-md border border-line bg-surface text-ink"
        }`}
      >
        <p className="whitespace-pre-wrap break-words leading-6">
          {message.text}
        </p>
        <p
          className={`mt-1 text-[11px] ${mine ? "text-white/70" : "text-muted"}`}
        >
          {message.pending ? "Sending…" : timeLabel(message.createdAt)}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;

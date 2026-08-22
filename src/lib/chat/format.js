export const getId = (value) =>
  typeof value === "string" ? value : value?._id;

export function isMine(message, userId) {
  return getId(message.sender) === userId;
}

export function conversationTitle(conversation, userId) {
  if (conversation?.type === "group") return conversation.name;

  if (conversation?.participant?.name) return conversation.participant.name;
  const person = conversation?.participants?.find(
    (participant) => getId(participant) !== userId,
  );
  return person?.name || "Conversation";
}

export function sanitizeSearchQuery(value = "") {
  return value.replace(/[^\p{L}\p{N}\s]/gu, "").trim();
}

export function searchableCharacterCount(value = "") {
  return value.replace(/\s/g, "").length;
}

export function initials(name = "?") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function timeLabel(value) {
  if (!value) return "";
  const date = new Date(value);
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

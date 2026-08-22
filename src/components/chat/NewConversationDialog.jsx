"use client";

import { LoaderCircle, MessageCircle, Search, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useChat } from "@/providers/ChatProvider";
import { useUserSearch } from "@/hooks/useUserSearch";
import { createGroup, startConversation } from "../../services/chat-service";
import Avatar from "./Avatar";
import Modal from "../shared/Modal";
import SearchSkeleton from "../shared/SearchSkeleton";

export default function NewConversationDialog({ mode, onClose }) {
  const { user, applyConversation, refreshConversations } = useChat();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState([]);
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [directPendingId, setDirectPendingId] = useState(null);
  const { results, loading, searched, isEligible, failed } = useUserSearch(
    query,
    user?._id,
  );

  function choose(person) {
    if (mode === "direct") return setPicked([person]);
    setPicked((items) =>
      items.some((item) => item._id === person._id)
        ? items.filter((item) => item._id !== person._id)
        : [...items, person],
    );
  }

  async function submit() {
    if (mode === "group" && (!name.trim() || picked.length < 2))
      return toast.error("Add a group name and at least two participants.");
    if (mode === "direct" && !picked[0]) return;
    setPending(true);
    try {
      const conversation =
        mode === "group"
          ? await createGroup(
              name.trim(),
              picked.map((person) => person._id),
            )
          : await startConversation(picked[0]._id);
      applyConversation(
        conversation,
        mode === "direct" ? picked[0] : undefined,
      );
      refreshConversations().catch(() => {});
      router.push(`/chat/conversation/${conversation._id}/messages`);
      onClose();
    } catch {
      toast.error("We couldn't create that conversation.");
    } finally {
      setPending(false);
    }
  }

  async function startDirectChat(person) {
    if (pending || directPendingId) return;
    setDirectPendingId(person._id);
    try {
      const conversation = await startConversation(person._id);
      applyConversation(conversation, person);
      refreshConversations().catch(() => {});
      router.push(`/chat/conversation/${conversation._id}/messages`);
      onClose();
    } catch {
      toast.error("We couldn't create that conversation.");
    } finally {
      setDirectPendingId(null);
    }
  }

  return (
    <Modal
      ariaLabel={mode === "group" ? "Create group" : "Start new chat"}
      contentClassName="max-w-md p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-ink">
          {mode === "group" ? "Create a group" : "New conversation"}
        </h2>
        <button
          onClick={onClose}
          className="rounded-control p-2 text-muted hover:bg-canvas"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>
      {mode === "group" && (
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-5 w-full rounded-control border border-line px-3 py-2.5 outline-none focus:border-brand focus:ring-4 focus:ring-brand-glow"
          placeholder="Group name"
          maxLength="80"
        />
      )}
      <label className="relative mt-4 block">
        <Search className="absolute left-3 top-3 text-muted" size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-control border border-line py-2.5 pl-10 pr-3 outline-none focus:border-brand focus:ring-4 focus:ring-brand-glow"
          placeholder="Search by name or phone"
          autoFocus
        />
        <span className="sr-only">
          Search starts after three letters or numbers.
        </span>
      </label>
      {picked.length > 0 && (
        <p className="mt-3 text-sm text-muted">
          Selected: {picked.map((person) => person.name).join(", ")}
        </p>
      )}
      {!isEligible && (
        <p
          className="mt-3 inline-flex rounded-full bg-brand-glow px-3 py-1 text-xs font-semibold text-brand"
          role="status"
        >
          At least 3 characters are required to search
        </p>
      )}
      <div
        className="mt-3 min-h-16 max-h-52 overflow-y-auto"
        aria-busy={loading}
        aria-live="polite"
      >
        {loading ? (
          <SearchSkeleton variant="user" />
        ) : (
          results.map((person) => {
            const selected = picked.some((item) => item._id === person._id);
            const content = (
              <>
                <Avatar name={person.name} size="sm" />
                <span>
                  <span className="block text-sm font-medium text-ink">
                    {person.name}
                  </span>
                  <span className="text-xs text-muted">{person.phone}</span>
                </span>
              </>
            );
            if (mode === "group")
              return (
                <label
                  key={person._id}
                  className={`mb-2 flex w-full cursor-pointer items-center gap-3 rounded-control p-3 text-left ${selected ? "bg-brand-glow" : "hover:bg-canvas"}`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => choose(person)}
                    className="size-4 accent-brand"
                    aria-label={`Select ${person.name}`}
                  />
                  <span className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar name={person.name} size="sm" />
                    <span className="min-w-0">
                      <span
                        className={`block truncate text-sm text-ink ${selected ? "font-bold" : "font-medium"}`}
                      >
                        {person.name}
                      </span>
                      <span className="text-xs text-muted">{person.phone}</span>
                    </span>
                  </span>
                </label>
              );
            return (
              <div
                key={person._id}
                className={`mb-2 flex w-full items-center gap-3 rounded-control p-3 text-left ${selected ? "bg-brand-glow" : "hover:bg-canvas"}`}
              >
                <button
                  type="button"
                  onClick={() => choose(person)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  aria-pressed={selected}
                >
                  {content}
                </button>
                <button
                  type="button"
                  onClick={() => startDirectChat(person)}
                  disabled={pending || Boolean(directPendingId)}
                  className="grid size-9 shrink-0 place-items-center rounded-control text-brand hover:bg-brand-glow disabled:opacity-50"
                  aria-label={`Start chat with ${person.name}`}
                  title={`Start chat with ${person.name}`}
                >
                  {directPendingId === person._id ? (
                    <LoaderCircle className="animate-spin" size={17} />
                  ) : (
                    <MessageCircle size={18} />
                  )}
                </button>
              </div>
            );
          })
        )}
        {failed && (
          <p className="px-2 py-5 text-center text-sm text-danger">
            Search failed. Try again.
          </p>
        )}
        {isEligible && searched && !failed && results.length === 0 && (
          <p className="px-2 py-5 text-center text-sm text-muted flex flex-col gap-2">
            No matching people found.
            <span className="text-rose-600">
              Note : Current search is case sensitive
            </span>
          </p>
        )}
      </div>
      <button
        disabled={pending || picked.length === 0}
        onClick={submit}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-control bg-brand py-3 text-sm font-medium text-white hover:bg-brand-strong disabled:opacity-50"
      >
        {pending && <LoaderCircle className="animate-spin" size={17} />}
        <span>
          {pending
            ? "Creating..."
            : mode === "group"
              ? "Create group"
              : "Start chat"}
        </span>
      </button>
    </Modal>
  );
}

"use client";

import { Crown, LoaderCircle, UserMinus, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useChat } from "@/providers/ChatProvider";
import { useUserSearch } from "../../hooks/useUserSearch";
import { getId } from "../../lib/chat/format";
import {
  addParticipants,
  promoteAdmin,
  removeParticipant,
  renameGroup,
} from "../../services/chat-service";
import Modal from "../shared/Modal";
import SearchSkeleton from "../shared/SearchSkeleton";

const GroupDetails = ({ conversation, onClose }) => {
  const { user, applyConversation, markSelfLeaving, clearSelfLeaving } =
    useChat();
  const [name, setName] = useState(conversation.name);
  const [query, setQuery] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const { results, loading, searched, isEligible } = useUserSearch(
    query,
    user?._id,
  );
  const isAdmin = conversation.admins?.some(
    (admin) => getId(admin) === user?._id,
  );
  const busy = Boolean(busyAction);
  const availableResults = results.filter(
    (person) =>
      !conversation.participants?.some(
        (member) => getId(member) === person._id,
      ),
  );

  async function action(key, work, success) {
    setBusyAction(key);
    try {
      const updated = await work();
      applyConversation(updated);
      toast.success(success);
    } catch {
      toast.error("That group change couldn't be completed.");
    } finally {
      setBusyAction("");
    }
  }

  async function leaveGroup() {
    markSelfLeaving(conversation._id);
    setBusyAction(`remove:${user?._id}`);
    try {
      const updated = await removeParticipant(conversation._id, user._id);
      applyConversation(updated);
      toast.success("You left the group");
    } catch {
      clearSelfLeaving(conversation._id);
      toast.error("That group change couldn't be completed.");
    } finally {
      setBusyAction("");
    }
  }

  function requestConfirmation(type, person) {
    setConfirmation({ type, person });
  }

  async function confirmAction() {
    if (!confirmation) return;
    const { type, person } = confirmation;
    setConfirmation(null);
    if (type === "leave") return leaveGroup();
    const key = `${type}:${person._id}`;
    const isPromotion = type === "promote";
    await action(
      key,
      () =>
        isPromotion
          ? promoteAdmin(conversation._id, person._id)
          : removeParticipant(conversation._id, person._id),
      isPromotion ? "Member promoted to admin" : "Member removed",
    );
  }

  const spinner = (key) =>
    busyAction === key && <LoaderCircle className="animate-spin" size={15} />;

  return (
    <Modal
      onClose={onClose}
      ariaLabel="Group details"
      contentClassName="max-w-md p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            Workspace
          </p>
          <h2 className="mt-1 text-xl font-semibold text-ink">Group details</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-control p-2 text-muted hover:bg-canvas"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>
      {isAdmin && (
        <div className="mt-5 flex gap-2">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="min-w-0 flex-1 rounded-control border border-line px-3 py-2"
          />
          <button
            disabled={busy || !name.trim()}
            onClick={() =>
              action(
                "rename",
                () => renameGroup(conversation._id, name.trim()),
                "Group renamed",
              )
            }
            className="flex items-center gap-1 rounded-control bg-brand px-3 text-sm text-white"
          >
            {spinner("rename")}
            <span>{busyAction === "rename" ? "Saving" : "Save"}</span>
          </button>
        </div>
      )}
      <div className="mt-5">
        <h3 className="text-sm font-semibold text-ink">Members</h3>
        {conversation.participants?.map((person) => {
          const id = getId(person);
          const admin = conversation.admins?.some((item) => getId(item) === id);
          const removeKey = `remove:${id}`;
          const promoteKey = `promote:${id}`;
          return (
            <div key={id} className="mt-3 flex items-center gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate text-ink">
                {person.name}
                {id === user?._id ? " (you)" : ""}
              </span>
              {admin && <Crown size={15} className="text-amber-500" />}
              {isAdmin && id !== user?._id && !admin && (
                <button
                  disabled={busy}
                  onClick={() => requestConfirmation("promote", person)}
                  className="flex items-center gap-1 text-xs text-brand"
                >
                  {spinner(promoteKey)}
                  {busyAction === promoteKey ? "Promoting" : "Promote to admin"}
                </button>
              )}
              {(isAdmin || id === user?._id) && (
                <button
                  disabled={busy}
                  onClick={() =>
                    id === user?._id
                      ? requestConfirmation("leave", person)
                      : requestConfirmation("remove", person)
                  }
                  className="flex items-center gap-1 text-danger"
                  aria-label={
                    id === user?._id ? "Leave group" : `Remove ${person.name}`
                  }
                >
                  {spinner(removeKey) || <UserMinus size={16} />}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {isAdmin && (
        <div className="mt-6 border-t border-line pt-5">
          <label className="text-sm font-semibold text-ink">Add members</label>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search people to add"
            className="mt-2 w-full rounded-control border border-line bg-canvas px-3 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand-glow"
          />
          <div className="min-h-12" aria-busy={loading} aria-live="polite">
            {loading ? (
              <SearchSkeleton variant="compact" />
            ) : (
              availableResults.map((person) => {
                const key = `add:${person._id}`;
                return (
                  <button
                    key={person._id}
                    disabled={busy}
                    onClick={() =>
                      action(
                        key,
                        () => addParticipants(conversation._id, [person._id]),
                        "Member added",
                      )
                    }
                    className="mt-2 flex w-full items-center justify-between rounded-control border border-line bg-canvas p-3 text-left text-sm text-ink transition hover:border-brand hover:bg-brand-glow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow"
                  >
                    <span>{person.name}</span>
                    {spinner(key) || <UserPlus size={16} />}
                  </button>
                );
              })
            )}
            {isEligible && searched && availableResults.length === 0 && (
              <p className="mt-3 text-center text-sm text-muted">
                No eligible people found.
              </p>
            )}
          </div>
        </div>
      )}
      {confirmation && (
        <Modal
          open={confirmation !== null}
          ariaLabelledby="group-confirmation-title"
          role="alertdialog"
          backdropClassName="bg-ink/50"
          zIndex="z-[60]"
          contentClassName="max-w-sm p-5"
        >
          <h3
            id="group-confirmation-title"
            className="text-lg font-semibold text-ink"
          >
            {confirmation.type === "promote"
              ? `Are you sure you want to make ${confirmation.person.name} an admin?`
              : confirmation.type === "remove"
                ? `Are you sure you want to remove ${confirmation.person.name} from the group?`
                : "Are you sure you want to leave this group?"}
          </h3>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="rounded-control border border-line px-4 py-2 text-sm font-medium text-muted hover:bg-canvas focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmAction}
              className={`rounded-control px-4 py-2 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-glow ${confirmation.type === "promote" ? "bg-brand hover:bg-brand-strong" : "bg-danger hover:opacity-90"}`}
            >
              {confirmation.type === "promote"
                ? "Promote to admin"
                : confirmation.type === "remove"
                  ? "Remove"
                  : "Leave group"}
            </button>
          </div>
        </Modal>
      )}
    </Modal>
  );
};

export default GroupDetails;

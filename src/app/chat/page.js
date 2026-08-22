import { MessageCircleMore } from "lucide-react";

import ChatSidebar from "@/components/chat/ChatSidebar";

const ChatPage = () => {
  return (
    <>
      <main className="hidden min-w-0 flex-1 place-items-center bg-canvas p-6 text-center md:grid">
        <div>
          <MessageCircleMore className="mx-auto mb-4 text-brand" size={42} />
          <h1 className="text-2xl font-semibold text-ink">
            Your conversations
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">
            Choose a conversation from the sidebar or start a new chat to
            connect with someone.
          </p>
        </div>
      </main>
      <main className="min-w-0 flex-1 bg-canvas md:hidden">
        <ChatSidebar mobilePage />
      </main>
    </>
  );
};

export default ChatPage;

import ChatShell from "@/components/chat/ChatShell";
import { ChatProvider } from "@/providers/ChatProvider";
import ReactQueryProvider from "@/providers/ReactQueryProvider";

const ChatLayout = ({ children }) => {
  return (
    <ReactQueryProvider>
      <ChatProvider>
        <ChatShell>{children}</ChatShell>
      </ChatProvider>
    </ReactQueryProvider>
  );
};

export default ChatLayout;

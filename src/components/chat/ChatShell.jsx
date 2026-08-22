import ChatSidebar from "./ChatSidebar";

const ChatShell = ({ children }) => {
  return (
    <div className="flex h-screen min-w-0 overflow-hidden">
      <ChatSidebar />
      {children}
    </div>
  );
};

export default ChatShell;

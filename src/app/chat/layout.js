import ReactQueryProvider from "@/providers/ReactQueryProvider";

const ChatLayout = ({ children }) => {
  return <ReactQueryProvider>{children}</ReactQueryProvider>;
};

export default ChatLayout;

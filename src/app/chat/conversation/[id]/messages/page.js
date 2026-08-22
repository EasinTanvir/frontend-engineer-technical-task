import ConversationScreen from "../../../../../components/chat/ConversationScreen";

const MessagesPage = async ({ params }) => {
  const { id } = await params;
  return <ConversationScreen key={id} id={id} />;
};

export default MessagesPage;

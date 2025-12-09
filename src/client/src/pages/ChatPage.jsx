import ChatRoom from "@/features/chat/components/ChatRoom";

export default function ChatPage() {
  const currentUser = {
    user_id: 1,
    id: 1,
    name: "Test User",
    email: "user@example.com",
  };

  return (
    <div className="h-screen w-screen flex flex-col">
      <ChatRoom currentUser={currentUser} />
    </div>
  );
}

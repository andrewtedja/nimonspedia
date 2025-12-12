import ChatRoom from "@/features/chat/components/ChatRoom";
import { useAuth } from "@/hooks/useAuth";

export default function ChatPage() {
  const { user } = useAuth();

  return (
    <div className="h-screen w-screen flex flex-col">
      <ChatRoom currentUser={user} />
    </div>
  );
}

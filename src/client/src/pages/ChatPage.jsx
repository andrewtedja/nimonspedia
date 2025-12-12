import ChatRoom from "@/features/chat/components/ChatRoom";
import { useAuth } from "@/hooks/useAuth";
import { useSearchParams } from "react-router-dom";

export default function ChatPage() {
  const { user } = useAuth();

  const [searchParams] = useSearchParams();
  const storeId = searchParams.get("store_id");

  return (
    <div className="h-screen w-screen flex flex-col">
      <ChatRoom
      currentUser={user}
      contextStoreId={storeId ? parseInt(storeId) : null}
      />
    </div>
  );
}

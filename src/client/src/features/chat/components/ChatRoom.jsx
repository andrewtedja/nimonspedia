import { useState, useRef, useEffect } from "react";
import useChat from "../hooks/useChat";
import Message from "./ChatMessage";

export default function ChatRoom({ currentUser }) {
  const {
    rooms,
    refreshRooms,
    selectedRoom,
    selectRoom,
    messages,
    typingUser,
    sendMessage,
    markRead,
    setTyping,
    canSend,
    checkFeatureFlag,
    enablePush,
  } = useChat(currentUser);

  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [productId, setProductId] = useState("");
  const inputRef = useRef();

  useEffect(() => {
    if (currentUser) {
      checkFeatureFlag(currentUser.user_id || currentUser.id);
    }
    enablePush();
  }, [checkFeatureFlag, currentUser, enablePush]);

  const onSend = async () => {
    if (!canSend) return;
    if (!text.trim() && !file && !productId) return;
    await sendMessage({
      messageType: file ? "image" : productId ? "item_preview" : "text",
      content: text.trim() || null,
      productId: productId || null,
      file,
    });
    setText("");
    setFile(null);
    setProductId("");
  };

  return (
    <div className="chat-wrapper">
      <aside className="chat-rooms">
        <div className="rooms-header">
          <button onClick={refreshRooms}>Refresh</button>
        </div>
        <ul>
          {rooms.map((r) => (
            <li
              key={r.room_id || r.id}
              onClick={() => selectRoom(r)}
              className={selectedRoom && (selectedRoom.room_id || selectedRoom.id) === (r.room_id || r.id) ? "active" : ""}>
              <div className="room-title">{r.store_name || `Store ${r.store_id || r.id}`}</div>
              <div className="room-last">{r.last_message || ""}</div>
            </li>
          ))}
        </ul>
      </aside>

      <main className="chat-panel">
        <header className="panel-header">
          {selectedRoom ? selectedRoom.store_name || `Store ${selectedRoom.store_id || selectedRoom.id}` : "Pilih room"}
        </header>

        <div className="messages-area">
          {messages.map((m) => (
            <Message key={m.id} msg={m} me={currentUser?.user_id || currentUser?.id} onRead={markRead} />
          ))}
          {typingUser && <div className="typing">{typingUser} mengetik...</div>}
        </div>

        <div className="composer">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setTyping();
            }}
            placeholder="Ketik pesan..."
            disabled={!canSend}
          />
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} disabled={!canSend} />
          <input
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            placeholder="Preview product id (optional)"
            disabled={!canSend}
          />
          <button onClick={onSend} disabled={!canSend}>
            Kirim
          </button>
          {!canSend && <div className="flag-disabled">Fitur chat dinonaktifkan</div>}
        </div>
      </main>
    </div>
  );
}

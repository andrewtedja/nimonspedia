import { useState, useRef, useEffect } from "react";
import useChat from "../hooks/useChat";
import Message from "./ChatMessage";

export default function ChatRoom({ currentUser, contextProductId, contextStoreId }) {
  const {
    rooms,
    isLoadingRooms,
    selectedRoom,
    selectRoom,
    messages,
    typingUser,
    sendMessage,
    setTyping,
    canSend,
    createOrSelectRoom
  } = useChat(currentUser);

  const convertDate = (dateString) => {
		if (!dateString) return null;
		const dateStr =
			typeof dateString === "string" ? dateString : dateString.date;
		if (!dateStr) return null;

		const iso = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T") + "Z";
		return new Date(iso);
	};

  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);
  // console.log("mamamamama")
  // console.log(contextStoreId);
  // console.log(createOrSelectRoom);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (contextStoreId && createOrSelectRoom) {
      createOrSelectRoom(contextStoreId);
    }
  }, [contextStoreId, createOrSelectRoom]);

  const onSend = () => {
    if (!text.trim()) return;
    sendMessage({ content: text, messageType: "text" });
    setText("");
  };

  const handleKeyPress = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          onSend();
      }
  }

  const getPartnerName = (room) => {
      if (!room) return "Unknown";

      if (room.chat_partner_name) return room.chat_partner_name;

      if (currentUser?.role === 'SELLER') {
          return room.buyer_name || `Buyer #${room.buyer_id}`;
      } else {
          return room.store_name || `Store #${room.store_id}`;
      }
  };

  const getPartnerImage = (room) => {
      return room.store_logo_path || "https://ui-avatars.com/api/?name=" + getPartnerName(room);
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-white border-t border-gray-200">

      <aside className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-4 border-b bg-white">
          <h2 className="text-xl font-bold text-gray-800">Pesan</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoadingRooms ? (
             <div className="p-4 text-center text-gray-500">Memuat percakapan...</div>
          ) : rooms.length === 0 ? (
            <div className="p-6 text-center text-gray-500 flex flex-col items-center">
              <span className="text-4xl mb-2">📭</span>
              <p>Belum ada percakapan</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {rooms.map((room) => {
                const roomKey = `${room.store_id}-${room.buyer_id}`;
                const isActive = selectedRoom &&
                                 selectedRoom.store_id === room.store_id &&
                                 selectedRoom.buyer_id === room.buyer_id;

                return (
                  <li
                    key={roomKey}
                    onClick={() => selectRoom(room)}
                    className={`p-4 cursor-pointer transition flex items-center gap-3 ${
                      isActive ? "bg-white border-l-4 border-green-500 shadow-sm" : "hover:bg-white"
                    }`}
                  >
                    <img
                        src={getPartnerImage(room)}
                        alt="Avatar"
                        className="w-12 h-12 rounded-full object-cover bg-gray-200"
                        onError={(e) => e.target.src = "https://ui-avatars.com/api/?name=?"}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                          <h4 className="font-semibold text-gray-900 truncate">
                              {getPartnerName(room)}
                          </h4>
                          {room.updated_at && (
                              <span className="text-[10px] text-gray-400">
                                  {convertDate(room.updated_at).toLocaleDateString()}
                              </span>
                          )}
                      </div>
                      <p className={`text-sm truncate ${room.unread_count > 0 ? 'font-bold text-black' : 'text-gray-500'}`}>
                        {room.last_message || "Mulai percakapan..."}
                      </p>
                    </div>
                    {Number(room.unread_count) > 0 && (
                        <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                            {room.unread_count}
                        </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col bg-white">
        {selectedRoom ? (
          <>
            <header className="px-6 py-3 border-b border-gray-200 flex items-center gap-3 shadow-sm z-10 bg-white">
              <img
                  src={getPartnerImage(selectedRoom)}
                  alt="Avatar"
                  className="w-10 h-10 rounded-full object-cover bg-gray-200"
              />
              <div>
                <h3 className="font-bold text-gray-800 text-lg">
                    {getPartnerName(selectedRoom)}
                </h3>
                {typingUser ? (
                    <p className="text-xs text-green-600 font-medium animate-pulse">Sedang mengetik...</p>
                ) : (
                    <p className="text-xs text-gray-500">Online</p>
                )}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((m, idx) => (
                <Message
                  key={idx}
                  msg={m}
                  currentUserId={currentUser?.user_id}
                  onRead={() => {}}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex gap-3 items-center max-w-4xl mx-auto">
                <input
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setTyping();
                  }}
                  onKeyDown={handleKeyPress}
                  disabled={!canSend}
                  placeholder={canSend ? "Ketik pesan..." : "Chat dinonaktifkan"}
                  className="flex-1 px-5 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                />

                <button
                  onClick={onSend}
                  disabled={!canSend || !text.trim()}
                  className="p-3 bg-green-600 text-white rounded-full hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-transform active:scale-95"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 select-none">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-gray-300">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
            </div>
            <p className="text-lg font-medium">Pilih percakapan untuk memulai chat</p>
          </div>
        )}
      </main>
    </div>
  );
}
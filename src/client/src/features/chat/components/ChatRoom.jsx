import { useState, useRef, useEffect } from "react";
import useChat from "../hooks/useChat";
import Message from "./ChatMessage";

export default function ChatRoom({ currentUser, contextProductId, contextStoreId }) {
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
    createOrSelectRoom,
  } = useChat(currentUser);

  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [productId, setProductId] = useState(contextProductId || "");
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      checkFeatureFlag(currentUser.user_id || currentUser.id);
    }
    enablePush();
  }, [checkFeatureFlag, currentUser, enablePush]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (contextStoreId && !selectedRoom) {
      createOrSelectRoom(contextStoreId);
    }
  }, [contextStoreId, selectedRoom, createOrSelectRoom]);

  const onSend = async () => {
    if (!canSend) return;
    if (!text.trim() && !file && !productId) return;
    if (!selectedRoom) return;

    await sendMessage({
      messageType: file ? "image" : productId ? "item_preview" : "text",
      content: text.trim() || null,
      productId: productId || null,
      file,
    });
    setText("");
    setFile(null);
    setProductId(contextProductId || "");
  };

  const handleSelectRoom = (room) => {
    selectRoom(room);
  };

  return (
    <div className="flex h-screen bg-white">
      <aside className="w-80 border-r border-gray-200 flex flex-col bg-white">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Chat</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {rooms.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <p>Belum ada chat</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {rooms.map((r) => {
                const isActive = selectedRoom && (selectedRoom.room_id || selectedRoom.id) === (r.room_id || r.id);
                return (
                  <li
                    key={r.room_id || r.id}
                    onClick={() => handleSelectRoom(r)}
                    className={`p-4 cursor-pointer transition ${
                      isActive ? "bg-green-50 border-l-4 border-green-500" : "hover:bg-gray-50"
                    }`}>
                    <div className="flex items-center gap-3">
                      {r.store_logo && (
                        <img src={r.store_logo} alt={r.store_name} className="w-12 h-12 rounded-full object-cover" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 truncate">
                          {r.store_name || `Store ${r.store_id || r.id}`}
                        </div>
                        {r.last_message && <div className="text-sm text-gray-500 truncate">{r.last_message}</div>}
                        {r.updated_at && (
                          <div className="text-xs text-gray-400">{new Date(r.updated_at).toLocaleDateString("id-ID")}</div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
      <main className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            <header className="border-b border-gray-200 p-4 bg-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                {selectedRoom.store_logo && (
                  <img
                    src={selectedRoom.store_logo}
                    alt={selectedRoom.store_name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                )}
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {selectedRoom.store_name || `Store ${selectedRoom.store_id || selectedRoom.id}`}
                  </h3>
                  {selectedRoom.role && (
                    <span className="inline-block text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full mt-1">
                      {selectedRoom.role}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg hover:bg-gray-100 transition">⋮</button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
              {messages.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p>Mulai percakapan dengan toko ini</p>
                </div>
              )}

              {messages.map((m) => (
                <Message
                  key={m.message_id || m.id}
                  msg={m}
                  currentUserId={currentUser?.user_id || currentUser?.id}
                  onRead={markRead}
                />
              ))}

              {typingUser && <div className="text-sm text-gray-500 italic">{typingUser} sedang mengetik...</div>}

              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-gray-200 p-4 bg-white">
              {!canSend && (
                <div className="mb-3 p-3 bg-red-50 text-red-700 rounded-lg text-sm">Fitur chat dinonaktifkan untuk akun Anda</div>
              )}

              <div className="flex gap-3 items-end">
                <input
                  ref={inputRef}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (text.trim()) setTyping();
                  }}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      onSend();
                    }
                  }}
                  placeholder="Tulis Pesan..."
                  disabled={!canSend}
                  className="flex-1 px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                />

                <label className="cursor-pointer">
                  <input
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    disabled={!canSend}
                    className="hidden"
                    accept="image/*"
                  />
                  <span className="text-2xl">➕</span>
                </label>

                <button
                  onClick={onSend}
                  disabled={!canSend || (!text.trim() && !file && !productId)}
                  className="px-6 py-2 bg-green-500 text-white rounded-full hover:bg-green-600 disabled:bg-gray-300 transition flex items-center gap-2">
                  ▶
                </button>
              </div>

              {file && (
                <div className="mt-3 flex items-center gap-2 p-2 bg-gray-100 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">{file.name}</span>
                  <button onClick={() => setFile(null)} className="ml-auto text-gray-500 hover:text-red-500">
                    ✕
                  </button>
                </div>
              )}

              {!contextProductId && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    placeholder="Bagikan produk (ID)"
                    disabled={!canSend}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                  />
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Mari memulai obrolan!</h2>
              <p className="text-gray-600 mb-6">Pilih pesan di samping untuk mulai chat dengan penjual.</p>
              {rooms.length === 0 && (
                <button
                  onClick={refreshRooms}
                  className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition">
                  Muat Chat
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

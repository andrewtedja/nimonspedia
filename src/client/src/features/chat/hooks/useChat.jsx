import { useEffect, useRef, useState, useCallback } from "react";
import { useSocket, useSocketEvent } from "@/hooks/useSocket";
import { getRooms, getMessages, sendMessageApi, getUserFeatureFlag, registerPushSubscription } from "../api/client";

export const useChat = (currentUser) => {
  const { socket, isConnected } = useSocket();
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [canSend, setCanSend] = useState(true);
  const socketRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const rs = await getRooms();
        if (!mounted) return;
        setRooms(rs || []);
      } catch (err) {
        console.err(err);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);


  // useSocketEvent sudah menghandel connection dan disconnection
  useSocketEvent("connect", () => {
    console.log("socket connected");
  });

  useSocketEvent("room-history", (history) => {
    setMessages(history || []);
  });

  useSocketEvent("new-message", (msg) => {
    setMessages((m) => [...m, msg]);
    try {
      if (document.hidden && msg.sender !== currentUser?.id && window.Notification?.permission === "granted") {
        new Notification("Pesan baru", { body: msg.content || msg.text || "Ada pesan baru" });
      }
    } catch (e) {}
  });

  useSocketEvent("typing", (uid) => {
    setTypingUser(uid);
    setTimeout(() => setTypingUser(null), 1500);
  });

  useSocketEvent("read-message", ({ messageId, userId }) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, readBy: Array.from(new Set([...(m.readBy || []), userId])) } : m))
    );
  });

  useSocketEvent('receive_message', (newMessage) => {
    console.log('New Message:', newMessage);
    // Tambahkan pesan baru ke state (Functional update state)
    setMessages((prev) => [...prev, newMessage]);
  });

  const refreshRooms = useCallback(async () => {
    const rs = await getRooms();
    setRooms(rs || []);
  }, []);

  const selectRoom = useCallback(async (room) => {
    setSelectedRoom(room);
    try {
      const msgs = await getMessages(room.room_id || room.id || room);
      setMessages(msgs || []);
    } catch (err) {
      if (socketRef.current) socketRef.current.emit("join-room", room.room_id || room.id || room);
    }
    if (socketRef.current) socketRef.current.emit("join-room", room.room_id || room.id || room);
  }, []);

  const sendMessage = useCallback(
    async ({ messageType = "text", content, productId, file }) => {
      if (!selectedRoom) return null;
      if (!canSend) return null;
      const roomId = selectedRoom.room_id || selectedRoom.id;
      const temp = {
        id: `tmp-${Date.now()}`,
        roomId,
        sender: currentUser?.id,
        message_type: messageType,
        content: content || null,
        product_id: productId || null,
        file_url: file ? URL.createObjectURL(file) : undefined,
        readBy: [],
        created_at: new Date().toISOString(),
      };
      setMessages((m) => [...m, temp]);

      try {
        const saved = await sendMessageApi({ roomId, messageType, content, productId, file });
        setMessages((prev) => prev.map((pm) => (pm.id === temp.id ? saved : pm)));
        socketRef.current?.emit("send-message", {
          roomId,
          text: saved.content || saved.text || "",
          messageType: saved.message_type,
          productId: saved.product_id,
          fileUrl: saved.file_url,
        });
        return saved;
      } catch (err) {
        return null;
      }
    },
    [selectedRoom, canSend, currentUser]
  );

  const markRead = useCallback(
    (messageId) => {
      if (!selectedRoom || !socketRef.current) return;
      const roomId = selectedRoom.room_id || selectedRoom.id;
      socketRef.current.emit("read-message", { roomId, messageId });
    },
    [selectedRoom]
  );

  const setTyping = useCallback(() => {
    if (!selectedRoom || !socketRef.current) return;
    const roomId = selectedRoom.room_id || selectedRoom.id;
    socketRef.current.emit("typing", roomId);
  }, [selectedRoom]);

  const checkFeatureFlag = useCallback(async (userId) => {
    try {
      const res = await getUserFeatureFlag(userId);
      setCanSend(Boolean(res?.is_enabled ?? true));
    } catch (err) {
      setCanSend(true);
    }
  }, []);

  const enablePush = useCallback(async () => {
    if (!("Notification" in window)) return null;
    if (Notification.permission === "default") await Notification.requestPermission();
    if (Notification.permission !== "granted") return null;
    try {
      const sub = { browser: "local-notification" };
      await registerPushSubscription(sub);
      return true;
    } catch (e) {
      return false;
    }
  }, []);

  return {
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
  };
};

export default useChat;

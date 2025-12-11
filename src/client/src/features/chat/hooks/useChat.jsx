import { useEffect, useState, useCallback } from "react";
import { useSocket, useSocketEvent } from "@/hooks/useSocket";
import { getRooms, getMessages, sendMessageApi, getUserFeatureFlag } from "../api/client";

export const useChat = (currentUser) => {
  const { socket, isConnected } = useSocket();
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [canSend, setCanSend] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const rs = await getRooms();
        if (!mounted) return;
        setRooms(rs || []);
      } catch (err) {
        console.error("Error fetching rooms:", err);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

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
    } catch (e) {
      console.error("Notification error:", e);
    }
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

  useSocketEvent("receive_message", (newMessage) => {
    console.log("New Message:", newMessage);
    setMessages((prev) => [...prev, newMessage]);
  });

  const refreshRooms = useCallback(async () => {
    try {
      const rs = await getRooms();
      setRooms(rs || []);
    } catch (err) {
      console.error("Error refreshing rooms:", err);
    }
  }, []);

  const selectRoom = useCallback(
    async (room) => {
      setSelectedRoom(room);
      try {
        const msgs = await getMessages(room.store_id, room.buyer_id);
        setMessages(msgs || []);
      } catch (err) {
        console.error("Error fetching messages:", err);
        if (isConnected) socket.emit("join-room", `${room.store_id}_${room.buyer_id}`);
      }
      if (isConnected) socket.emit("join-room", `${room.store_id}_${room.buyer_id}`);
    },
    [isConnected, socket]
  );

  const createOrSelectRoom = useCallback(
    async (storeId) => {
      try {
        const existing = rooms.find((r) => r.store_id === storeId);
        if (existing) {
          selectRoom(existing);
          return existing;
        }

        await refreshRooms();
        const updated = rooms.find((r) => r.store_id === storeId);
        if (updated) {
          selectRoom(updated);
          return updated;
        }
      } catch (err) {
        console.error("Error creating/selecting room:", err);
      }
      return null;
    },
    [rooms, selectRoom, refreshRooms]
  );

  const sendMessage = useCallback(
    async ({ messageType = "text", content, productId, file }) => {
      if (!selectedRoom) return null;
      if (!canSend) return null;

      const storeId = selectedRoom.store_id;
      const buyerId = selectedRoom.buyer_id;

      const temp = {
        id: `tmp-${Date.now()}`,
        store_id: storeId,
        buyer_id: buyerId,
        sender_id: currentUser?.user_id || currentUser?.id,
        message_type: messageType,
        content: content || null,
        product_id: productId || null,
        file_url: file ? URL.createObjectURL(file) : undefined,
        is_read: false,
        created_at: new Date().toISOString(),
      };
      setMessages((m) => [...m, temp]);

      try {
        const saved = await sendMessageApi({ storeId, buyerId, messageType, content, productId, file });
        setMessages((prev) => prev.map((pm) => (pm.id === temp.id ? saved : pm)));
        socket.emit("send-message", {
          storeId,
          buyerId,
          text: saved.content || saved.text || "",
          messageType: saved.message_type,
          productId: saved.product_id,
          fileUrl: saved.file_url,
        });
        return saved;
      } catch (err) {
        console.error("Error sending message:", err);
        setMessages((prev) => prev.filter((m) => m.id !== temp.id));
        return null;
      }
    },
    [selectedRoom, canSend, currentUser, socket]
  );

  const markRead = useCallback(
    (messageId) => {
      if (!selectedRoom || !isConnected) return;
      socket.emit("read-message", {
        storeId: selectedRoom.store_id,
        buyerId: selectedRoom.buyer_id,
        messageId,
      });
    },
    [isConnected, selectedRoom, socket]
  );

  const setTyping = useCallback(() => {
    if (!selectedRoom || !isConnected) return;
    const roomId = selectedRoom.room_id || selectedRoom.id;
    socket.emit("typing", roomId);
  }, [isConnected, selectedRoom, socket]);

  const checkFeatureFlag = useCallback(async (userId) => {
    try {
      const res = await getUserFeatureFlag(userId);
      setCanSend(Boolean(res?.is_enabled ?? true));
    } catch (err) {
      console.error("Error checking feature flag:", err);
      setCanSend(true);
    }
  }, []);

  const enablePush = useCallback(async () => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      console.warn("Service Worker or Push Manager not supported");
      return false;
    }

    try {
      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }

      if (Notification.permission !== "granted") {
        console.warn("Notification permission denied");
        return false;
      }

      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      console.log("Service Worker registered:", registration);

      const vapidResponse = await fetch("/api/push/vapid");
      if (!vapidResponse.ok) {
        throw new Error("Failed to fetch VAPID public key");
      }

      const vapidData = await vapidResponse.json();
      const publicKey = vapidData.data?.publicKey;

      if (!publicKey) {
        throw new Error("No VAPID public key received");
      }

      const applicationServerKey = urlBase64ToUint8Array(publicKey);

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });

      console.log("Push subscription created:", subscription);

      const subscribeResponse = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });

      if (!subscribeResponse.ok) {
        throw new Error("Failed to save subscription to server");
      }

      console.log("Push subscription saved to server");
      return true;
    } catch (error) {
      console.error("Error enabling push notifications:", error);
      return false;
    }
  }, []);

  const urlBase64ToUint8Array = (base64String) => {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  return {
    rooms,
    refreshRooms,
    selectedRoom,
    selectRoom,
    createOrSelectRoom,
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

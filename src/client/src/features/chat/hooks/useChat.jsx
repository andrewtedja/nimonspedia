import { useEffect, useState, useCallback, useRef } from "react";
import { useSocket, useSocketEvent } from "@/hooks/useSocket";
import { getRooms, getMessages, sendMessageApi, getUserFeatureFlag, createRoom } from "../api/client";

export const useChat = (currentUser) => {
  const { socket, isConnected } = useSocket();
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [canSend, setCanSend] = useState(true);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);

  const selectedRoomRef = useRef(null);

  useEffect(() => {
    selectedRoomRef.current = selectedRoom;
  }, [selectedRoom]);



  const refreshRooms = useCallback(async () => {
    setIsLoadingRooms(true);
    try {
      console.log("Fetching chat rooms...");
      const rs = await getRooms();
      console.log("Chat rooms fetched:", rs);

      if (Array.isArray(rs)) {
        setRooms(rs);
      } else {
        console.warn("API response is not an array:", rs);
        setRooms([]);
      }
    } catch (err) {
      console.error("Error fetching rooms:", err);
      setRooms([]);
    } finally {
      setIsLoadingRooms(false);
    }
  }, []);

  const createOrSelectRoom = useCallback(
    async (storeId) => {
      const existing = rooms.find((r) => Number(r.store_id) === Number(storeId));

      if (existing) {
        selectRoom(existing);
        return existing;
      }

      try {
        const newRoom = await createRoom(storeId);

        if (newRoom) {
          await refreshRooms();

          selectRoom(newRoom);
          return newRoom;
        }
      } catch (err) {
        console.error("Error creating/selecting room:", err);
      }
                return null;
    },
    []
  );

  // panggil refreshRooms saat komponen dimount
  useEffect(() => {
    refreshRooms();
  }, [refreshRooms]);

  const selectRoom = useCallback(async (room) => {
      if (selectedRoomRef.current) {
          // leave old room socket
          const oldRoomName = `chat_${selectedRoomRef.current.store_id}_${selectedRoomRef.current.buyer_id}`;
          if (isConnected) socket.emit('leave_chat', oldRoomName);
      }

      setSelectedRoom(room);
      setMessages([]); // reset messages ui

      try {
        const msgs = await getMessages(room.store_id, room.buyer_id);
        if(Array.isArray(msgs)) setMessages(msgs);

        if (isConnected) {
            const newRoomName = `chat_${room.store_id}_${room.buyer_id}`;
            console.log("Joining socket room:", newRoomName);
            socket.emit('join_chat', newRoomName);
        }
      } catch (err) {
        console.error("Error join room:", err);
      }
    },
    [isConnected, socket]
  );

  useSocketEvent("receive_message", (newMsg) => {
    const currentRoom = selectedRoomRef.current;

    if (currentRoom &&
        Number(currentRoom.store_id) === Number(newMsg.store_id) &&
        Number(currentRoom.buyer_id) === Number(newMsg.buyer_id)) {

        setMessages((prev) => [...prev, newMsg]);

        if (newMsg.sender_id !== currentUser?.user_id) {
             socket.emit('mark_read', { storeId: newMsg.store_id, buyerId: newMsg.buyer_id });
        }
    }
    refreshRooms();
  });

  useSocketEvent("partner_typing", () => {
    setTypingUser(true);
    setTimeout(() => setTypingUser(false), 2000);
  });

  const sendMessage = useCallback(({ messageType = "text", content, productId, file }) => {
      if (!selectedRoom || !canSend || !isConnected) {
          console.warn("Cannot send message: Disconnected or No Room Selected");
          return;
      }


      const payload = {
          storeId: selectedRoom.store_id,
          buyerId: selectedRoom.buyer_id,
          content: content,
          messageType: messageType,
          productId: productId
      };

      socket.emit('send_message', payload, (response) => {
          if (response.status !== 'success') {
              console.error("Socket send error:", response.message);
              alert("Gagal mengirim pesan: " + response.message);
          }
      });
    },
    [selectedRoom, canSend, isConnected, socket]
  );

  const setTyping = useCallback(() => {
    if (!selectedRoom || !isConnected) return;
    const roomName = `chat_${selectedRoom.store_id}_${selectedRoom.buyer_id}`;
    socket.emit("typing", roomName);
  }, [isConnected, selectedRoom, socket]);

  return {
    rooms,
    isLoadingRooms,
    selectedRoom,
    selectRoom,
    messages,
    typingUser,
    sendMessage,
    setTyping,
    canSend,
    refreshRooms,
    createOrSelectRoom
  };
};

export default useChat;
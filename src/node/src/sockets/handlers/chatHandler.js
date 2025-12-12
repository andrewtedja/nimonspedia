// import * as chatRepository from '../../repositories/chatRepository.js';
import { createMessage, markRead } from '../../repositories/chatRepository.js';

export const registerChatHandlers = (io, socket) => {

    socket.on('join_chat', (roomName) => {
        // format roomName: "chat_{store_id}_{buyer_id}"
        socket.join(roomName);
        console.log(`User ${socket.user.id} joined chat: ${roomName}`);
    });

    socket.on('leave_chat', (roomName) => {
        socket.leave(roomName);
    });

    socket.on('send_message', async (payload, callback) => {
        try {
            const senderId = socket.user.id;

            const message = await createMessage({
                store_id: payload.storeId,
                buyer_id: payload.buyerId,
                sender_id: senderId,
                content: payload.content,
                message_type: payload.messageType,
                product_id: payload.productId
            });

            const roomName = `chat_${payload.storeId}_${payload.buyerId}`;

            io.to(roomName).emit('receive_message', {
                ...message,
                sender_id: senderId,
                is_self: true
            });

            const targetId = (socket.user.role === 'SELLER') ? payload.buyerId : payload.storeUserId; // Logic ini butuh mapping store->user di frontend/payload
            if (targetId) {
                io.to(`user_${targetId}`).emit('chat_notification', message);
            }

            if (callback) callback({ status: 'success', data: message });

        } catch (error) {
            console.error("Chat Error:", error);
            if (callback) callback({ status: 'error', message: error.message });
        }
    });

    socket.on('typing', (roomName) => {
        socket.to(roomName).emit('partner_typing', { userId: socket.user.id });
    });

    socket.on('mark_read', async (payload) => {
        try {
            await markRead(payload.storeId, payload.buyerId, socket.user.id);
        } catch(e) { console.error(e); }
    });
};
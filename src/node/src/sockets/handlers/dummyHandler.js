export const registerDummyHandler = (io, socket) => {
    // User join ke room
    socket.on('join', (roomID) => {
        socket.join(`dummy_${roomID}`);
        console.log(`Socket ${socket.id} joined dummy_${roomID}`);
    });

    // User melakukan broadcast di room
    socket.on('broadcast', async (payload) => {
        try {
            // Broadcast ke semua orang di room lelang tersebut
            io.to(`dummy_${payload.auctionId}`).emit('hello', {});

        } catch (error) {
            socket.emit('error_message', error.message);
        }
    });
};
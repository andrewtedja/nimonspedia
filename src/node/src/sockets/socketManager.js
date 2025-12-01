import { Server } from 'socket.io';
import { registerDummyHandler } from './handlers/dummyHandler.js';

export const initSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        },
        path: '/socket.io'
    });

    // io.use(verifyPhpSession);

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.id}`);

        // register socket handlers
        registerDummyHandler(io, socket);

        socket.on('disconnect', () => {
            console.log('User disconnected');
        });
    });

    return io;
};

export default initSocket;
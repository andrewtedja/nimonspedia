import { Server } from 'socket.io';
import { registerDummyHandler } from './handlers/dummyHandler.js';
import { socketCookieParser } from '../middlewares/socketCookieParser.js';
import { requirePhpSessionSocket } from '../middlewares/sessionAuth.js';
import { registerAuctionHandlers } from "./handlers/auctionHandler.js"
import { registerChatHandlers } from './handlers/chatHandler.js';

export const initSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: "http://localhost:8080",
            methods: ["GET", "POST"],
            credentials: true
        },
        path: '/socket.io'
    });

    io.use(socketCookieParser());
    io.use(requirePhpSessionSocket);

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.id}`);

        // register socket handlers
        registerDummyHandler(io, socket);
        registerAuctionHandlers(io, socket);
        registerChatHandlers(io, socket);

        socket.on('disconnect', () => {
            console.log('User disconnected');
        });
    });


    return io;
};

export default initSocket;
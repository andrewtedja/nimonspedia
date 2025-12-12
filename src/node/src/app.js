import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/index.js';
import { initSocket } from './sockets/socketManager.js';
import { globalErrorHandler } from './middlewares/errorMiddleware.js';
import cookieParser from 'cookie-parser';
import { startAuctionScheduler } from './services/auctionScheduler.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = initSocket(httpServer);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use('/', routes);

// handle 404
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Can't find ${req.originalUrl} on this server!`
    });
});

app.use(globalErrorHandler);

startAuctionScheduler(io);

export default httpServer;
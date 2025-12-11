import db from "../../config/db.js";

const auctionTimers = {};
export const registerAuctionHandlers = (io, socket) => {
    socket.on('join_auction', (auctionId) => {
        socket.join(`auction_${auctionId}`);
        console.log(`Socket ${socket.id} joined auction_${auctionId}`);
    });

    socket.on('place_bid', async (payload, callback) => {
        try {
            // mugnkin panggil service untuk validasi dan simpan ke db
            // const newbid = await auctionservice.createbid(payload);

            const userId = socket.user.id;
            const userRole = socket.user.role;

            if (userRole !== 'BUYER') {
                return socket.emit('error_message', 'Only buyers can bid');
            }
            const auctionId = payload.auctionId;

            // validasi & insert bid ke db
            const result = await db.tx(async t => {

                //  TODO: (Logic potong saldo, insert bid)
                return t.one(`
                    UPDATE auctions
                    SET current_price = $1,
                        end_time = NOW() + INTERVAL '15 seconds'
                    WHERE auction_id = $2
                    RETURNING *
                `, [payload.amount, auctionId]);
            });
            const result2 = await db.tx(async t => {
                return t.one(`
                    INSERT INTO
                    auction_bids (auction_id,bidder_id, bid_amount, bid_time)
                    VALUES ($1, $2, $3, $4)
                    RETURNING *
                `, [auctionId, userId, payload.amount, new Date()]);
            });

            console.log(`User ${userId} melakukan bid sebesar ${payload.amount} dengan idd ${result2.bid_id}`);

            // broadcast bid baru
            io.to(`auction_${auctionId}`).emit(`auction_${auctionId}_bid`, {
                amount: result.current_price,
                timestamp: result2.last_bid_at,
                // kirim deadline baru ke client
                new_deadline: new Date(new Date(result2.bid_time).getTime() + 15000).toISOString()
            });

            if (auctionTimers[auctionId]) {
                clearTimeout(auctionTimers[auctionId]);
            }

            // Set timer baru
            auctionTimers[auctionId] = setTimeout(async () => {
                console.log(`Auction ${auctionId} Time's Up! Closing...`);

                // finalize auction di db
                await db.none(`
                    UPDATE auctions SET status = 'ended', winner_id = $1 WHERE auction_id = $2
                `, [userId, auctionId]);

                io.to(`auction_${auctionId}`).emit(`auction_${auctionId}_status`, {
                    status: 'ended',
                    winner_id: userId
                });

                delete auctionTimers[auctionId];

            }, 15000);

            if (callback) {
                callback({
                    status: 'success',
                    message: `User ${userId} melakukan bid sebesar ${payload.amount} dengan idd ${result2.bid_id}, `,
                    data: result
                });
            }

        } catch (error) {
            if (callback) {
                callback({
                    status: 'error',
                    message: error.message || 'Gagal melakukan bid'
                });
            }
        }
    });
}
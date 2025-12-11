import db from '../config/db.js';

export const startAuctionScheduler = (io) => {
    setInterval(async () => {
        try {
            const auctionsToStart = await db.any(
                `UPDATE auctions
                 SET status = 'active'
                 WHERE status = 'scheduled' AND start_time <= NOW()
                 RETURNING auction_id, product_id, start_time`
            );

            if (auctionsToStart.length > 0) {
                // broadcast
                auctionsToStart.forEach(auc => {
                    io.emit('auction_update', {
                        auction_id: auc.auction_id,
                        status: 'active',
                        end_time: null
                    });
                });
            }
        } catch (error) {
            console.error('Scheduler Error:', error);
        }
    }, 10000);
};
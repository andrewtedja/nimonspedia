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
                io.to('auction_lobby').emit('auction_list_update', {
                    type: 'BATCH_START',
                    auction_ids: auctionsToStart.map(a => a.auction_id)
                });

                auctionsToStart.forEach(auc => {
                    io.to('auction_lobby').emit('auction_update_active', {
                        auction_id: auc.auction_id,
                        status: 'active',
                        end_time: null
                    });

                    io.to(`auction_${auc.auction_id}`).emit(`auction_${auc.auction_id}_status`, {
                       status: 'active'
                    });
                });

            }
        } catch (error) {
            console.error('Scheduler Error:', error);
        }
    }, 5000);
};
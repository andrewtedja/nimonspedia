import db from '../config/db.js';

export const finalizeAuctionOrder = async (auctionId, winnerId, finalPrice) => {
    const result = await db.tx('finalize-auction', async (t) => {
        const auctionDetail = await t.oneOrNone(`
            SELECT
                a.product_id, a.quantity, a.starting_price,
                p.store_id,
                u.address AS buyer_address
            FROM auctions a
            JOIN product p ON p.product_id = a.product_id
            JOIN user_ u ON u.user_id = $1
            WHERE a.auction_id = $2
        `, [winnerId, auctionId]);

        if (!auctionDetail) {
            throw new Error(`Auction ${auctionId} or Buyer ${winnerId} not found.`);
        }

        const { product_id, quantity, store_id, buyer_address } = auctionDetail;
        const subtotal = finalPrice * quantity;
        const now = new Date().toISOString();

        await t.none(`
            UPDATE auctions
            SET status = 'ended', winner_id = $1
            WHERE auction_id = $2
        `, [winnerId, auctionId]);

        await t.none(`
            UPDATE product
            SET stock = stock - $1, updated_at = NOW()
            WHERE product_id = $2
        `, [quantity, product_id]);

        const newOrder = await t.one(`
            INSERT INTO order_ (
                buyer_id, store_id, total_price, shipping_address, status, confirmed_at, created_at
            ) VALUES ($1, $2, $3, $4, 'approved', $5, $5)
            RETURNING order_id
        `, [winnerId, store_id, subtotal, buyer_address, now]);

        const orderId = newOrder.order_id;

        await t.none(`
            INSERT INTO order_items (
                order_id, product_id, quantity, price_at_order, subtotal
            ) VALUES ($1, $2, $3, $4, $5)
        `, [orderId, product_id, quantity, finalPrice, subtotal]);


        return { orderId, finalPrice };
    });

    return result;
};

export const placeBidTransaction = async (auctionId, userId, bidAmount) => {
    return await db.tx('place-bid-tx', async (t) => {

        const auction = await t.oneOrNone(`
            SELECT * FROM auctions
            WHERE auction_id = $1
            FOR UPDATE
        `, [auctionId]);

        if (!auction) throw new Error('Auction not found');


        if (auction.status !== 'active') {
            throw new Error('Auction is not active');
        }

        const minBid = auction.winner_id
            ? auction.current_price + auction.min_increment
            : auction.starting_price;

        if (bidAmount < minBid) {
            throw new Error(`Bid amount must be at least ${minBid}`);
        }

        const buyer = await t.one(`
            SELECT balance FROM user_
            WHERE user_id = $1
            FOR UPDATE
        `, [userId]);

        if (buyer.balance < bidAmount) {
            throw new Error('Insufficient balance');
        }

        await t.none(`
            UPDATE user_
            SET balance = balance - $1, updated_at = NOW()
            WHERE user_id = $2
        `, [bidAmount, userId]);

        if (auction.winner_id) {
            await t.none(`
                UPDATE user_
                SET balance = balance + $1, updated_at = NOW()
                WHERE user_id = $2
            `, [auction.current_price, auction.winner_id]);

            console.log(`Refunded ${auction.current_price} to user ${auction.winner_id}`);
        }

        const newBid = await t.one(`
            INSERT INTO auction_bids (auction_id, bidder_id, bid_amount, bid_time)
            VALUES ($1, $2, $3, NOW())
            RETURNING *
        `, [auctionId, userId, bidAmount]);

        const updatedAuction = await t.one(`
            UPDATE auctions
            SET
                current_price = $1,
                winner_id = $2,
                end_time = NOW() + INTERVAL '15 seconds'
            WHERE auction_id = $4
            RETURNING *
        `, [bidAmount, userId, newBid.bid_time, auctionId]);

        return {
            auction: updatedAuction,
            bid: newBid,
            previous_winner_id: auction.winner_id // untuk notifikasi socket
        };
    });
};
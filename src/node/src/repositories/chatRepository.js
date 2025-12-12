import db from '../config/db.js';

export const createMessage = async ({ store_id, buyer_id, sender_id, content, message_type, product_id }) => {
    return await db.tx(async t => {
        const message = await t.one(`
            INSERT INTO chat_messages
            (store_id, buyer_id, sender_id, content, message_type, product_id, is_read, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, FALSE, NOW())
            RETURNING *
        `, [store_id, buyer_id, sender_id, content, message_type || 'text', product_id]);

        await t.none(`
            UPDATE chat_room
            SET last_message_at = NOW(), updated_at = NOW()
            WHERE store_id = $1 AND buyer_id = $2
        `, [store_id, buyer_id]);

        return message;
    });
};

export const markRead = async (store_id, buyer_id, reader_id) => {
    await db.none(`
        UPDATE chat_messages
        SET is_read = TRUE
        WHERE store_id = $1 AND buyer_id = $2 AND sender_id != $3
    `, [store_id, buyer_id, reader_id]);
};
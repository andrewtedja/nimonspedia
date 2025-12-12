-- Admin accounts (all with password matching their role):
-- - admin@example.com / Admin123@
-- - superadmin@example.com / Super123@
-- - mod@example.com / Mod123@

INSERT INTO user_ (email, password, role, name, address, balance) VALUES
-- Admin user 1: admin@example.com / Admin123@
('admin@example.com', '$2b$10$42NzWY3ixu1t6.Kz8Iv1GevdrBX6e2K2DWn3sCSBxc0BZ9J5EadJW', 'ADMIN', 'Admin Nimonspedia', 'Jl. Admin Utama No. 1, Jakarta', 0),

-- Admin user 2: superadmin@example.com / Super123@
('superadmin@example.com', '$2b$10$BgJA/lyTR.9IRQpMZLsn/um/w61/pFoIS51xB./hTkKS0vvwxDwF6', 'ADMIN', 'Super Admin', 'Jl. Super Admin No. 2, Bandung', 0),

-- Admin user 3: mod@example.com / Mod123@
('mod@example.com', '$2b$10$49iqSbXkDVmfx.AjWc0Vjuc2MY3FKTJMf9yhmXXILVVxbR5D4sPda', 'ADMIN', 'Moderator Nimonspedia', 'Jl. Moderator No. 3, Surabaya', 0)

ON CONFLICT (email) DO NOTHING;

INSERT INTO auctions (product_id, starting_price, current_price, min_increment, quantity, start_time, end_time, status, winner_id)
VALUES
-- Active
(1, 500000, 750000, 50000, 1, NOW() - INTERVAL '2 hours', NOW() + INTERVAL '3 hours', 'active', NULL),
(3, 1000000, 1200000, 100000, 2, NOW() - INTERVAL '1 hour', NOW() + INTERVAL '4 hours', 'active', NULL),
(5, 300000, 300000, 25000, 1, NOW() - INTERVAL '30 minutes', NOW() + INTERVAL '2 hours', 'active', NULL),

-- Scheduled
(7, 800000, 800000, 75000, 1, NOW() + INTERVAL '2 hours', NOW() + INTERVAL '5 hours', 'scheduled', NULL),
(9, 1500000, 1500000, 150000, 3, NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 3 hours', 'scheduled', NULL),

-- Ended (winners = buyer_id 4 or 5)
(2, 600000, 900000, 50000, 1, NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day', 'ended', 4),
(4, 400000, 650000, 50000, 1, NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 days', 'ended', 5),

-- Cancelled
(6, 700000, 700000, 50000, 1, NOW() - INTERVAL '1 day', NOW() - INTERVAL '12 hours', 'cancelled', NULL)

ON CONFLICT DO NOTHING;

-- 3. INSERT SAMPLE AUCTION BIDS
-- Create bid history for active and ended auctions
-- Assume buyer user_ids 11, 12 exist from M1 seed

INSERT INTO auction_bids (auction_id, bidder_id, bid_amount, bid_time) VALUES
-- Bids for product 1 auction
((SELECT auction_id FROM auctions WHERE product_id = 1), 4, 550000, NOW() - INTERVAL '1 hour 50 minutes'),
((SELECT auction_id FROM auctions WHERE product_id = 1), 5, 600000, NOW() - INTERVAL '1 hour 40 minutes'),
((SELECT auction_id FROM auctions WHERE product_id = 1), 4, 650000, NOW() - INTERVAL '1 hour 20 minutes'),
((SELECT auction_id FROM auctions WHERE product_id = 1), 5, 700000, NOW() - INTERVAL '1 hour'),
((SELECT auction_id FROM auctions WHERE product_id = 1), 4, 750000, NOW() - INTERVAL '30 minutes'),

-- Bids for product 3 auction
((SELECT auction_id FROM auctions WHERE product_id = 3), 5, 1050000, NOW() - INTERVAL '50 minutes'),
((SELECT auction_id FROM auctions WHERE product_id = 3), 4, 1150000, NOW() - INTERVAL '40 minutes'),
((SELECT auction_id FROM auctions WHERE product_id = 3), 5, 1200000, NOW() - INTERVAL '20 minutes'),

-- Bids for ended auction product 2
((SELECT auction_id FROM auctions WHERE product_id = 2), 4, 650000, NOW() - INTERVAL '3 days'),
((SELECT auction_id FROM auctions WHERE product_id = 2), 5, 700000, NOW() - INTERVAL '2 days 23 hours'),
((SELECT auction_id FROM auctions WHERE product_id = 2), 4, 750000, NOW() - INTERVAL '2 days 22 hours'),
((SELECT auction_id FROM auctions WHERE product_id = 2), 5, 800000, NOW() - INTERVAL '2 days 21 hours'),

-- Bids for ended auction product 4
((SELECT auction_id FROM auctions WHERE product_id = 4), 4, 450000, NOW() - INTERVAL '5 days'),
((SELECT auction_id FROM auctions WHERE product_id = 4), 5, 500000, NOW() - INTERVAL '4 days 23 hours'),
((SELECT auction_id FROM auctions WHERE product_id = 4), 4, 550000, NOW() - INTERVAL '4 days 20 hours'),
((SELECT auction_id FROM auctions WHERE product_id = 4), 5, 600000, NOW() - INTERVAL '4 days 18 hours')

ON CONFLICT DO NOTHING;

-- Create chat rooms between buyers and stores
-- Assume buyer user_ids 4, 5 and store_ids 1-5 from M1 seed

INSERT INTO chat_room (store_id, buyer_id, last_message_at, created_at) VALUES
(1, 4, NOW() - INTERVAL '10 minutes', NOW() - INTERVAL '3 days'),
(1, 5, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '5 days'),
(2, 4, NOW() - INTERVAL '1 hour', NOW() - INTERVAL '2 days'),
(3, 5, NOW() - INTERVAL '5 hours', NOW() - INTERVAL '4 days'),
(4, 4, NOW() - INTERVAL '1 day', NOW() - INTERVAL '6 days'),
(5, 5, NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '1 day')

ON CONFLICT (store_id, buyer_id) DO NOTHING;

-- Create message history for each chat room
-- message_type: 'text' | 'image' | 'item_preview'
-- Assume seller user_ids for stores: store 1 = user 1, store 2 = user 2, etc.

INSERT INTO chat_messages (store_id, buyer_id, sender_id, message_type, content, product_id, is_read, created_at) VALUES
-- Chat room: Store 1, Buyer 4
(1, 4, 4, 'text', 'Halo, apakah produk ini masih tersedia?', NULL, TRUE, NOW() - INTERVAL '3 days'),
(1, 4, 1, 'text', 'Ya, masih tersedia. Ada yang bisa saya bantu?', NULL, TRUE, NOW() - INTERVAL '2 days 23 hours'),
(1, 4, 4, 'text', 'Apakah bisa nego harga?', NULL, TRUE, NOW() - INTERVAL '2 days 22 hours'),
(1, 4, 1, 'text', 'Untuk harga sudah nett ya kak. Tapi free ongkir!', NULL, TRUE, NOW() - INTERVAL '2 days 21 hours'),
(1, 4, 4, 'item_preview', 'Bagaimana dengan produk ini?', 2, TRUE, NOW() - INTERVAL '2 days 20 hours'),
(1, 4, 1, 'text', 'Produk itu juga bagus kak, stok masih banyak', NULL, TRUE, NOW() - INTERVAL '2 days 19 hours'),
(1, 4, 4, 'text', 'Oke, saya pikirkan dulu ya. Terima kasih!', NULL, TRUE, NOW() - INTERVAL '2 days 18 hours'),
(1, 4, 1, 'text', 'Siap kak, ditunggu ordernya!', NULL, FALSE, NOW() - INTERVAL '10 minutes'),

-- Chat room: Store 1, Buyer 5
(1, 5, 5, 'text', 'Min, ready stock untuk semua warna?', NULL, TRUE, NOW() - INTERVAL '5 days'),
(1, 5, 1, 'text', 'Ready kak, untuk warna hitam dan putih ada.', NULL, TRUE, NOW() - INTERVAL '4 days 23 hours'),
(1, 5, 5, 'text', 'Oke, saya ambil yang hitam ya', NULL, TRUE, NOW() - INTERVAL '4 days 22 hours'),
(1, 5, 1, 'text', 'Siap, langsung checkout aja kak', NULL, TRUE, NOW() - INTERVAL '4 days 21 hours'),

-- Chat room: Store 2, Buyer 4
(2, 4, 4, 'text', 'Pengiriman berapa lama kak?', NULL, TRUE, NOW() - INTERVAL '2 days'),
(2, 4, 2, 'text', 'Estimasi 2-3 hari kerja kak', NULL, TRUE, NOW() - INTERVAL '1 day 23 hours'),
(2, 4, 4, 'text', 'Bisa COD tidak?', NULL, TRUE, NOW() - INTERVAL '1 day 22 hours'),
(2, 4, 2, 'text', 'Maaf kak, untuk saat ini belum bisa COD', NULL, TRUE, NOW() - INTERVAL '1 day 21 hours'),
(2, 4, 4, 'image', '/uploads/chat/buyer11_product_question.jpg', NULL, TRUE, NOW() - INTERVAL '1 day 20 hours'),
(2, 4, 2, 'text', 'Wah mantap kak, cocok banget itu!', NULL, FALSE, NOW() - INTERVAL '1 hour'),

-- Chat room: Store 3, Buyer 5
(3, 5, 5, 'text', 'Halo seller, produk ori atau KW?', NULL, TRUE, NOW() - INTERVAL '4 days'),
(3, 5, 3, 'text', 'Produk 100% original kak, ada garansi resmi', NULL, TRUE, NOW() - INTERVAL '3 days 23 hours'),
(3, 5, 5, 'text', 'Oke mantap, langsung checkout ya', NULL, TRUE, NOW() - INTERVAL '3 days 22 hours'),
(3, 5, 3, 'text', 'Terima kasih kak, ditunggu reviewnya!', NULL, FALSE, NOW() - INTERVAL '5 hours'),

-- Chat room: Store 4, Buyer 4
(4, 4, 4, 'text', 'Masih ada diskon tidak?', NULL, TRUE, NOW() - INTERVAL '6 days'),
(4, 4, 4, 'text', 'Untuk sekarang tidak ada diskon kak, tapi harga sudah paling murah', NULL, TRUE, NOW() - INTERVAL '5 days 23 hours'),
(4, 4, 4, 'item_preview', 'Kalau ini?', 8, TRUE, NOW() - INTERVAL '5 days 22 hours'),
(4, 4, 4, 'text', 'Yang itu lagi promo 10% kak!', NULL, FALSE, NOW() - INTERVAL '1 day'),

-- Chat room: Store 5, Buyer 5
(5, 5, 5, 'text', 'Ready stock kak?', NULL, TRUE, NOW() - INTERVAL '1 day'),
(5, 5, 5, 'text', 'Ready kak, mau berapa?', NULL, TRUE, NOW() - INTERVAL '23 hours'),
(5, 5, 5, 'text', 'Ambil 2 bisa kurang?', NULL, TRUE, NOW() - INTERVAL '22 hours'),
(5, 5, 5, 'text', 'Bisa kak, saya kasih diskon 5%', NULL, TRUE, NOW() - INTERVAL '21 hours'),
(5, 5, 5, 'text', 'Deal! Langsung checkout ya', NULL, TRUE, NOW() - INTERVAL '20 hours'),
(5, 5, 5, 'text', 'Siap kak, terima kasih!', NULL, FALSE, NOW() - INTERVAL '30 minutes')

ON CONFLICT DO NOTHING;

INSERT INTO push_preferences (user_id, chat_enabled, auction_enabled, order_enabled)
SELECT user_id, TRUE, TRUE, TRUE
FROM user_
WHERE role IN ('BUYER', 'SELLER')
ON CONFLICT (user_id) DO NOTHING;

-- Initialize global feature flags (all enabled by default)
INSERT INTO user_feature_access (user_id, feature_name, is_enabled, reason) VALUES
(NULL, 'checkout_enabled', TRUE, 'System default'),
(NULL, 'chat_enabled', TRUE, 'System default'),
(NULL, 'auction_enabled', TRUE, 'System default')
ON CONFLICT DO NOTHING;

-- Initialize user feature flags for all existing users
INSERT INTO user_feature_access (user_id, feature_name, is_enabled)
SELECT u.user_id, f.feature_name, TRUE
FROM user_ u
CROSS JOIN (
    VALUES ('checkout_enabled'), ('chat_enabled'), ('auction_enabled')
) AS f(feature_name)
WHERE u.role IN ('BUYER', 'SELLER')
ON CONFLICT (user_id, feature_name) DO NOTHING;

-- Auction
CREATE TABLE IF NOT EXISTS auctions (
    auction_id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES product(product_id) ON DELETE CASCADE,
    starting_price INTEGER NOT NULL CHECK (starting_price > 0),
    current_price INTEGER NOT NULL CHECK (current_price >= starting_price),
    min_increment INTEGER NOT NULL CHECK (min_increment > 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL CHECK (status IN ('scheduled', 'active', 'ended', 'cancelled')) DEFAULT 'scheduled',
    winner_id INTEGER REFERENCES user_(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index auction
CREATE INDEX IF NOT EXISTS idx_auctions_status ON auctions(status);
CREATE INDEX IF NOT EXISTS idx_auctions_product ON auctions(product_id);
CREATE INDEX IF NOT EXISTS idx_auctions_start_time ON auctions(start_time);
CREATE INDEX IF NOT EXISTS idx_auctions_end_time ON auctions(end_time);

CREATE UNIQUE INDEX IF NOT EXISTS idx_auctions_active_product
ON auctions(product_id)
WHERE status IN ('active', 'scheduled');


-- Auction bids
CREATE TABLE IF NOT EXISTS auction_bids (
    bid_id SERIAL PRIMARY KEY,
    auction_id INTEGER NOT NULL REFERENCES auctions(auction_id) ON DELETE CASCADE,
    bidder_id INTEGER NOT NULL REFERENCES user_(user_id) ON DELETE CASCADE,
    bid_amount INTEGER NOT NULL CHECK (bid_amount > 0),
    bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- prevent duplicate bids at same time
    UNIQUE(auction_id, bidder_id, bid_time)
);

-- Indexes for bid queries
CREATE INDEX IF NOT EXISTS idx_auction_bids_auction ON auction_bids(auction_id);
CREATE INDEX IF NOT EXISTS idx_auction_bids_bidder ON auction_bids(bidder_id);
CREATE INDEX IF NOT EXISTS idx_auction_bids_time ON auction_bids(bid_time DESC);

--CHAT ROOMS
CREATE TABLE IF NOT EXISTS chat_room (
    store_id INTEGER NOT NULL REFERENCES store(store_id) ON DELETE CASCADE,
    buyer_id INTEGER NOT NULL REFERENCES user_(user_id) ON DELETE CASCADE,
    last_message_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (store_id, buyer_id)
);

-- Index chat rooms
CREATE INDEX IF NOT EXISTS idx_chat_room_buyer ON chat_room(buyer_id, last_message_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_chat_room_store ON chat_room(store_id, last_message_at DESC NULLS LAST);

-- CHAT MESSAGES
CREATE TABLE IF NOT EXISTS chat_messages (
    message_id SERIAL PRIMARY KEY,
    store_id INTEGER NOT NULL,
    buyer_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL REFERENCES user_(user_id) ON DELETE CASCADE,
    message_type VARCHAR(20) NOT NULL CHECK (message_type IN ('text', 'image', 'item_preview')) DEFAULT 'text',
    content TEXT NOT NULL,
    product_id INTEGER REFERENCES product(product_id) ON DELETE SET NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Foreign key to chat room
    FOREIGN KEY (store_id, buyer_id) REFERENCES chat_room(store_id, buyer_id) ON DELETE CASCADE
);

-- Indexes for message queries
CREATE INDEX IF NOT EXISTS idx_chat_messages_room ON chat_messages(store_id, buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_unread ON chat_messages(store_id, buyer_id) WHERE is_read = FALSE;

-- PUSH SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS push_subscriptions (
    subscription_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES user_(user_id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    p256dh_key TEXT NOT NULL,
    auth_key TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- One endpoint per user (user can have multiple devices)
    UNIQUE(user_id, endpoint)
);

-- Index  user subscriptions
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(user_id);

-- PUSH PREFERENCES
-- Stores user preferences for push notifications per category
CREATE TABLE IF NOT EXISTS push_preferences (
    user_id INTEGER PRIMARY KEY REFERENCES user_(user_id) ON DELETE CASCADE,
    chat_enabled BOOLEAN DEFAULT TRUE,
    auction_enabled BOOLEAN DEFAULT TRUE,
    order_enabled BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- USER FEATURE ACCESS  (User-Specific & Global Feature Flags)
CREATE TABLE IF NOT EXISTS user_feature_access (
    access_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES user_(user_id) ON DELETE CASCADE,
    feature_name VARCHAR(50) NOT NULL CHECK (
        feature_name IN ('checkout_enabled', 'chat_enabled', 'auction_enabled')
    ),
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    reason TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Prevent duplicate flags per user
    UNIQUE(user_id, feature_name)
);

-- Prevent duplicate global flags
CREATE UNIQUE INDEX unique_global_flags
ON user_feature_access(feature_name)
WHERE user_id IS NULL;

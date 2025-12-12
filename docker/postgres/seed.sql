

-- Seeding --

INSERT INTO category (name) VALUES
('Elektronik'),
('Pakaian'),
('Mainan'),
('Buku'),
('Olahraga'),
('Otomotif'),
('Kesehatan'),
('Lain-lain');

-- Ini yang awal
INSERT INTO user_ (email, password, role, name, address, balance)
VALUES
('alice.seller@example.com', '$2y$10$75CfXrfh4PkLnECDP7UqNuB/wC3mSZbBiT7Akx5JZtC2iRKHQVTP6', 'SELLER', 'Alice Store', 'Jl. Melati No. 12, Jakarta', 0),
('bob.seller@example.com', '$2y$10$75CfXrfh4PkLnECDP7UqNuB/wC3mSZbBiT7Akx5JZtC2iRKHQVTP6', 'SELLER', 'Bob Shop', 'Jl. Mawar No. 45, Bandung', 0),
('charlie.seller@example.com', '$2y$10$75CfXrfh4PkLnECDP7UqNuB/wC3mSZbBiT7Akx5JZtC2iRKHQVTP6', 'SELLER', 'Charlie Mart', 'Jl. Merdeka No. 78, Surabaya', 0),
('diana.buyer@example.com', '$2y$10$75CfXrfh4PkLnECDP7UqNuB/wC3mSZbBiT7Akx5JZtC2iRKHQVTP6', 'BUYER', 'Diana Buyer', 'Jl. Cemara No. 33, Yogyakarta', 500000),
('eric.buyer@example.com', '$2y$10$75CfXrfh4PkLnECDP7UqNuB/wC3mSZbBiT7Akx5JZtC2iRKHQVTP6', 'BUYER', 'Eric Buyer', 'Jl. Kenanga No. 66, Medan', 350000);

INSERT INTO store (user_id, store_name, store_description, store_logo_path, balance)
VALUES
(1, 'Alice Electronics', 'Toko elektronik terpercaya — gadget, laptop, dan aksesoris', '/images/store/alice_logo.png', 0),
(2, 'Bob Fashion', 'Koleksi pakaian trendi untuk pria dan wanita', '/images/store/bob_logo.png', 0),
(3, 'Charlie Toys', 'Mainan anak-anak edukatif dan seru', '/images/store/charlie_logo.png', 0);

INSERT INTO product (store_id, product_name, description, price, stock, main_image_path)
VALUES
(1, 'Smartphone Galaxy X', 'HP Android dengan layar AMOLED dan kamera 108MP', 4500000, 25, '/images/products/galaxyx.png'),
(1, 'Laptop Ultrabook Air', 'Laptop ringan dengan prosesor Intel i7 dan SSD 512GB', 9500000, 10, '/images/products/ultrabookair.png'),
(1, 'Wireless Earbuds', 'Earbuds Bluetooth dengan noise cancellation', 750000, 40, '/images/products/earbuds.png'),

(2, 'Kaos Polos Unisex', 'Kaos katun lembut berbagai warna', 75000, 100, '/images/products/kaospolos.png'),
(2, 'Jaket Denim', 'Jaket jeans gaya klasik', 250000, 30, '/images/products/jaketdenim.png'),

(3, 'Puzzle Kayu 3D', 'Puzzle edukatif untuk melatih logika anak', 95000, 50, '/images/products/puzzlekayu.png'),
(3, 'Mobil Remote Control', 'Mobil RC dengan baterai isi ulang', 180000, 25, '/images/products/mobilrc.png');

INSERT INTO category_item (category_id, product_id) VALUES
-- Elektronik
(1, 1),
(1, 2),
(1, 3),
-- Pakaian
(2, 4),
(2, 5),
-- Mainan
(3, 6),
(3, 7);

INSERT INTO cart_item (buyer_id, product_id, quantity)
VALUES
(4, 1, 1),
(4, 4, 2),
(5, 7, 1);

INSERT INTO order_ (buyer_id, store_id, total_price, shipping_address, status)
VALUES
(4, 1, 4500000, 'Jl. Cemara No. 33, Yogyakarta', 'on_delivery'),
(5, 3, 180000, 'Jl. Kenanga No. 66, Medan', 'received');

INSERT INTO order_items (order_id, product_id, quantity, price_at_order, subtotal)
VALUES
(1, 1, 1, 4500000, 4500000),
(2, 7, 1, 180000, 180000);

-- Ini yang buat demo
-- Sellers (10 accounts)
INSERT INTO user_ (email, password, role, name, address, balance)
VALUES
('seller1@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 1',  'Jl. Mawar No. 1', 0),
('seller2@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 2',  'Jl. Mawar No. 2', 0),
('seller3@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 3',  'Jl. Mawar No. 3', 0),
('seller4@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 4',  'Jl. Mawar No. 4', 0),
('seller5@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 5',  'Jl. Mawar No. 5', 0),
('seller6@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 6',  'Jl. Mawar No. 6', 0),
('seller7@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 7',  'Jl. Mawar No. 7', 0),
('seller8@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 8',  'Jl. Mawar No. 8', 0),
('seller9@example.com',  '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 9',  'Jl. Mawar No. 9', 0),
('seller10@example.com', '$2b$10$/l8t44Tb8x36hUH7CbUevOzhV49WrikQJr5q.0JeyDXTcceg9fhmC', 'SELLER', 'Seller 10', 'Jl. Mawar No. 10', 0)
ON CONFLICT (email) DO NOTHING;

INSERT INTO store (user_id, store_name, store_description, store_logo_path, balance)
SELECT
    u.user_id,
    'Toko ' || u.name,
    'Deskripsi toko milik ' || u.name || ', menjual berbagai produk menarik.',
    '/uploads/store-logo/default.png',
    0
FROM user_ u
WHERE u.role = 'SELLER'
  AND NOT EXISTS (SELECT 1 FROM store s WHERE s.user_id = u.user_id);

-- 10k dummy products
WITH store_list AS (
  SELECT store_id FROM store ORDER BY store_id
)
INSERT INTO product (store_id, product_name, description, price, stock, main_image_path, created_at, updated_at)
SELECT
  (SELECT store_id FROM store_list OFFSET (i % (SELECT COUNT(*) FROM store_list)) LIMIT 1),
  'Produk Dummy ' || i,
  'Deskripsi produk dummy ke-' || i || ' dengan fitur menarik.',
  ((random() * 9000000)::INT + 10000),
  ((random() * 50)::INT + 1),
  '/uploads/products/default.png',
  NOW(),
  NOW()
FROM generate_series(1, 10000) AS s(i);

-- random category assignment (1–8)
INSERT INTO category_item (category_id, product_id)
SELECT
  (FLOOR(random() * 8) + 1)::INT AS category_id,
  p.product_id
FROM product p
WHERE NOT EXISTS (
  SELECT 1 FROM category_item ci
  WHERE ci.product_id = p.product_id
)
;

-- tambah second random category buat kira2 10% of products
WITH random_second AS (
  SELECT
    p.product_id,
    (FLOOR(random() * 8) + 1)::INT AS cat_id
  FROM product p
  WHERE random() < 0.1
)
INSERT INTO category_item (category_id, product_id)
SELECT
  r.cat_id,
  r.product_id
FROM random_second r
WHERE NOT EXISTS (
  SELECT 1 FROM category_item ci
  WHERE ci.product_id = r.product_id
    AND ci.category_id = r.cat_id
);

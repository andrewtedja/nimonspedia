
INSERT INTO category (name) VALUES
('Elektronik'),
('Pakaian'),
('Mainan'),
('Buku'),
('Olahraga'),
('Otomotif'),
('Kesehatan'),
('Lain-lain');

-- Sellers (10 accounts)
INSERT INTO user_ (email, password, role, name, address, balance)
VALUES
('seller1@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 1',  'Jl. Mawar No. 1', 0),
('seller2@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 2',  'Jl. Mawar No. 2', 0),
('seller3@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 3',  'Jl. Mawar No. 3', 0),
('seller4@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 4',  'Jl. Mawar No. 4', 0),
('seller5@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 5',  'Jl. Mawar No. 5', 0),
('seller6@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 6',  'Jl. Mawar No. 6', 0),
('seller7@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 7',  'Jl. Mawar No. 7', 0),
('seller8@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 8',  'Jl. Mawar No. 8', 0),
('seller9@example.com',  '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 9',  'Jl. Mawar No. 9', 0),
('seller10@example.com', '$2y$10$91VpsA4eLKpbzmQ8jc3SI.V2k39TM7euvPDDtx8W8mgRysTfN5gDC', 'SELLER', 'Seller 10', 'Jl. Mawar No. 10', 0)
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
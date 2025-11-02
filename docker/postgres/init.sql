CREATE TYPE user_role AS ENUM ('BUYER', 'SELLER');

CREATE TABLE user_ (
  user_id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role user_role NOT NULL,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  balance INT DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE store (
  store_id SERIAL PRIMARY KEY,
  user_id INT UNIQUE NOT NULL REFERENCES user_(user_id) ON DELETE CASCADE,
  store_name VARCHAR(255) UNIQUE NOT NULL,
  store_description TEXT,
  store_logo_path VARCHAR(255),
  balance INT DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE product (
  product_id SERIAL PRIMARY KEY,
  store_id INT NOT NULL REFERENCES store(store_id) ON DELETE CASCADE,
  product_name VARCHAR(255) NOT NULL,
  description TEXT,
  price INT NOT NULL CHECK (price >= 0),
  stock INT NOT NULL CHECK (stock >= 0),
  main_image_path VARCHAR(255),
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL
);

CREATE TABLE category (
  category_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);


CREATE TABLE category_item (
  category_id INT NOT NULL REFERENCES category(category_id) ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES product(product_id) ON DELETE CASCADE,
  PRIMARY KEY (category_id, product_id)
);

CREATE TABLE cart_item (
  cart_item_id SERIAL PRIMARY KEY,
  buyer_id INT NOT NULL REFERENCES user_(user_id) ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES product(product_id) ON DELETE CASCADE,
  quantity INT NOT NULL CHECK (quantity >= 1),
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),

  UNIQUE (buyer_id, product_id)
);

CREATE TYPE order_status AS ENUM ('waiting_approval', 'approved', 'rejected', 'on_delivery', 'received');

CREATE TABLE order_ (
  order_id SERIAL PRIMARY KEY,
  buyer_id INT NOT NULL REFERENCES user_(user_id) ON DELETE RESTRICT,
  store_id INT NOT NULL REFERENCES store(store_id) ON DELETE RESTRICT,
  total_price INT NOT NULL CHECK (total_price >= 0),
  shipping_address TEXT NOT NULL,
  status order_status DEFAULT 'waiting_approval' NOT NULL,
  reject_reason TEXT DEFAULT NULL,
  confirmed_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL,
  delivery_time TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL,
  received_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE order_items (
  order_item_id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES order_(order_id) ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES product(product_id) ON DELETE RESTRICT,
  quantity INT NOT NULL CHECK (quantity >= 1),
  price_at_order INT NOT NULL CHECK (price_at_order >= 0),
  subtotal INT NOT NULL CHECK (subtotal >= 0),
  UNIQUE (order_id, product_id)
);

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
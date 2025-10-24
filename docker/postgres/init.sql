CREATE TYPE user_role AS ENUM ('BUYER', 'SELLER');

CREATE TABLE "users" (
  "user_id" SERIAL PRIMARY KEY,
  "email" VARCHAR(255) UNIQUE NOT NULL,
  "password" VARCHAR(255) NOT NULL,
  "role" user_role NOT NULL,
  "name" VARCHAR(255) NOT NULL,
  "address" TEXT,
  "balance" INT DEFAULT 0 NOT NULL,
  "created_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  "updated_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE "store" (
  "store_id" SERIAL PRIMARY KEY,
  "user_id" INT UNIQUE NOT NULL REFERENCES "users"("user_id") ON DELETE CASCADE,
  "store_name" VARCHAR(255) UNIQUE NOT NULL,
  "store_description" TEXT,
  "store_logo_path" VARCHAR(255),
  "balance" INT DEFAULT 0 NOT NULL,
  "created_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  "updated_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE "product" (
  "product_id" SERIAL PRIMARY KEY,
  "store_id" INT NOT NULL REFERENCES "store"("store_id") ON DELETE CASCADE,
  "product_name" VARCHAR(255) NOT NULL,
  "description" TEXT,
  "price" INT NOT NULL CHECK ("price" >= 0),
  "stock" INT NOT NULL CHECK ("stock" >= 0),
  "main_image_path" VARCHAR(255),
  "created_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  "updated_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  "deleted_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL
);

CREATE TABLE "category" (
  "category_id" SERIAL PRIMARY KEY,
  "name" VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO "category" ("name") VALUES
('Elektronik'),
('Pakaian'),
('Mainan'),
('Buku'),
('Olahraga'),
('Otomotif'),
('Kesehatan'),
('Lain-lain');

CREATE TABLE "category_item" (
  "category_id" INT NOT NULL REFERENCES "category"("category_id") ON DELETE CASCADE,
  "product_id" INT NOT NULL REFERENCES "product"("product_id") ON DELETE CASCADE,
  PRIMARY KEY ("category_id", "product_id")
);

CREATE TABLE "cart_item" (
  "cart_item_id" SERIAL PRIMARY KEY,
  "buyer_id" INT NOT NULL REFERENCES "users"("user_id") ON DELETE CASCADE,
  "product_id" INT NOT NULL REFERENCES "product"("product_id") ON DELETE CASCADE,
  "quantity" INT NOT NULL CHECK ("quantity" >= 1),
  "created_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  "updated_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),

  UNIQUE ("buyer_id", "product_id")
);

CREATE TYPE order_status AS ENUM ('waiting_approval', 'approved', 'rejected', 'on_delivery', 'received');

CREATE TABLE "order" (
  "order_id" SERIAL PRIMARY KEY,
  "buyer_id" INT NOT NULL REFERENCES "users"("user_id") ON DELETE RESTRICT,
  "store_id" INT NOT NULL REFERENCES "store"("store_id") ON DELETE RESTRICT,
  "total_price" INT NOT NULL CHECK ("total_price" >= 0),
  "shipping_address" TEXT NOT NULL,
  "status" order_status DEFAULT 'waiting_approval' NOT NULL,
  "reject_reason" TEXT DEFAULT NULL,
  "confirmed_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL,
  "delivery_time" TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL,
  "received_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NULL,
  "created_at" TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE "order_items" (
  "order_item_id" SERIAL PRIMARY KEY,
  "order_id" INT NOT NULL REFERENCES "order"("order_id") ON DELETE CASCADE,
  "product_id" INT NOT NULL REFERENCES "product"("product_id") ON DELETE RESTRICT,
  "quantity" INT NOT NULL CHECK ("quantity" >= 1),
  "price_at_order" INT NOT NULL CHECK ("price_at_order" >= 0),
  "subtotal" INT NOT NULL CHECK ("subtotal" >= 0),
  UNIQUE ("order_id", "product_id")
);
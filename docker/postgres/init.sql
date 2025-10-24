CREATE TABLE "users" (
  "user_id" SERIAL PRIMARY KEY,
  "email" VARCHAR(255) UNIQUE NOT NULL,
  "password" VARCHAR(255) NOT NULL,
  "role" VARCHAR(10) NOT NULL CHECK ("role" IN ('BUYER', 'SELLER')),
  "name" VARCHAR(255) NOT NULL,
  "address" TEXT,
  "balance" INT DEFAULT 0,
  "created_at" TIMESTAMP DEFAULT NOW(),
  "updated_at" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE "store" (
  "store_id" SERIAL PRIMARY KEY,
  "user_id" INT UNIQUE NOT NULL REFERENCES "users"("user_id"),
  "store_name" VARCHAR(255) UNIQUE NOT NULL,
  "store_description" TEXT,
  "store_logo_path" VARCHAR(255),
  "balance" INT DEFAULT 0,
  "created_at" TIMESTAMP DEFAULT NOW(),
  "updated_at" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE "category" (
  "category_id" SERIAL PRIMARY KEY,
  "name" VARCHAR(100) NOT NULL
);

INSERT INTO "category" ("name") VALUES
('Elektronik'),
('Pakaian'),
('Mainan'),
('Buku'),
('Olahraga');

CREATE TABLE "product" (
  "product_id" SERIAL PRIMARY KEY,
  "store_id" INT NOT NULL REFERENCES "store"("store_id"),
  "product_name" VARCHAR(255) NOT NULL,
  "description" TEXT,
  "price" INT NOT NULL CHECK ("price" >= 0),
  "stock" INT NOT NULL CHECK ("stock" >= 0),
  "main_image_path" VARCHAR(255),
  "created_at" TIMESTAMP DEFAULT NOW(),
  "updated_at" TIMESTAMP DEFAULT NOW(),
  "deleted_at" TIMESTAMP NULL
);

-- need more
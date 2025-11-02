<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\Category;
use App\Models\Product;
use PDO;

class ProductRepository
{
    private PDO $db;
    private string $tableName = 'product';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    // CREATE PRODUCT
    public function save(Product $product, array $categoryIds = []): int
    {
        $this->db->beginTransaction(); // rollback all transactions if one fails

        try {
            $sql = "INSERT INTO {$this->tableName}
                    (store_id, product_name, description, price, stock, main_image_path, created_at, updated_at)
                    VALUES (:store_id, :product_name, :description, :price, :stock, :main_image_path, NOW(), NOW())
                    RETURNING product_id";

            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                ':store_id' => $product->store_id,
                ':product_name' => $product->product_name,
                ':description' => $product->description,
                ':price' => $product->price,
                ':stock' => $product->stock,
                ':main_image_path' => $product->main_image_path,
            ]);

            $productId = $stmt->fetchColumn();

            // Insert relasi ke category_item (kalau ada kategori dipilih)
            if (!empty($categoryIds)) {
                $stmtCat = $this->db->prepare("
                    INSERT INTO category_item (category_id, product_id)
                    VALUES (:category_id, :product_id)
                ");
                foreach ($categoryIds as $catId) {
                    $stmtCat->execute([
                        ':category_id' => $catId,
                        ':product_id' => $productId,
                    ]);
                }
            }

            $this->db->commit();
            return $productId;

        } catch (\Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }


    /**
     * Cari product dengan ID
     * @return Product|null User Entity jika ditemukan.
     */
    public function findById(int $id): ?Product
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE product_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new Product($data) : null;
    }


    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->tableName}");
        $res = $stmt->fetchAll();

        $products = [];

        foreach($res as $product) {
            $products[] = new Product($product);
        }

        return $products;
    }

    public function countTotalProducts(array $search = [], array $category = [], ?int $minPrice = null, ?int $maxPrice = null, ?int $storeId = null): int
    {
        $conditions = ["product.product_id IN (SELECT product_id FROM category_product)"];
        $params = [];

        // $conditions[] = "deleted_at IS NULL";

        $categoryConditions = [];
        if ($category) {
            foreach ($category as $key => $value) {
                $categoryConditions[] = "name = :nijika{$key}";
                $params[":nijika{$key}"] = $value;
            }
        }

        if ($search) {
            $search_where = [];
            foreach ($search as $key => $value) {
                $search_where[] = "product_name ILIKE :search{$key}";
                $params[":search{$key}"] = '%' . $value . '%';
            }

            $conditions[] = '(' . implode(' OR ', $search_where) . ')';
        }


        if ($minPrice) {
            $conditions[] = "price >= :min_price";
            $params[':min_price'] = $minPrice;

        }
        if ($maxPrice) {
            $conditions[] = "price <= :max_price";
            $params[':max_price'] = $maxPrice;
        }

        if ($storeId) {
            $conditions[] = "store_id = :store_id";
            $params[':store_id'] = $storeId;
        }

        $whereClause = 'WHERE ' . implode(' AND ', $conditions);
        $categoryWhereClause = count($categoryConditions) > 0 ? 'WHERE ' . implode(' OR ', $categoryConditions) : '';
        $whereClause = count($conditions) > 0 ? 'WHERE ' . implode(' AND ', $conditions) : '';

        $sql = "WITH category_product AS (
                    SELECT product_id
                    FROM category
                        NATURAL JOIN category_item
                    {$categoryWhereClause}
                )
                SELECT COUNT(product.product_id)
                FROM product
                {$whereClause}";


        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        return (int)$stmt->fetchColumn();
    }

    public function findPaginatedProducts(int $limit, int $offset, array $search = [], ?array $category = [], ?int $minPrice = null, ?int $maxPrice = null, ?int $storeId = null): array
    {
        $conditions = ["product.product_id IN (SELECT product_id FROM category_product)"];
        $params = [];

        // $conditions[] = "deleted_at IS NULL";

        $categoryConditions = [];
        if ($category) {
            foreach ($category as $key => $value) {
                $categoryConditions[] = "name = :nijika{$key}";
                $params[":nijika{$key}"] = $value;
            }
        }

        if ($search) {
            $search_where = [];
            foreach ($search as $key => $value) {
                $search_where[] = "product_name ILIKE :search{$key}";
                $params[":search{$key}"] = '%' . $value . '%';
            }

            $conditions[] = '(' . implode(' OR ', $search_where) . ')';
        }


        if ($minPrice) {
            $conditions[] = "price >= :min_price";
            $params[':min_price'] = $minPrice;

        }
        if ($maxPrice) {
            $conditions[] = "price <= :max_price";
            $params[':max_price'] = $maxPrice;
        }

        if ($storeId) {
            $conditions[] = "store_id = :store_id";
            $params[':store_id'] = $storeId;
        }

        $whereClause = 'WHERE ' . implode(' AND ', $conditions);
        $categoryWhereClause = count($categoryConditions) > 0 ? 'WHERE ' . implode(' OR ', $categoryConditions) : '';


        $sql = "WITH category_product AS (
                    SELECT product_id
                    FROM category
                        NATURAL JOIN category_item
                    {$categoryWhereClause}
                )
                SELECT * FROM product
                {$whereClause}
                LIMIT :limit
                OFFSET :offset
                ";

        $params[':limit'] = $limit;
        $params[':offset'] = $offset;

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        // echo $sql;

        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $products = [];
        foreach($res as $product) {
            $products[] = new Product($product);
        }
        return $products;
    }

    /**
     * Update product data in db
     */
    public function update(Product $product, array $categoryIds = []): bool
    {
        $this->db->beginTransaction();

        try {
            $sql = "UPDATE {$this->tableName} SET
                    product_name = :product_name,
                    description = :description,
                    price = :price,
                    stock = :stock,
                    main_image_path = :main_image_path,
                    updated_at = NOW()
                    WHERE product_id = :product_id";

            $stmt = $this->db->prepare($sql);
            $success = $stmt->execute([
                ':product_id' => $product->product_id,
                ':product_name' => $product->product_name,
                ':description' => $product->description,
                ':price' => $product->price,
                ':stock' => $product->stock,
                ':main_image_path' => $product->main_image_path
            ]);

            if (!$success) {
                throw new \Exception("Failed to update product");
            }

            // Update categories if provided
            if (!empty($categoryIds)) {
                // Remove existing categories
                $stmt = $this->db->prepare("DELETE FROM category_item WHERE product_id = :product_id");
                $stmt->execute([':product_id' => $product->product_id]);

                // Add new categories
                $stmt = $this->db->prepare("
                    INSERT INTO category_item (category_id, product_id)
                    VALUES (:category_id, :product_id)
                ");

                foreach ($categoryIds as $categoryId) {
                    $stmt->execute([
                        ':category_id' => $categoryId,
                        ':product_id' => $product->product_id
                    ]);
                }
            }

            $this->db->commit();
            return true;
        } catch (\Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function updateNoTransaction(Product $product, array $categoryIds = []): bool
    {
        try {
            $sql = "UPDATE {$this->tableName} SET
                    product_name = :product_name,
                    description = :description,
                    price = :price,
                    stock = :stock,
                    main_image_path = :main_image_path,
                    updated_at = NOW()
                    WHERE product_id = :product_id";

            $stmt = $this->db->prepare($sql);
            $success = $stmt->execute([
                ':product_id' => $product->product_id,
                ':product_name' => $product->product_name,
                ':description' => $product->description,
                ':price' => $product->price,
                ':stock' => $product->stock,
                ':main_image_path' => $product->main_image_path
            ]);

            if (!$success) {
                throw new \Exception("Failed to update product");
            }

            // Update categories if provided
            if (!empty($categoryIds)) {
                // Remove existing categories
                $stmt = $this->db->prepare("DELETE FROM category_item WHERE product_id = :product_id");
                $stmt->execute([':product_id' => $product->product_id]);

                // Add new categories
                $stmt = $this->db->prepare("
                    INSERT INTO category_item (category_id, product_id)
                    VALUES (:category_id, :product_id)
                ");

                foreach ($categoryIds as $categoryId) {
                    $stmt->execute([
                        ':category_id' => $categoryId,
                        ':product_id' => $product->product_id
                    ]);
                }
            }

            return true;
        } catch (\Exception $e) {
            throw $e;
        }
    }

    public function updateNoTransaction(Product $product, array $categoryIds = []): bool
    {
        try {
            $sql = "UPDATE {$this->tableName} SET
                    product_name = :product_name,
                    description = :description,
                    price = :price,
                    stock = :stock,
                    main_image_path = :main_image_path,
                    updated_at = NOW()
                    WHERE product_id = :product_id";

            $stmt = $this->db->prepare($sql);
            $success = $stmt->execute([
                ':product_id' => $product->product_id,
                ':product_name' => $product->product_name,
                ':description' => $product->description,
                ':price' => $product->price,
                ':stock' => $product->stock,
                ':main_image_path' => $product->main_image_path
            ]);

            if (!$success) {
                throw new \Exception("Failed to update product");
            }

            // Update categories if provided
            if (!empty($categoryIds)) {
                // Remove existing categories
                $stmt = $this->db->prepare("DELETE FROM category_item WHERE product_id = :product_id");
                $stmt->execute([':product_id' => $product->product_id]);

                // Add new categories
                $stmt = $this->db->prepare("
                    INSERT INTO category_item (category_id, product_id)
                    VALUES (:category_id, :product_id)
                ");

                foreach ($categoryIds as $categoryId) {
                    $stmt->execute([
                        ':category_id' => $categoryId,
                        ':product_id' => $product->product_id
                    ]);
                }
            }

            return true;
        } catch (\Exception $e) {
            throw $e;
        }
    }
    // ========================== FOR SELLER ==========================

    // GET PRODUCT BY STORE (category)
    public function findByStore(int $storeId, ?int $categoryId = null, ?string $search = null, ?string $sort = null): array
    {
        $sql = "SELECT
                p.*,
                STRING_AGG(DISTINCT c.name, ', ') AS category,
                o.status AS order_status
            FROM product p
            LEFT JOIN category_item ci ON p.product_id = ci.product_id
            LEFT JOIN category c ON ci.category_id = c.category_id
            LEFT JOIN order_items oi ON oi.product_id = p.product_id
            LEFT JOIN order_ o ON o.order_id = oi.order_id
            WHERE p.store_id = :store_id
            AND p.deleted_at IS NULL
        ";


        // params ambil storeid dari query, dimasukkin dalam bentuk array
        $params = ['store_id' => $storeId];

        if (!is_null($categoryId)) {
            $sql .= " AND c.category_id = :categoryId";
            $params['categoryId'] = $categoryId;
        }

        // Substring match + Case insensitive
        if (!empty($search)) {
            $sql .= " AND p.product_name ILIKE :search";
            $params['search'] = '%' . $search . '%';
        }

        $sql .= " GROUP BY p.product_id, o.status";


        // Buat sorting
        $orderBy = match($sort) {
            'name_asc' => ' ORDER BY p.product_name ASC',
            'name_desc' => ' ORDER BY p.product_name DESC',
            'price_asc' => ' ORDER BY p.price ASC',
            'price_desc' => ' ORDER BY p.price DESC',
            'stock_asc' => ' ORDER BY p.stock ASC',
            'stock_desc' => ' ORDER BY p.stock DESC',
            default => ' ORDER BY p.updated_at DESC'
        };
        $sql .= $orderBy;

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(fn($r) => new Product($r), $rows);
    }



    // GET UNIQUE PRODUCT COUNT BY STORE
    public function countUniqueProductsByStore(int $storeId): int
    {
        $stmt = $this->db->prepare(
            "SELECT COUNT(DISTINCT product_id)
             FROM product
             WHERE store_id = :store_id AND deleted_at IS NULL"
        );
        $stmt->execute(['store_id' => $storeId]);
        return (int) $stmt->fetchColumn();
    }

    // GET PRODUCT COUNT LOW STOCK BY STORE
    public function countLowStock(int $storeId, int $threshold = 10): int
    {
        $stmt = $this->db->prepare(
            "SELECT COUNT(*)
             FROM product
             WHERE store_id = :store_id
               AND stock < :threshold
               AND deleted_at IS NULL"
        );
        $stmt->execute([
            'store_id' => $storeId,
            'threshold' => $threshold
        ]);
        return (int) $stmt->fetchColumn();
    }

    // (SOFT) DELETE PRODUCT
    public function softDelete(Product $product): bool
    {
        $stmt = $this->db->prepare("
            UPDATE product
            SET deleted_at = NOW()
            WHERE product_id = :id
        ");
        return $stmt->execute(['id' => $product->product_id]);
    }

    // Find product category
    public function findProductCategory(int $productId): ?Category
    {
        $sql = "SELECT c.* FROM category c
                JOIN category_item ci ON c.category_id = ci.category_id
                WHERE ci.product_id = :product_id
                LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['product_id' => $productId]);
        $data = $stmt->fetch(PDO::FETCH_ASSOC);

        return $data ? new Category($data) : null;
    }

    public function findAllProductCategories(int $productId): array
    {
        $sql = "SELECT c.* FROM category c
                JOIN category_item ci ON c.category_id = ci.category_id
                WHERE ci.product_id = :product_id";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['product_id' => $productId]);
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $categories = [];

        foreach($data as $category) {
            $categories[] = new Category($category);
        }

        return $categories;
    }
}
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

    public function save(Product $product): int
    {
        $sql = "INSERT INTO {$this->tableName}
                (product_name, description, price, stock, main_image_path, created_at, updated_at)
                VALUES (:product_name, :description, :price, :stock, :main_image_path, NOW(), NOW())
                RETURNING product_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':product_name' => $product->product_name,
            ':description' => $product->description,
            ':price' => $product->price,
            ':stock' => $product->stock,
            ':main_image_path' => $product->main_image_path,
        ]);

        return $stmt->fetchColumn();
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

    public function countTotalProducts(array $search = [], array $category = [], ?int $minPrice = null, ?int $maxPrice = null): int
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

    public function findPaginatedProducts(int $limit, int $offset, array $search = [], ?array $category = [], ?int $minPrice = null, ?int $maxPrice = null): array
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
     * Update user data in db
     */
    public function update(Product $product): bool
    {
        $sql = "UPDATE {$this->tableName} SET
                product_name = :product_name,
                description = :description,
                price = :price,
                stock = :stock,
                main_image_path = :main_image_path
                WHERE product_id = :product_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':product_name' => $product->product_name,
            ':description' => $product->description,
            ':price' => $product->price,
            ':stock' => $product->stock,
            ':main_image_path' => $product->main_image_path,
        ]);
    }
}
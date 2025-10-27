<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\Product;
use App\Models\User;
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
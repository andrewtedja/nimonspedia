<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\Product;
use PDO;

class SellerProductRepository extends ProductRepository
{
    public function __construct(Database $database)
    {
        parent::__construct($database);
    }

    // GET PRODUCT BY STORE
    public function findByStore(int $storeId): array
    {
        $sql = "SELECT * FROM product 
                WHERE store_id = :store_id AND deleted_at IS NULL
                ORDER BY updated_at DESC";
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['store_id' => $storeId]);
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
}


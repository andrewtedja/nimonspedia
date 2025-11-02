<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\CartItem;
use PDO;

class CartItemRepository
{
    private PDO $db;
    private string $tableName = 'cart_item';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    public function save(CartItem $cartItem): int
    {
        $sql = "INSERT INTO {$this->tableName}
                (buyer_id, product_id, quantity, created_at, updated_at)
                VALUES (:buyer_id, :product_id, :quantity, NOW(), NOW())
                RETURNING cart_item_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':buyer_id' => $cartItem->buyer_id,
            ':product_id' => $cartItem->product_id,
            ':quantity' => $cartItem->quantity
        ]);

        return $stmt->fetchColumn();
    }

    /**
     * Cari product dengan ID
     * @return Product|null User Entity jika ditemukan.
     */
    public function findById(int $id): ?CartItem
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE cart_item_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new CartItem($data) : null;
    }

    public function findByProductAndBuyerID(int $productId, int $buyerId): ?CartItem
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE product_id = :productId AND buyer_id = :buyerId";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':productId' => $productId,
            ':buyerId' => $buyerId
        ]);
        $data = $stmt->fetch();

        return $data ? new CartItem($data) : null;
    }


    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->tableName}");
        $res = $stmt->fetchAll();

        $cartItems = [];

        foreach($res as $cartItem) {
            $cartItems[] = new CartItem($cartItem);
        }

        return $cartItems;
    }

    public function findUserCartItems(int $buyerId): array
    {
        $sql = "SELECT *
                FROM {$this->tableName}
                WHERE buyer_id = :buyer_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':buyer_id' => $buyerId
        ]);

        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $cartItems = [];

        foreach($res as $cartItem) {
            $cartItems[] = new CartItem($cartItem);
        }

        return $cartItems;
    }

    public function findUserCartItemsCount(int $buyerId): int
    {
        $sql = "SELECT COUNT(*)
                FROM {$this->tableName}
                WHERE buyer_id = :buyer_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':buyer_id' => $buyerId
        ]);

        return (int) $stmt->fetchColumn();
    }

    public function deleteById(int $cart_item_id): bool
    {
        $sql = "DELETE FROM {$this->tableName}
                WHERE cart_item_id = :cart_item_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':cart_item_id' => $cart_item_id
        ]);
    }

    /**
     * Update cart item data in db
     */
    public function update(CartItem $cartItem): bool
    {
        $sql = "UPDATE {$this->tableName} SET
                buyer_id = :buyer_id,
                product_id = :product_id,
                quantity = :quantity
                WHERE cart_item_id = :cart_item_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':buyer_id' => $cartItem->buyer_id,
            ':product_id' => $cartItem->product_id,
            ':quantity' => $cartItem->quantity,
            ':cart_item_id' => $cartItem->cart_item_id
        ]);
    }

}
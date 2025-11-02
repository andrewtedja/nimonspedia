<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\OrderItems;
use PDO;

class OrderItemsRepository
{
    private PDO $db;
    private string $tableName = 'order_items';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    public function save(OrderItems $orderItems): int
    {
        $sql = "INSERT INTO {$this->tableName}
                (order_id, product_id, quantity, price_at_order, subtotal)
                VALUES (:order_id, :product_id, :quantity, :price_at_order, :subtotal)
                RETURNING order_item_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':order_id' => $orderItems->order_id,
            ':product_id' => $orderItems->product_id,
            ':quantity' => $orderItems->quantity,
            ':price_at_order' => $orderItems->price_at_order,
            ':subtotal' => $orderItems->subtotal
        ]);

        return $stmt->fetchColumn();
    }

    /**
     * Cari order item dengan ID
     * @return OrderItems|null OrderItems Entity jika ditemukan.
     */
    public function findById(int $id): ?OrderItems
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE order_item_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new OrderItems($data) : null;
    }


    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->tableName}");
        $res = $stmt->fetchAll();

        $orderItemss = [];

        foreach($res as $orderItems) {
            $orderItemss[] = new OrderItems($orderItems);
        }

        return $orderItemss;
    }

    public function findAllByOrderId(int $id): array
    {
        $sql = "SELECT *
                FROM {$this->tableName}
                WHERE order_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetchAll();

        $orders = [];
        foreach($data as $order) {
            $orders[] = new OrderItems($order);
        }

        return $orders;
    }

    /**
     * Update order item data in db
     */
    public function update(OrderItems $orderItems): bool
    {
        $sql = "UPDATE {$this->tableName} SET
                order_id = :order_id,
                product_id = :product_id,
                quantity = :quantity,
                price_at_order = :price_at_order,
                subtotal = :subtotal,
                WHERE cart_item_id = :cart_item_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':order_id' => $orderItems->order_id,
            ':product_id' => $orderItems->product_id,
            ':quantity' => $orderItems->quantity,
            ':price_at_order' => $orderItems->price_at_order,
            ':subtotal' => $orderItems->subtotal
        ]);
    }

}
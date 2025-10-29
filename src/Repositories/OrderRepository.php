<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderStatus;
use App\Models\Product;
use PDO;

class OrderRepository
{
    private PDO $db;
    private string $tableName = 'order_';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    public function save(Order $order): int
    {
        $sql = "INSERT INTO {$this->tableName}
                (buyer_id, store_id, total_price, shipping_address, order_status, reject_reason, confirmed_at, delivery_time, received_at, created_at)
                VALUES (:buyer_id, :store_id, :total_price, :shipping_address, :order_status, :reject_reason, :confirmed_at, :delivery_time, :received_at, NOW())
                RETURNING order_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':buyer_id' => $order->buyer_id,
            ':store_id' => $order->store_id,
            ':total_price' => $order->total_price,
            ':shipping_address' => $order->shipping_address,
            ':order_status' => OrderStatus::from($order->order_status),
            ':reject_reason' => $order->reject_reason,
            ':confirmed_at' => $order->confirmed_at,
            ':delivery_time' => $order->delivery_time,
            ':received_at' => $order->received_at
        ]);

        return $stmt->fetchColumn();
    }

    /**
     * Cari order dengan ID
     * @return Order|null Order Entity jika ditemukan.
     */
    public function findById(int $id): ?Order
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE order_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new Order($data) : null;
    }


    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->tableName}");
        $res = $stmt->fetchAll();

        $orders = [];

        foreach($res as $order) {
            $orders[] = new Order($order);
        }

        return $orders;
    }

    /**
     * Update order data in db
     */
    public function update(Order $order): bool
    {
        $sql = "UPDATE {$this->tableName} SET
                buyer_id = :buyer_id,
                store_id = :store_id,
                total_price = :total_price,
                shipping_address = :shipping_address,
                order_status = :order_status,
                reject_reason = :reject_reason,
                confirmed_at = :confirmed_at,
                delivery_time = :delivery_time,
                received_at = :received_at,
                WHERE cart_item_id = :cart_item_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':buyer_id' => $order->buyer_id,
            ':store_id' => $order->store_id,
            ':total_price' => $order->total_price,
            ':shipping_address' => $order->shipping_address,
            ':order_status' => OrderStatus::from($order->order_status),
            ':reject_reason' => $order->reject_reason,
            ':confirmed_at' => $order->confirmed_at,
            ':delivery_time' => $order->delivery_time,
            ':received_at' => $order->received_at
        ]);
    }

}
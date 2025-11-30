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
                (buyer_id, store_id, total_price, shipping_address, status, reject_reason, confirmed_at, delivery_time, received_at, created_at)
                VALUES (:buyer_id, :store_id, :total_price, :shipping_address, :status, :reject_reason, :confirmed_at, :delivery_time, :received_at, NOW())
                RETURNING order_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':buyer_id' => $order->buyer_id,
            ':store_id' => $order->store_id,
            ':total_price' => $order->total_price,
            ':shipping_address' => $order->shipping_address,
            ':status' => OrderStatus::from($order->order_status)->value,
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

    public function findAllByStoreId(int $id): array
    {
        $sql = "SELECT *
                FROM {$this->tableName}
                WHERE store_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetchAll();

        $orders = [];

        foreach($data as $order) {
            $orders[] = new Order($order);
        }

        return $orders;
    }

    public function findAllByBuyerId(int $id): array
    {
        $sql = "SELECT *
                FROM {$this->tableName}
                WHERE buyer_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetchAll();

        $orders = [];

        foreach($data as $order) {
            $orders[] = new Order($order);
        }

        return $orders;
    }

    public function countAllByBuyerId(int $id, string $status): int
    {
        $conditions = ["buyer_id = :id"];
        $params = [];
        $params[":id"] = $id;

        if ($status && $status !== 'all') {
            $conditions[] = "status = :status";
            $params[":status"] = $status;
        }

        $whereClause = count($conditions) > 0 ? 'WHERE ' . implode(' AND ', $conditions) : '';

        $sql = "SELECT COUNT(*)
                FROM {$this->tableName}
                {$whereClause}";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        return (int)$stmt->fetchColumn();
    }

    public function findAllByBuyerIdPaginated(int $id, int $limit, int $offset, string $status, string $sort): array
    {
        $conditions = ["buyer_id = :id"];
        $params = [];
        $params[":id"] = $id;

        if ($status && $status !== 'all') {
            $conditions[] = "status = :status";
            $params[":status"] = $status;
        }

        $order = '';
        if ($sort === "newest") {
            $order = "ORDER BY created_at DESC";
        } elseif ($sort === "oldest") {
            $order = "ORDER BY created_at ASC";
        }

        $whereClause = count($conditions) > 0 ? 'WHERE ' . implode(' AND ', $conditions) : '';

        $sql = "SELECT *
                FROM {$this->tableName}
                {$whereClause}
                {$order}
                LIMIT :limit
                OFFSET :offset
                ";

        $stmt = $this->db->prepare($sql);
        $params[":limit"] = $limit;
        $params[":offset"] = $offset;
        $stmt->execute($params);
        $data = $stmt->fetchAll();

        $orders = [];

        foreach($data as $order) {
            $orders[] = new Order($order);
        }

        return $orders;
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
                status = :status,
                reject_reason = :reject_reason,
                confirmed_at = :confirmed_at,
                delivery_time = :delivery_time,
                received_at = :received_at
                WHERE order_id = :order_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':order_id' => $order->order_id,
            ':buyer_id' => $order->buyer_id,
            ':store_id' => $order->store_id,
            ':total_price' => $order->total_price,
            ':shipping_address' => $order->shipping_address,
            ':status' => OrderStatus::from($order->order_status)->value,
            ':reject_reason' => $order->reject_reason,
            ':confirmed_at' => $order->confirmed_at ? $order->confirmed_at->format('Y-m-d H:i:s') : null,
            ':delivery_time' => $order->delivery_time ? $order->delivery_time->format('Y-m-d H:i:s') : null,
            ':received_at' => $order->received_at ? $order->received_at->format('Y-m-d H:i:s') : null
        ]);
    }

    // For seller
    // GET count of orders by store and status
    public function countByStoreAndStatus(int $storeId, string $status): int
    {
        $sql = "SELECT COUNT(*) FROM {$this->tableName}
                WHERE store_id = :store_id
                AND status = :status";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'store_id' => $storeId,
            'status' => $status
        ]);

        return (int) $stmt->fetchColumn();
    }

    // GET total revenue (total harga semua order on_delivery/received) by store
    public function getTotalRevenueByStore(int $storeId): float
    {
        $sql = "SELECT COALESCE(SUM(total_price), 0)
                FROM {$this->tableName}
                WHERE store_id = :store_id
                AND status IN ('on_delivery', 'received')";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['store_id' => $storeId]);

        return (float) $stmt->fetchColumn();
    }


    // GET recent orders dari store (order by last created order)
    public function getRecentOrdersByStore(int $storeId, int $limit = 5): array
    {
        $sql = "SELECT o.*, o.status AS order_status, u.name as buyer_name
                FROM {$this->tableName} o
                JOIN user_ u ON o.buyer_id = u.user_id
                WHERE o.store_id = :store_id
                ORDER BY o.created_at DESC
                LIMIT :limit";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'store_id' => $storeId,
            'limit' => $limit
        ]);

        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return array_map(fn($row) => new Order($row), $results);
    }

    // GET orders count by store with filters
    public function countByStoreWithFilters(int $storeId, ?string $status = null, ?string $search = null): int
    {
        $conditions = ["o.store_id = :store_id"];
        $params = [':store_id' => $storeId];

        if ($status && $status !== 'all') {
            $conditions[] = "o.status = :status";
            $params[':status'] = $status;
        }

        if ($search) {
            $conditions[] = "(CAST(o.order_id AS TEXT) LIKE :search OR u.name ILIKE :search)";
            $params[':search'] = '%' . $search . '%';
        }

        $whereClause = 'WHERE ' . implode(' AND ', $conditions);

        $sql = "SELECT COUNT(*)
                FROM {$this->tableName} o
                JOIN user_ u ON o.buyer_id = u.user_id
                {$whereClause}";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        return (int)$stmt->fetchColumn();
    }

    // GET orders by store with filters and pagination
    public function findByStoreWithFilters(
        int $storeId,
        int $limit,
        int $offset,
        ?string $status = null,
        ?string $search = null
    ): array {
        $conditions = ["o.store_id = :store_id"];
        $params = [':store_id' => $storeId];

        if ($status && $status !== 'all') {
            $conditions[] = "o.status = :status";
            $params[':status'] = $status;
        }

        if ($search) {
            $conditions[] = "(CAST(o.order_id AS TEXT) LIKE :search OR u.name ILIKE :search)";
            $params[':search'] = '%' . $search . '%';
        }

        $whereClause = 'WHERE ' . implode(' AND ', $conditions);

        $sql = "SELECT o.*, u.name as buyer_name
                FROM {$this->tableName} o
                JOIN user_ u ON o.buyer_id = u.user_id
                {$whereClause}
                ORDER BY
                    CASE
                        WHEN o.status = 'rejected' THEN 2
                        ELSE 1
                    END,
                    o.created_at DESC,
                    o.order_id DESC
                LIMIT :limit OFFSET :offset";

        $stmt = $this->db->prepare($sql);
        $params[':limit'] = $limit;
        $params[':offset'] = $offset;
        $stmt->execute($params);

        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $orders = [];

        foreach ($results as $row) {
            $orders[] = new Order($row);
        }

        return $orders;
    }

    // CHECKER for delete product cascade validation (cek pending)
    public function hasPendingOrderWithProduct(int $productId): bool
    {
        $sql = "
            SELECT COUNT(*)
            FROM order_items oi
            JOIN order_ o ON oi.order_id = o.order_id
            WHERE oi.product_id = :pid
            AND o.status = 'waiting_approval'
        ";
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['pid' => $productId]);
        return (int) $stmt->fetchColumn() > 0;
    }
}
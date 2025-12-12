<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\Auction;
use PDO;

class AuctionRepository
{
    private PDO $db;
    private string $tableName = 'auctions';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    /**
     * Cari user dengan ID
     * @return Auction|null User Entity jika ditemukan.
     */
    public function findById(int $id): ?Auction
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE auction_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new Auction($data) : null;
    }

    public function findByProductId(int $id): ?Auction
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE product_id = :id AND (status = 'scheduled' OR status = 'active')";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new Auction($data) : null;
    }

    public function findActiveOrScheduledByStoreId(int $storeId): array
    {
        // Join with product table to check store_id
        $sql = "SELECT a.* FROM {$this->tableName} a
                JOIN product p ON a.product_id = p.product_id
                WHERE p.store_id = :storeId
                AND (a.status = 'scheduled' OR a.status = 'active')";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':storeId' => $storeId]);
        $results = $stmt->fetchAll();

        $auctions = [];
        foreach($results as $row) {
            $auctions[] = new Auction($row);
        }
        return $auctions;
    }

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->tableName}");
        $res = $stmt->fetchAll();

        $categories = [];

        foreach($res as $auction) {
            $categories[] = new Auction($auction);
        }

        return $categories;
    }

    public function findCursorPaginatedAuctions(string $search, string $status, int $limit, ?int $afterCursor = null, ?int $beforeCursor = null): array
    {
        $conditions = [];
        $params = [];
        $orderByDirection = 'ASC';

        if ($afterCursor) {
            $conditions[] = "auction_id > :cursor_id";
            $params[':cursor_id'] = $afterCursor;
            $orderByDirection = 'ASC';
        } elseif ($beforeCursor) {
            $conditions[] = "auction_id < :cursor_id";
            $params[':cursor_id'] = $beforeCursor;
            $orderByDirection = 'DESC';
        }
        if ($search) {
            $search_where[] = "product_name ILIKE :searchproduct";
            $params[":searchproduct"] = '%' . $search . '%';

            $search_where[] = "store_name ILIKE :searchstore";
            $params[":searchstore"] = '%' . $search . '%';

            $conditions[] = '(' . implode(' OR ', $search_where) . ')';
        }

        if ($status) {
            $conditions[] = "status = :status";
            $params[':status'] = $status;
        }

        $whereClause = empty($conditions) ? '' : ('WHERE ' . implode(' AND ', $conditions));
        $joinClause = ($search !== '') ? '
                JOIN (SELECT product_id, store_id, product_name FROM product) AS p ON a.product_id = p.product_id
                JOIN (SELECT store_id, store_name FROM store) AS s ON s.store_id = p.store_id' : '';

        $sql = "SELECT a.* FROM {$this->tableName} AS a
                {$joinClause}
                {$whereClause}
                ORDER BY auction_id {$orderByDirection}
                LIMIT :limit";


        $params[':limit'] = $limit + 1;

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $rawResults = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $hasMore = count($rawResults) > $limit;

        $results = array_slice($rawResults, 0, $limit);

        $isForward = true;
        if ($beforeCursor) {
            $results = array_reverse($results);
            $isForward = false;
        }

        // tentukan cursor untuk permintaan selanjutnya
        $startCursor = $results[0]['auction_id'] ?? null;
        $endCursor = end($results)['auction_id'] ?? null;

        $res = [];

        foreach($results as $auction) {
            $res[] = new Auction($auction);
        }

        return [
            'results' => $res,
            'metadata' => [
                'has_next' => $hasMore,
                // asumsi: ada previous jika kita tidak berada di halaman pertama
                'start_cursor' => $startCursor,
                'end_cursor' => $endCursor,
                'is_forward' => $isForward,
            ]
        ];
    }

    public function save(Auction $auction): int
    {
        $this->db->beginTransaction(); // rollback all transactions if one fails

        try {
            $sql = "INSERT INTO {$this->tableName}
                    (product_id, starting_price, current_price, min_increment, quantity, start_time, end_time, status)
                    VALUES (:product_id, :starting_price, :current_price, :min_increment, :quantity, :start_time, :end_time, :status)
                    RETURNING auction_id";

            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                ':product_id' => $auction->product_id,
                ':starting_price' => $auction->starting_price,
                ':current_price' => $auction->current_price,
                ':min_increment' => $auction->min_increment,
                ':quantity' => $auction->quantity,
                ':start_time' => $auction->start_time->format('Y-m-d H:i:s.u'),
                ':end_time' => $auction->end_time ? $auction->end_time->format('Y-m-d H:i:s.u') : null,
                ':status' => $auction->status,
            ]);

            $auctionId = $stmt->fetchColumn();
            $this->db->commit();
            return $auctionId;

        } catch (\Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function update(Auction $auction): bool
    {

        try {
            $sql = "UPDATE {$this->tableName} SET
                    product_id = :product_id,
                    starting_price = :starting_price,
                    current_price = :current_price,
                    min_increment = :min_increment,
                    quantity = :quantity,
                    start_time = :start_time,
                    end_time = :end_time,
                    status = :status
                    WHERE auction_id = :auction_id";

            $stmt = $this->db->prepare($sql);
            $success = $stmt->execute([
                ':product_id' => $auction->product_id,
                ':starting_price' => $auction->starting_price,
                ':current_price' => $auction->current_price,
                ':min_increment' => $auction->min_increment,
                ':quantity' => $auction->quantity,
                ':start_time' => $auction->start_time->format('Y-m-d H:i:s.u'),
                ':end_time' => $auction->end_time ? $auction->end_time->format('Y-m-d H:i:s.u') : null,
                ':status' => $auction->status,
                ':auction_id' => $auction->auction_id,
            ]);

            if (!$success) {
                throw new \Exception("Failed to update auction");
            }

            return true;
        } catch (\Exception $e) {
            throw $e;
        }
    }

}

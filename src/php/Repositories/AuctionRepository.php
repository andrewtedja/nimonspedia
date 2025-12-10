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

        if ($status) {
            $conditions[] = "status = :status";
            $params[':status'] = $status;
        }

        $whereClause = empty($conditions) ? '' : ('WHERE ' . implode(' AND ', $conditions));

        $sql = "SELECT * FROM {$this->tableName}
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
}
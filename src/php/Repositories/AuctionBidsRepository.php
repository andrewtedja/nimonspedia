<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\AuctionBids;
use PDO;

class AuctionBidsRepository
{
    private PDO $db;
    private string $tableName = 'auction_bids';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    /**
     * Cari user dengan ID
     * @return AuctionBids|null User Entity jika ditemukan.
     */
    public function findById(int $id): ?AuctionBids
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE bid_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new AuctionBids($data) : null;
    }

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->tableName}");
        $res = $stmt->fetchAll();

        $categories = [];

        foreach($res as $auction) {
            $categories[] = new AuctionBids($auction);
        }

        return $categories;
    }

    public function findAllByAuctionId(int $id): array
    {
        $sql = "SELECT *
                FROM {$this->tableName}
                WHERE auction_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetchAll();

        $bids = [];
        foreach($data as $bidRow) {
            $bids[] = new AuctionBids($bidRow);
        }

        return $bids;
    }

    public function findLatestByAuctionId(int $id): ?AuctionBids
    {
        $sql = "SELECT *
                FROM {$this->tableName}
                WHERE auction_id = :id
                ORDER BY bid_time DESC
                LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();
        return $data ? new AuctionBids($data) : null;
    }

    public function countAllByAuctionId(int $id): int
    {
        $sql = "SELECT COUNT(*)
                FROM {$this->tableName}
                WHERE auction_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetchColumn();


        return (int)$data;
    }

}

<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\Store;
use PDO;

class StoreRepository
{
    private PDO $db;
    private string $table = 'store';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }


    // GET STORE BY USER ID
    public function findByUserId(int $userId): ?Store
    {
        $stmt = $this->db->prepare("SELECT * FROM {$this->table} WHERE user_id = :user_id LIMIT 1");
        $stmt->execute(['user_id' => $userId]);
        $data = $stmt->fetch(PDO::FETCH_ASSOC);

        return $data ? new Store($data) : null;
    }

    // CREATE STORE
    public function create(int $userId, string $storeName, ?string $desc = null): Store
    {
        $stmt = $this->db->prepare("
            INSERT INTO {$this->table} (user_id, store_name, store_description, balance)
            VALUES (:user_id, :store_name, :store_description, 0)
            RETURNING *;
        ");
        $stmt->execute([
            'user_id' => $userId,
            'store_name' => $storeName,
            'store_description' => $desc
        ]);

        $data = $stmt->fetch(PDO::FETCH_ASSOC);
        return new Store($data);
    }
}

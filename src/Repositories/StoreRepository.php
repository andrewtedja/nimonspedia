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

    // GET STORE BY STORE ID
    public function findById(int $storeId): ?Store
    {
        $stmt = $this->db->prepare("SELECT * FROM store WHERE store_id = :id");
        $stmt->execute(['id' => $storeId]);
        $row = $stmt->fetch();
        return $row ? new Store($row) : null;
    }


    // CREATE STORE
    public function create(int $userId, string $storeName, ?string $desc = null, ?string $logoPath = null): Store
    {
        $stmt = $this->db->prepare("
            INSERT INTO {$this->table} (user_id, store_name, store_description, store_logo_path, balance)
            VALUES (:user_id, :store_name, :store_description, :store_logo_path, 0)
            RETURNING *;
        ");
        $stmt->execute([
            'user_id' => $userId,
            'store_name' => $storeName,
            'store_description' => $desc,
            'store_logo_path' => $logoPath
        ]);

        $data = $stmt->fetch(PDO::FETCH_ASSOC);
        return new Store($data);
    }

    // public function update(int $storeId, array $data): void
    // {
    //     $stmt = $this->db->prepare("
    //         UPDATE {$this->table}
    //         SET store_name = :store_name,
    //             store_description = :store_description,
    //             store_logo_path = :store_logo_path,
    //             updated_at = NOW()
    //         WHERE store_id = :store_id
    //     ");
    //     $stmt->execute([
    //         ':store_name'       => $data['store_name'],
    //         ':store_description'=> $data['store_description'],
    //         ':store_logo_path'  => $data['store_logo_path'],
    //         ':store_id'         => $storeId
    //     ]);
    // }

    public function update(Store $store): bool
    {
        $sql = "UPDATE {$this->table} SET
                store_name = :store_name,
                store_description = :store_description,
                store_logo_path = :store_logo_path,
                balance = :balance
                WHERE store_id = :store_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':store_name' => $store->store_name,
            ':store_description' => $store->store_description,
            ':store_logo_path' => $store->store_logo_path,
            ':balance' => $store->balance,
            ':store_id' => $store->store_id
        ]);
    }
}
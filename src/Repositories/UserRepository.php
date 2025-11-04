<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\User;
use PDO;

class UserRepository
{
    private PDO $db;
    private string $tableName = 'user_';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    /**
     * Tambah User baru ke db.
     * PASSWORD HARUS SUDAH DI HASH
     * @param User $user Entity User yang akan disimpan.
     */
    public function save(User $user): int
    {
        $sql = "INSERT INTO {$this->tableName}
                (email, password, role, name, address, balance, created_at, updated_at)
                VALUES (:email, :password, :role, :name, :address, :balance, NOW(), NOW())
                RETURNING user_id";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':email' => $user->email,
            ':password' => $user->password,
            ':role' => $user->role,
            ':name' => $user->name,
            ':address' => $user->address,
            ':balance' => $user->balance
        ]);

        return $stmt->fetchColumn();
    }

    /**
     * Cari user dengan ID
     * @return User|null User Entity jika ditemukan.
     */
    public function findById(int $id): ?User
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE user_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new User($data) : null;
    }

    public function findByEmail(string $email): ?User
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE email = :email";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':email' => $email]);
        $data = $stmt->fetch();

        return $data ? new User($data) : null;
    }

    public function getAllUsers(): array
    {
        $stmt = $this->db->query("SELECT user_id, name, email FROM {$this->tableName}");
        $users = $stmt->fetchAll();

        return $users;
    }

    /**
     * Update user data in db
     */
    public function update(User $user): bool
    {
        $sql = "UPDATE {$this->tableName} SET
                name = :name,
                address = :address,
                balance = :balance,
                password = :password,
                updated_at = NOW()
                WHERE user_id = :user_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':name' => $user->name,
            ':address' => $user->address,
            ':balance' => $user->balance,
            ':password' => $user->password,
            ':user_id' => $user->user_id
        ]);
    }
}
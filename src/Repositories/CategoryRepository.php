<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\Category;
use PDO;

class CategoryRepository
{
    private PDO $db;
    private string $tableName = 'category';

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    /**
     * Cari user dengan ID
     * @return User|null User Entity jika ditemukan.
     */
    public function findById(int $id): ?Category
    {
        $sql = "SELECT * FROM {$this->tableName} WHERE category_id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch();

        return $data ? new Category($data) : null;
    }

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->tableName}");
        $res = $stmt->fetchAll();

        $categories = [];

        foreach($res as $category) {
            $categories[] = new Category($category);
        }

        return $categories;
    }

}
<?php

namespace App\Core;

use PDO;
use PDOException;

class Database
{
    private PDO $connection;

    private const PDO_OPTIONS = [
        PDO::ATTR_PERSISTENT => true,
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];

    public function __construct(
        string $host,
        string $port,
        string $dbName,
        string $user,
        string $password
    ) {
        $dsn = "pgsql:host={$host};port={$port};dbname={$dbName}";

        try {
            $this->connection = new PDO($dsn, $user, $password, self::PDO_OPTIONS);
            // $this->connection->exec("SET timezone = 'Asia/Jakarta'");
        } catch (PDOException $e) {
            throw new \Exception("Database connection failed: " . $e->getMessage());
        }
    }

    public function getConnection(): PDO
    {
        return $this->connection;
    }
}

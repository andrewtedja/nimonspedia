<?php

namespace App\Core\Transaction;

use App\Core\Database;

class PdoTransactionControl implements TransactionControlInterface {
    private \PDO $pdo;
    public function __construct(Database $db) { $this->pdo = $db->getConnection(); }
    public function begin(): void { $this->pdo->beginTransaction(); }
    public function commit(): void { $this->pdo->commit(); }
    public function rollback(): void { $this->pdo->rollBack(); }
}
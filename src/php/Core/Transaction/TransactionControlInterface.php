<?php

namespace App\Core\Transaction;

interface TransactionControlInterface {
    public function begin(): void;
    public function commit(): void;
    public function rollback(): void;
}
<?php

namespace App\Services;

use App\Models\Store;
use App\Repositories\StoreRepository;

class StoreService
{
    public function __construct(
        private StoreRepository $storeRepository
    ) {}

    public function getStoreByUserID(int $userId): ?Store
    {
        $store = $this->storeRepository->findByUserId($userId);

        return $store;
    }

    public function getStoreByID(int $storeId): ?Store
    {
        $store = $this->storeRepository->findById($storeId);

        return $store;
    }

    // for seller dboard
    public function updateStore(int $userId, string $name, string $desc): void
    {
        $store = $this->storeRepository->findByUserId($userId);

        if (!$store) {
            throw new \Exception("Store not found for this user");
        }

        $storeId = $store->store_id;
        $this->storeRepository->update($storeId, $name, $desc);
    }

}
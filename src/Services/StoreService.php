<?php

namespace App\Services;

use App\Models\Store;
use App\Repositories\StoreRepository;

class StoreService
{
    public function __construct(
        private StoreRepository $storeRepository
    ) {}

    public function getStoreByID(int $storeId): ?Store
    {
        $store = $this->storeRepository->findById($storeId);

        return $store;
    }
}
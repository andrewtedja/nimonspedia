<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Response;
use App\Services\StoreService;

class SellerStoreHandler extends AbstractAPIHandler
{
    private StoreService $storeService;

    public function __construct(StoreService $storeService)
    {
        $this->storeService = $storeService;
    }

    public function handleGetStoreBalance(): void
    {
        $userId = $_SESSION['user_id'];

        try {
            $store = $this->storeService->getStoreByUserID($userId);
            $this->json(HTTPStatusCode::from(200), 'success', ['balance' => $store->balance]);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleUpdateStore(): void
    {
        // Cek mw temp
        // if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
        //     $this->json(HTTPStatusCode::from(401), 'Unauthorized');
        //     return;
        // }

        $userId = $_SESSION['user_id'];
        $storeName = $_POST['store_name'] ?? '';
        $storeDescription = $_POST['store_description'] ?? '';

        if (trim($storeName) === '') {
            $this->json(HTTPStatusCode::from(400), 'Nama toko tidak boleh kosong');
            return;
        }

        try {
            $this->storeService->updateStore($userId, $storeName, $storeDescription);
            $this->json(HTTPStatusCode::from(200), 'success', ['success' => true]);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage(), ['success' => false]);
        }
    }
}

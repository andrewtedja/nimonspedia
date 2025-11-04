<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Repositories\StoreRepository;

class SellerOrderPageHandler extends AbstractPageHandler
{
    public function __construct(
        private StoreRepository $storeRepository
    ) {
        parent::__construct();
    }

    public function handleOrderManagement(Request $request): void
    {
        $store = $this->storeRepository->findByUserId($_SESSION['user_id']);
        if (!$store) {
            $this->redirect('Location: /seller/dashboard');
            exit;
        }

        try {
            $this->view('seller/order-management', [
                'store' => $store
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }
}
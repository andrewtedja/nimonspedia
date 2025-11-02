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
        // Check if user is seller
        // if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
        //     redirect('Location: /login');
        //     exit;
        // }

        $store = $this->storeRepository->findByUserId($_SESSION['user_id']);
        if (!$store) {
            redirect('Location: /seller/dashboard');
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
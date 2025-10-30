<?php

namespace App\Services;

use App\Repositories\StoreRepository;
use App\Repositories\OrderRepository;
use App\Services\SellerProductService;

/**
 * STATS:
 * Total Produk Unik (Bukan quantity)
 * Pending Orders
 * Produk Stok Menipis (< 10)
 * Total Pendapatan
 */

class SellerDashboardService
{
    private StoreRepository $storeRepo;
    private SellerProductService $productService;
    // private OrderRepository $orderRepo; //TODO

    public function __construct(
        StoreRepository $storeRepo,
        SellerProductService $productService
    ) {
        $this->storeRepo = $storeRepo;
        $this->productService = $productService;
    }


    public function getDashboardData(int $sellerId): array
    {
        $store = $this->storeRepo->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for this seller.");
        }

        $productStats = $this->productService->getDashboardStats($sellerId);

        // $pendingOrders = $this->orderRepo->countByStatus($store->store_id, 'waiting_approval');

        return [
            'store_name' => $store->store_name,
            'store_description' => $store->store_description,
            'store_logo_path' => $store->store_logo_path,
            'balance' => $store->balance,

            // stats cards
            'total_products' => $productStats['unique_products_count'],
            'low_stock_products' => $productStats['low_stock_products'],
            'pending_orders' => 0, // TODO: integrate order once ready
            'total_revenue' => 0, // TODO
        ];
    }
}

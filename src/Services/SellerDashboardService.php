<?php

namespace App\Services;

use App\Repositories\StoreRepository;
use App\Repositories\OrderRepository;
use App\Services\ProductService;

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
    private ProductService $productService;
    private OrderRepository $orderRepo;

    public function __construct(
        StoreRepository $storeRepo,
        ProductService $productService,
        OrderRepository $orderRepo
    ) {
        $this->storeRepo = $storeRepo;
        $this->productService = $productService;
        $this->orderRepo = $orderRepo;
    }


    public function getDashboardData(int $sellerId): array
    {
        $store = $this->storeRepo->findByUserId($sellerId);
        if (!$store) {
            throw new \Exception("Store not found for this seller.");
        }

        $productStats = $this->productService->getDashboardStats($sellerId);
        $pendingOrders = $this->orderRepo->countByStoreAndStatus($store->store_id, 'waiting_approval');
        $totalRevenue = $this->orderRepo->getTotalRevenueByStore($store->store_id);
        $recentOrders = $this->orderRepo->getRecentOrdersByStore($store->store_id, 5);

        return [
            'store_id' => $store->store_id,
            'store_name' => $store->store_name,
            'store_description' => $store->store_description,
            'store_logo_path' => $store->store_logo_path,
            'balance' => $store->balance,
            'joined_date' => $store->created_at,
            'updated_at' => $store->updated_at, // belum tau di show ui or ngga
            // stats cards
            'total_products' => $productStats['unique_products_count'],
            'low_stock_products' => $productStats['low_stock_products'],
            'pending_orders' => $pendingOrders,
            'total_revenue' => $totalRevenue,
            'recent_orders' => $recentOrders
        ];
    }
}
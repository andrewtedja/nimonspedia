<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\Response;
use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Core\Validator;
use App\Services\ProductService;
use App\Services\SellerDashboardService;
use App\Services\SellerOrderService;
use App\Services\StoreService;

class SellerDashboardHandler extends AbstractAPIHandler
{
    private SellerDashboardService $dashboardService;
    private SellerOrderService $orderService;
    private ProductService $productService;
    private StoreService $storeService;

    public function __construct(SellerDashboardService $dashboardService, SellerOrderService $orderService, ProductService $productService, StoreService $storeService)
    {
        $this->dashboardService = $dashboardService;
        $this->orderService = $orderService;
        $this->productService = $productService;
        $this->storeService = $storeService;
    }

    public function handleDashboard(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        try {
            $sellerId = $_SESSION['user_id'];
            $data = $this->dashboardService->getDashboardData($sellerId);
            $data['store_description'] = Validator::sanitizeRichText($data['store_description']);
            $this->json(HTTPStatusCode::from(200), 'success', $data);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleDataExport(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        $sellerId = $_SESSION['user_id'];
        $store = $this->storeService->getStoreByUserID($sellerId);

        $insightData = $this->dashboardService->getDashboardData($sellerId);
        $orderList = $this->orderService->getAllSellerOrders($store->store_id);
        $productList = $this->productService->getAllProducts($store->store_id);

        // Header untuk Download File CSV
        $filename = "Nimonspedia_Export_" . date('Ymd_His') . ".csv";

        // Memastikan tidak ada output sebelum header
        if (ob_get_level() > 0) {
            ob_clean();
        }

        header('Content-Type: text/csv');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        header('Pragma: no-cache');
        header('Expires: 0');

        $output = fopen('php://output', 'w');

        $delimiter = ',';

        // Insight Summary
        fputcsv($output, ['BUSINESS INSIGHTS'], $delimiter);
        fputcsv($output, ['Metrik', 'Nilai'], $delimiter);

        foreach ($insightData as $key => $value) {
            if ($value instanceof \DateTime) {
                $formatted = $value->format('Y-m-d H:i:s');
                $label = ucwords(str_replace('_', ' ', $key));
                fputcsv($output, [$label, $formatted], $delimiter);
            } elseif (is_array($value)) {
                //skip orders
            } else {
                $label = ucwords(str_replace('_', ' ', $key));
                fputcsv($output, [$label, $value], $delimiter);
            }
        }
        fputcsv($output, [], $delimiter);

        // Order List
        fputcsv($output, ['ORDER LIST'], $delimiter);

        // header kolom order
        $orderHeaders = ['Order ID', 'Tanggal Order', 'Total Harga', 'Status', 'Alamat Pengiriman'];
        fputcsv($output, $orderHeaders, $delimiter);

        foreach ($orderList as $order) {
            fputcsv($output, [
                '#' . $order->order_id,
                $order->created_at->format('Y-m-d H:i:s'),
                $order->total_price,
                $order->status,
                $order->shipping_address
            ], $delimiter);
        }
        fputcsv($output, [], $delimiter);

        // Product List
        fputcsv($output, ['PRODUCT INVENTORY'], $delimiter);

        // header kolom produk
        $productHeaders = ['ID Produk', 'Nama Produk', 'Harga', 'Stok', 'Status', 'Tanggal Dibuat', 'Path Gambar'];
        fputcsv($output, $productHeaders, $delimiter);

        foreach ($productList as $product) {
            $status = $product->deleted_at ? 'Dihapus (Soft Delete)' : ($product->stock > 0 ? 'Tersedia' : 'Habis');

            fputcsv($output, [
                $product->product_id,
                $product->product_name,
                $product->price,
                $product->stock,
                $status,
                $product->created_at->format('Y-m-d H:i:s'),
                $product->main_image_path
            ], $delimiter);
        }

        fclose($output);

        exit;
    }
}
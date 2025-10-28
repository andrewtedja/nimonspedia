<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Services\ProductService;
use App\Repositories\StoreRepository;

class SellerProductPageHandler extends AbstractPageHandler
{
    public function __construct(
        private ProductService $productService,
        private StoreRepository $storeRepository
    ) {
        parent::__construct();
    }

    public function handleSellerProductList(Request $request): void
    {
        try {
            if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
                header('Location: /login');
                exit;
            }

            $sellerId = $_SESSION['user_id'];
            $products = $this->productService->getProductsBySeller($sellerId);

            $this->view('seller/product-list', [
                "products" => $products
                "categories" => $this->categoryService->getAllCategory()
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }
}

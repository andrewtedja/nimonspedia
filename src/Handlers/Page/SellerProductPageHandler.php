<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Services\ProductService;
use App\Services\CategoryService;
use App\Repositories\StoreRepository;

class SellerProductPageHandler extends AbstractPageHandler
{
    public function __construct(
        private ProductService $productService,
        private CategoryService $categoryService,
        private StoreRepository $storeRepository
    ) {
        parent::__construct();
    }

    public function handleSellerProductList(Request $request): void
    {
        try {
            // temp middleware validation
            // if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            //     header('Location: /login');
            //     exit;
            // }

            $sellerId = $_SESSION['user_id'];
            $categoryId = $request->query('category_id') ?? null;
            $categoryId = is_numeric($categoryId) ? (int)$categoryId : null;
            $search = trim($request->query('search') ?? '');
            $sort = $request->query('sort') ?? '';
            $status = $request->query('status') ?? 'all';

            $products = $this->productService->getProductsBySeller($sellerId, $categoryId, $search, $sort);
            $categories = $this->categoryService->getAllCategory();

            $this->view('seller/product-list', [
                "products" => $products,
                "categories" => $this->categoryService->getAllCategory(),
                "selectedCategory" => $categoryId,
                "search" => $search,
                "sort" => $sort
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }
}

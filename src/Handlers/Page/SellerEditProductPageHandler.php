<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Core\Response;
use App\Handlers\AbstractPageHandler;
use App\Services\CategoryService;
use App\Services\ProductService;

class SellerEditProductPageHandler extends AbstractPageHandler
{
    public function __construct(
        private CategoryService $categoryService,
        private ProductService $productService
    ) {
        parent::__construct();
    }

    public function handleEditProductPage(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            Response::redirect('/login');
            exit;
        }

        $productId = (int) $request->query('product_id');
        if (!$productId) {
            Response::redirect('/seller/products');
            exit;
        }

        try {
            $sellerId = $_SESSION['user_id'];
            $product = $this->productService->getProductByIdAndSeller($productId, $sellerId);
            
            if (!$product) {
                Response::redirect('/seller/products');
                exit;
            }

            $categories = $this->categoryService->getAllCategory();
            $productCategory = $this->productService->getProductCategory($productId);

            $this->view('seller/edit-product', [
                'product' => $product,
                'categories' => $categories,
                'selectedCategory' => $productCategory?->category_id
            ]);
        } catch (\Exception $e) {
            Response::redirect('/seller/products');
        }
    }
}
<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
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
        $productId = (int) $request->query('product_id');
        if (!$productId) {
            Response::redirect('/seller/products');
            exit;
        }

        try {
            $sellerId = $_SESSION['user_id'];
            $product = $this->productService->getProductByIdAndSeller($productId, $sellerId);
            $product->description = Validator::sanitizeRichText($product->description);

            if (!$product) {
                Response::redirect('/seller/products');
                exit;
            }

            $categories = $this->categoryService->getAllCategory();
            $productCategories = $this->productService->getAllProductCategories($productId);


            $categoryIds = array_map(function($category) {
                return $category->category_id;
            }, $productCategories);

            $this->view('seller/edit-product', [
                'product' => $product,
                'categories' => $categories,
                'selectedCategory' => $categoryIds
            ]);

        } catch (\Exception $e) {
            Response::redirect('/seller/products');
        }
    }
}
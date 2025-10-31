<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Services\CategoryService;
use App\Services\ProductService;
use Exception;

class ProductPageHandler extends AbstractPageHandler
{
    public function __construct(
        private CategoryService $categoryService,
        private ProductService $productService
    )
    {
        parent::__construct();
    }

    public function handleProductDiscovery(Request $request): void
    {
        try {
            $categories = $this->categoryService->getAllCategory();
            $this->view('product-discovery', [
                "category" => $categories
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }

    public function handleGetProductById(Request $request): void
    {
        $product_id = $request->params("id", null);

        if ($product_id === null) {
            throw new \Exception("invalid product ID");
        }

        $this->view('product-detail', [
            "product_id" => $product_id
        ]);
    }

}
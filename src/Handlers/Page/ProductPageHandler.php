<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Services\CategoryService;

class ProductPageHandler extends AbstractPageHandler
{
    public function __construct(
        private CategoryService $categoryService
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

}
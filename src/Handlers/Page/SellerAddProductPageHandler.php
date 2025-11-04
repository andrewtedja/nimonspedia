<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Services\CategoryService;
use App\Core\Response;

class SellerAddProductPageHandler extends AbstractPageHandler
{
    public function __construct(private CategoryService $categoryService)
    {
        parent::__construct();
    }

    public function handleAddProductPage(Request $request): void
    {
        $categories = $this->categoryService->getAllCategory();

        $this->view('seller/add-product', [
            'categories' => $categories
        ]);
    }
}

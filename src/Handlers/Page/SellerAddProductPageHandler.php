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
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            Response::redirect('/login');
            exit;
        }

        $categories = $this->categoryService->getAllCategory();

        $this->view('seller/add-product', [
            'categories' => $categories
        ]);
    }
}

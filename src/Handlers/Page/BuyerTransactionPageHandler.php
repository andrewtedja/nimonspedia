<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Services\CategoryService;
use App\Services\ProductService;
use App\Services\UserService;
use Exception;

class BuyerTransactionPageHandler extends AbstractPageHandler
{
    public function __construct(
        private CategoryService $categoryService,
        private ProductService $productService,
        private UserService $userService
    )
    {
        parent::__construct();
    }

    public function handleShoppingCart(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'BUYER') {
            $this->redirect('/login');
        }

        // $userId = $_SESSION['user_id'];
        $this->view('buyer/shopping-cart', [
        ]);
    }

    public function handleCheckout(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'BUYER') {
            $this->redirect('/login');
        }

        $userId = $_SESSION['user_id'];

        $user = $this->userService->getProfile($userId);


        $this->view('buyer/checkout', [
            "userBalance" => $user->balance,
            "userAddress" => $user->address
        ]);
    }

    public function handleGetOrders(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'BUYER') {
            $this->redirect('/login');
        }

        // $userId = $_SESSION['user_id'];

        // $user = $this->userService->getProfile($userId);


        $this->view('buyer/order-history', [
        ]);
    }
}
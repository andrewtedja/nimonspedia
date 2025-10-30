<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\BuyerTransactionService;

class BuyerTransactionHandler extends AbstractAPIHandler
{

    public function __construct(
        private BuyerTransactionService $buyerTransactionService
    )
    {
        parent::__construct();
    }

    public function handleGetCart(Request $request): void
    {
        if (
            !isset($_SESSION['user_id']) ||
            !isset($_SESSION['role']) ||
            $_SESSION['role'] !== 'BUYER'
        ) {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        try {
            $buyerId = $_SESSION['user_id'];

            $userCart = $this->buyerTransactionService->getCartProductGroupedByStore($buyerId);
            $this->json(HTTPStatusCode::from(200), 'Success', $userCart);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

}
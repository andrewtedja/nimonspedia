<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\BuyerTransactionService;
use App\Services\CartService;
use App\Services\FeatureFlagService;

class BuyerTransactionHandler extends AbstractAPIHandler
{

    public function __construct(
        private CartService $cartService,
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

    public function handleGetOrders(Request $request): void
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

            $page = $request->query("page", 1);
            $limit = $request->query("limit", 8);
            $status = $request->query("status", "all");
            $sort = $request->query("sort", 'newest');

            [$orders, $pagination] = $this->buyerTransactionService->getOrderHistoryPaginated($buyerId, $page, $limit, $status, $sort);
            $this->json(HTTPStatusCode::from(200), 'Success', $orders, $pagination);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleAddCart(Request $request): void
    {

        try {
            $buyerId = $_SESSION['user_id'];

            $productId = $request->form("product_id", null);
            $quantity = $request->form("quantity", 1);

            if(!$productId) {
                $this->json(HTTPStatusCode::BadRequest, 'Failed. Product ID is required.');
            }

            $id = $this->cartService->addCartToUserID($buyerId, $productId, $quantity);

            $this->json(HTTPStatusCode::Created, 'Success', $id);

        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handlePatchCart(Request $request): void
    {

        try {
            $cartItemId = $request->form("cart_item_id", null);
            $newQuantity = $request->form("quantity", null);

            if ($this->cartService->patchCartQuantity($cartItemId, $newQuantity)) {
                $this->json(HTTPStatusCode::from(200), 'Success');
            } else {
                $this->json(HTTPStatusCode::BadRequest, 'Patch error');
            }

        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleDeleteCartProduct(Request $request): void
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

            $cart_id = $request->params("id", null);

            if ($cart_id === null) {
                throw new \Exception("invalid cart ID");
            }

            if ($this->cartService->deleteCartByID($cart_id)) {
                $this->json(HTTPStatusCode::from(200), 'Success');
            } else {
                $this->json(HTTPStatusCode::BadRequest, 'Delete error');
            }
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleCheckout(Request $request): void
    {
        if (
            !isset($_SESSION['user_id']) ||
            !isset($_SESSION['role']) ||
            $_SESSION['role'] !== 'BUYER'
        ) {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        $buyerId = $_SESSION['user_id'];

        try {
            $featureCheck = FeatureFlagService::checkCheckout($buyerId);
        } catch (\Throwable $e) {
            $this->json(HTTPStatusCode::from(500), 'Internal error: ' . $e->getMessage());
            return;
        }

        if (!$featureCheck['is_enabled']) {
            $message = 'Checkout feature is currently disabled';

            if ($featureCheck['reason']) {
                $blockedBy = $featureCheck['blocked_by'] === 'global' ? 'globally' : 'for your account';
                $message .= " {$blockedBy}, Reason: {$featureCheck['reason']}";
            }

            $this->json(HTTPStatusCode::from(403), $message);
            return;
        }

        error_log("DEBUG: Proceeding with checkout");
        try {
            $address = $request->form("shipping_address");
            $grandTotal = $request->form("grand_total");
            [$success, $errorMsg] = $this->buyerTransactionService->checkout($buyerId, $address, $grandTotal);
            if($success) {
                $this->json(HTTPStatusCode::Accepted, 'Checkout berhasil');
            } else {
                $this->json(HTTPStatusCode::BadRequest, 'Checkout gagal: '. $errorMsg);
            }
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

    public function handleReceiveOrder(Request $request): void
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
            $orderId = $request->params("id", null);

            if ($this->buyerTransactionService->receiveOrder($orderId)) {
                $this->json(HTTPStatusCode::from(200), 'Success');
            } else {
                $this->json(HTTPStatusCode::BadRequest, 'Error, cannot receive order');
            }

        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }
}

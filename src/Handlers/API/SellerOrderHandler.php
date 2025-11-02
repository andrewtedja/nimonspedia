<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\Response;
use App\Core\HTTPStatusCode;
use App\Services\SellerOrderService;
use App\Services\StoreService;
use App\Handlers\AbstractAPIHandler;

class SellerOrderHandler extends AbstractAPIHandler
{
    public function __construct(
        private SellerOrderService $sellerOrderService
        ,private StoreService $storeService
    ) {}

    public function handleGetOrders(Request $request): void
    {
        try {
            $user_id = $_SESSION['user_id'] ?? null;
            if (!$user_id) {
                Response::json(
                    HTTPStatusCode::Unauthorized,
                    'Unauthorized or missing user_id',
                    ['error' => 'Missing user_id'],
                    null  
                );
                return;
            }
            $store = $this->storeService->getStoreByUserID($user_id);
            if (!$store) {
                Response::json(HTTPStatusCode::NotFound, 'Store not found');
                return;
            }

            $storeId = $store->store_id;

            $page = (int)($request->query('page') ?? 1);
            $limit = (int)($request->query('limit') ?? 10);
            $status = $request->query('status');
            $search = $request->query('search');

            [$orders, $paginator] = $this->sellerOrderService->getOrdersPaginated(
                $storeId,
                $page,
                $limit,
                $status,
                $search
            );

            Response::json(
                HTTPStatusCode::OK,
                'Orders fetched successfully',
                ['orders' => $orders],
                $paginator 
            );
        } catch (\Throwable $e) {
            Response::json(
                HTTPStatusCode::from(500),
                'Internal Server Error',
                ['error' => $e->getMessage()],
                null 
            );
        }
    }

    // GET /api/seller/orders/{orderId}
    public function handleGetOrderDetail(Request $request): void
    {
        $orderId = $request->params('order_id');

        if (!$orderId) {
            Response::json(HTTPStatusCode::from(400), 'Missing order_id parameter');
            return;
        }

        try {
            $sellerId = $_SESSION['user_id'];
            $order = $this->orderService->getOrderDetail($sellerId, $orderId);

            if (!$order) {
                $this->json(HTTPStatusCode::from(404), 'Order not found');
                return;
            }

            $this->json(HTTPStatusCode::from(200), 'success', $order);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }

}

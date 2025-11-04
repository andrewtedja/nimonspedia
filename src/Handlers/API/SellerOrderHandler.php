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
                $this->json(HTTPStatusCode::NotFound, 'Store not found');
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

    public function handleGetAllOrders(Request $request): void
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
                $this->json(HTTPStatusCode::NotFound, 'Store not found');
                return;
            }

            $storeId = $store->store_id;


            $orders = $this->sellerOrderService->getAllSellerOrders(
                $storeId,
            );

            $this->json(
                HTTPStatusCode::OK,
                'Orders fetched successfully',
                ['orders' => $orders]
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
        try {
            $user_id = $_SESSION['user_id'] ?? null;
            if (!$user_id) {
                Response::json(
                    HTTPStatusCode::Unauthorized,
                    'Unauthorized',
                    ['error' => 'Missing user_id'],
                    null
                );
                return;
            }

            $store = $this->storeService->getStoreByUserID($user_id);
            if (!$store) {
                Response::json(
                    HTTPStatusCode::NotFound,
                    'Store not found',
                    null,
                    null
                );
                return;
            }

            $orderId = $request->params('order_id');
            if (!$orderId) {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Missing order_id parameter',
                    null,
                    null
                );
                return;
            }

            $order = $this->sellerOrderService->getOrderDetail((int)$orderId, $store->store_id);

            if (!$order) {
                Response::json(
                    HTTPStatusCode::NotFound,
                    'Order not found',
                    null,
                    null
                );
                return;
            }

            // Format order detail untuk response
            $items = [];
            foreach ($order->orderItems as $item) {
                $items[] = [
                    'product_id' => $item->product_id,
                    'product_name' => $item->product?->product_name ?? 'Unknown',
                    'image' => $item->product?->main_image_path ?? '/images/placeholder.png',
                    'quantity' => $item->quantity,
                    'price_at_order' => $item->price_at_order,
                    'subtotal' => $item->subtotal,
                ];
            }

            $orderData = [
                'order_id' => $order->order_id,
                'buyer_name' => $order->buyer_name ?? 'Unknown',
                'buyer_email' => $order->buyer_email ?? '',
                'status' => $order->order_status,
                'total_price' => $order->total_price,
                'shipping_address' => $order->shipping_address,
                'created_at' => $order->created_at?->format('c'),
                'confirmed_at' => $order->confirmed_at?->format('c'),
                'delivery_time' => $order->delivery_time?->format('c'),
                'received_at' => $order->received_at?->format('c'),
                'reject_reason' => $order->reject_reason,
                'items' => $items,
            ];

            Response::json(
                HTTPStatusCode::OK,
                'Order detail fetched successfully',
                $orderData,
                null
            );
        } catch (\Exception $e) {
            Response::json(
                HTTPStatusCode::InternalServerError,
                'Internal Server Error',
                ['error' => $e->getMessage()],
                null
            );
        }
    }

    // POST /api/seller/orders/{orderId}/approve
    public function handleApproveOrder(Request $request): void
    {
        try {
            $user_id = $_SESSION['user_id'] ?? null;
            if (!$user_id) {
                Response::json(
                    HTTPStatusCode::Unauthorized,
                    'Unauthorized',
                    ['error' => 'Missing user_id'],
                    null
                );
                return;
            }
            $store = $this->storeService->getStoreByUserID($user_id);
            if (!$store) {
                Response::json(
                    HTTPStatusCode::NotFound,
                    'Store not found',
                    null,
                    null
                );
                return;
            }

            $orderId = $request->params('order_id');
            if (!$orderId) {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Missing order_id parameter',
                    null,
                    null
                );
                return;
            }

            $success = $this->sellerOrderService->approveOrder((int)$orderId, $store->store_id);

            if ($success) {
                Response::json(
                    HTTPStatusCode::OK,
                    'Order approved successfully',
                    null,
                    null
                );
            } else {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Failed to approve order',
                    ['error' => 'Order not found or invalid status'],
                    null
                );
            }
        } catch (\Exception $e) {
            Response::json(
                HTTPStatusCode::InternalServerError,
                'Internal Server Error',
                ['error' => $e->getMessage()],
                null
            );
        }
    }

    // POST /api/seller/orders/{orderId}/reject
    public function handleRejectOrder(Request $request): void
    {
        try {
            $user_id = $_SESSION['user_id'] ?? null;
            if (!$user_id) {
                Response::json(
                    HTTPStatusCode::Unauthorized,
                    'Unauthorized',
                    ['error' => 'Missing user_id'],
                    null
                );
                return;
            }
            $store = $this->storeService->getStoreByUserID($user_id);
            if (!$store) {
                Response::json(
                    HTTPStatusCode::NotFound,
                    'Store not found',
                    null,
                    null
                );
                return;
            }

            $orderId = $request->params('order_id');
            if (!$orderId) {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Missing order_id parameter',
                    null,
                    null
                );
                return;
            }

            // Ambil reject_reason dari POST body (JSON atau form)
            $reason = $request->form('reject_reason');

            if (!$reason || trim($reason) === '') {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Rejection reason is required',
                    ['error' => 'reject_reason field is required'],
                    null
                );
                return;
            }

            $success = $this->sellerOrderService->rejectOrder((int)$orderId, $store->store_id, trim($reason));

            if ($success) {
                Response::json(
                    HTTPStatusCode::OK,
                    'Order rejected and buyer refunded',
                    null,
                    null
                );
            } else {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Failed to reject order',
                    ['error' => 'Order not found or invalid status'],
                    null
                );
            }
        } catch (\Exception $e) {
            Response::json(
                HTTPStatusCode::InternalServerError,
                'Internal Server Error',
                ['error' => $e->getMessage()],
                null
            );
        }
    }

    // POST /api/seller/orders/{orderId}/delivery
    public function handleSetDelivery(Request $request): void
    {
        try {
            $user_id = $_SESSION['user_id'] ?? null;
            if (!$user_id) {
                Response::json(
                    HTTPStatusCode::Unauthorized,
                    'Unauthorized',
                    ['error' => 'Missing user_id'],
                    null
                );
                return;
            }
            $store = $this->storeService->getStoreByUserID($user_id);
            if (!$store) {
                Response::json(
                    HTTPStatusCode::NotFound,
                    'Store not found',
                    null,
                    null
                );
                return;
            }

            $orderId = $request->params('order_id');
            if (!$orderId) {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Missing order_id parameter',
                    null,
                    null
                );
                return;
            }

            // Ambil delivery_time dari POST body (JSON atau form)
            $deliveryTime = $request->form('delivery_time');
            error_log('DELIVERY_TIME RAW: ' . print_r($deliveryTime, true));

            if (!$deliveryTime) {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Delivery time is required',
                    ['error' => 'delivery_time field is required'],
                    null
                );
                return;
            }

            try {
                $deliveryDateTime = new \DateTime($deliveryTime);
            } catch (\Exception $e) {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Invalid delivery time format',
                    ['error' => 'delivery_time must be a valid datetime'],
                    null
                );
                return;
            }

            $success = $this->sellerOrderService->setDelivery((int)$orderId, $store->store_id, $deliveryDateTime);

            if ($success) {
                Response::json(
                    HTTPStatusCode::OK,
                    'Order is now on delivery',
                    null,
                    null
                );
            } else {
                Response::json(
                    HTTPStatusCode::BadRequest,
                    'Failed to set delivery',
                    ['error' => 'Order not found or invalid status'],
                    null
                );
            }
        } catch (\Exception $e) {
            Response::json(
                HTTPStatusCode::InternalServerError,
                'Internal Server Error',
                ['error' => $e->getMessage()],
                null
            );
        }
    }

}

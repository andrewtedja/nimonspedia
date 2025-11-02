<?php

namespace App\Services;

use App\Core\Paginator;
use App\Models\Order;
use App\Models\OrderStatus;
use App\Repositories\OrderRepository;
use App\Repositories\OrderItemsRepository;
use App\Repositories\ProductRepository;
use App\Repositories\UserRepository;
use App\Repositories\StoreRepository;
use App\Core\Transaction\TransactionControlInterface;

class SellerOrderService
{
    public function __construct(
        private OrderRepository $orderRepository,
        private OrderItemsRepository $orderItemsRepository,
        private ProductRepository $productRepository,
        private UserRepository $userRepository,
        private StoreRepository $storeRepository,
        private TransactionControlInterface $tx
    ) {}

    // GET ORDERS BY STORE (PAGINATED)
    public function getOrdersPaginated(
        int $storeId, 
        int $page, 
        int $limit, 
        ?string $status = null,
        ?string $search = null
    ): array {
        $ordersCount = $this->orderRepository->countByStoreWithFilters($storeId, $status, $search);
        $paginator = new Paginator($ordersCount, $page, $limit);
        
        $orders = $this->orderRepository->findByStoreWithFilters(
            $storeId, 
            $paginator->getLimit(), 
            $paginator->getOffset(),
            $status,
            $search
        );

        $ordersData = [];

    // Enrich orders with items, products, and buyer info
    foreach ($orders as $order) {
        $items = [];

        $rawItems = $this->orderItemsRepository->findAllByOrderId((int)$order->order_id) ?? [];
        
        foreach ($rawItems as $it) {
            $product = $this->productRepository->findById((int)$it->product_id);
            $items[] = [
                'product_id'     => $it->product_id,
                'product_name'   => $product?->product_name ?? 'Unknown',
                'image'          => $product?->main_image_path ?? '',   // path relatif
                'quantity'       => $it->quantity,
                'price_at_order' => $it->price_at_order,
                'subtotal'       => $it->subtotal,
            ];
        }

        $buyer = $this->userRepository->findById((int)$order->buyer_id);

        // Bangun payload khusus response (jangan timpa typed props di model)
        $ordersData[] = [
            'order_id'         => $order->order_id,
            'buyer_name'       => $buyer?->name ?? 'Unknown',
            'buyer_email'      => $buyer?->email ?? '',
            'status'           => $order->order_status, // biarkan string
            'total_price'      => $order->total_price,
            'shipping_address' => $order->shipping_address,
            'created_at'       => $order->created_at?->format('c'),
            'confirmed_at'     => $order->confirmed_at?->format('c'),
            'delivery_time'    => $order->delivery_time?->format('c'),
            'received_at'      => $order->received_at?->format('c'),
            'items'            => $items, 
        ];
    }

    return [$ordersData, $paginator];
}

    // GET single order detail
    public function getOrderDetail(int $orderId, int $storeId): ?Order
    {
        $order = $this->orderRepository->findById($orderId);
        
        if (!$order || $order->store_id !== $storeId) {
            return null;
        }

        $order->orderItems = $this->orderItemsRepository->findAllByOrderId($order->order_id);
        
        foreach ($order->orderItems as $item) {
            $item->product = $this->productRepository->findById($item->product_id);
        }
        
        $buyer = $this->userRepository->findById($order->buyer_id);
        $order->buyer_name = $buyer ? $buyer->name : 'Unknown';
        $order->buyer_email = $buyer ? $buyer->email : '';

        return $order;
    }

    /**
     * Approve an order
     */
    public function approveOrder(int $orderId, int $storeId): bool
    {
        $order = $this->orderRepository->findById($orderId);
        
        if (!$order || $order->store_id !== $storeId) {
            return false;
        }

        if ($order->order_status !== OrderStatus::WAITING_APPROVAL->value) {
            return false;
        }

        $this->tx->begin();
        try {
            $order->order_status = OrderStatus::APPROVED->value;
            $order->confirmed_at = new \DateTime();
            
            $this->orderRepository->update($order);
            
            $this->tx->commit();
            return true;
        } catch (\Exception $e) {
            $this->tx->rollBack();
            throw $e;
        }
    }

    /**
     * Reject an order and refund buyer
     */
    public function rejectOrder(int $orderId, int $storeId, string $reason): bool
    {
        $order = $this->orderRepository->findById($orderId);
        
        if (!$order || $order->store_id !== $storeId) {
            return false;
        }

        if ($order->order_status !== OrderStatus::WAITING_APPROVAL->value) {
            return false;
        }

        $this->tx->begin();
        try {
            // Update order status
            $order->order_status = OrderStatus::REJECTED->value;
            $order->reject_reason = $reason;
            $order->confirmed_at = new \DateTime();
            
            $this->orderRepository->update($order);

            // Refund buyer balance
            $buyer = $this->userRepository->findById($order->buyer_id);
            $buyer->balance += $order->total_price;
            $this->userRepository->update($buyer);

            // Restore product stock
            $orderItems = $this->orderItemsRepository->findAllByOrderId($order->order_id);
            foreach ($orderItems as $item) {
                $product = $this->productRepository->findById($item->product_id);
                if ($product) {
                    $product->stock += $item->quantity;
                    $this->productRepository->update($product);
                }
            }
            
            $this->tx->commit();
            return true;
        } catch (\Exception $e) {
            $this->tx->rollBack();
            throw $e;
        }
    }

    /**
     * Set delivery time and change status to on_delivery
     */
    public function setDelivery(int $orderId, int $storeId, \DateTime $deliveryTime): bool
    {
        $order = $this->orderRepository->findById($orderId);
        
        if (!$order || $order->store_id !== $storeId) {
            return false;
        }

        if ($order->order_status !== OrderStatus::APPROVED->value) {
            return false;
        }

        $this->tx->begin();
        try {
            $order->order_status = OrderStatus::ON_DELIVERY->value;
            $order->delivery_time = $deliveryTime;
            
            $this->orderRepository->update($order);
            
            $this->tx->commit();
            return true;
        } catch (\Exception $e) {
            $this->tx->rollBack();
            throw $e;
        }
    }
}
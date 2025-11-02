<?php

namespace App\Services;

use App\Core\Paginator;
use App\Models\Order;
use App\Models\OrderItems;
use App\Repositories\CartItemRepository;
use App\Repositories\OrderItemsRepository;
use App\Repositories\OrderRepository;
use App\Repositories\ProductRepository;
use App\Repositories\StoreRepository;
use App\Core\Transaction;
use App\Core\Transaction\TransactionControlInterface;
use App\Models\OrderStatus;
use App\Repositories\UserRepository;

class BuyerTransactionService
{
    public function __construct(
        private UserRepository $userRepository,
        private CartItemRepository $cartItemRepository,
        private ProductRepository $productRepository,
        private StoreRepository $storeRepository,
        private OrderRepository $orderRepository,
        private OrderItemsRepository $orderItemsRepository,
        private TransactionControlInterface $tx
    ) {}
        
    public function getOrderHistory(int $userId): array
    {
        $orders = $this->orderRepository->findAllByBuyerId($userId);
        foreach ($orders as $order) {
            $orderItems = $this->orderItemsRepository->findAllByOrderId($order->order_id);
            // $products = [];
            foreach ($orderItems as $orderItem) {
                // $product = $this->productRepository->findById($orderItem->product_id);
                // $products[] = $product;
                $orderItem->product = $this->productRepository->findById($orderItem->product_id);
            }
            // $order->products = $products;
            $order->orderItems = $orderItems;

            $order->store = $this->storeRepository->findById($order->store_id);
        }
        return $orders;
    }

    public function getOrderHistoryPaginated(int $userId, int $page, int $limit, string $status, string $sort): array
    {
        // $orders = $this->orderRepository->findAllByBuyerId($userId);
        $ordersCount = $this->orderRepository->countAllByBuyerId($userId, $status);
        $paginator = new Paginator($ordersCount, $page, $limit);
        $orders = $this->orderRepository->findAllByBuyerIdPaginated($userId, $paginator->getLimit(), $paginator->getOffset(), $status, $sort);
        foreach ($orders as $order) {
            $orderItems = $this->orderItemsRepository->findAllByOrderId($order->order_id);
            // $products = [];
            foreach ($orderItems as $orderItem) {
                // $product = $this->productRepository->findById($orderItem->product_id);
                // $products[] = $product;
                $orderItem->product = $this->productRepository->findById($orderItem->product_id);
            }
            // $order->products = $products;
            $order->orderItems = $orderItems;

            $order->store = $this->storeRepository->findById($order->store_id);
        }
        return [$orders, $paginator];
    }

    public function getCartProductGroupedByStore(int $userId): array
    {
        $cartItems = $this->cartItemRepository->findUserCartItems($userId);

        $storeGroups = [];
        foreach ($cartItems as $cartItem) {
            $cartItem->product = $this->productRepository->findById($cartItem->product_id);
            $storeGroups[$cartItem->product->store_id]["items"][] = $cartItem;
        }

        foreach ($storeGroups as $store_id => $storeGroup) {
            $store = $this->storeRepository->findById($store_id);
            $storeGroups[$store_id]["store_name"] = $store->store_name;
            $storeGroups[$store_id]["store_description"] = $store->store_description;
            $storeGroups[$store_id]["store_logo_path"] = $store->store_logo_path;
        }

        return array_values($storeGroups);
    }

    public function receiveOrder(int $orderId): bool
    {
        $order = $this->orderRepository->findById($orderId);

        if (!$order) {
            return false;
        }

        $order->order_status = OrderStatus::RECEIVED->value;

        $this->orderRepository->update($order);

        return true;
    }

    public function checkout(int $userId, string $shippingAddress, int $grandTotal): bool
    {
        $user = $this->userRepository->findById($userId);

        if ($user->balance < $grandTotal) {
            return false;
        }

        $this->tx->begin();
        try {

            $cartItems = $this->cartItemRepository->findUserCartItems($userId);

            $storeGroups = [];
            foreach ($cartItems as $cartItem) {
                $cartItem->product = $this->productRepository->findById($cartItem->product_id);
                $storeGroups[$cartItem->product->store_id]["items"][] = $cartItem;
            }

            foreach ($storeGroups as $store_id => $storeGroup) {
                // $store = $this->storeRepository->findById($store_id);
                // $storeGroups[$store_id]["store_name"] = $store->store_name;
                // $storeGroups[$store_id]["store_description"] = $store->store_description;
                // $storeGroups[$store_id]["store_logo_path"] = $store->store_logo_path;

                $total_price = 0;
                foreach ($storeGroup["items"] as $item) {
                    $total_price += ($item->quantity * $item->product->price);
                }
                $order = new Order([
                    "buyer_id" => $userId,
                    "store_id" => $store_id,
                    "total_price" => $total_price,
                    "shipping_address" => $shippingAddress
                ]);

                $orderId = $this->orderRepository->save($order);

                foreach ($storeGroup["items"] as $item) {
                    $orderItems = new OrderItems([
                        "order_id" => $orderId,
                        "product_id" => $item->product_id,
                        "quantity" => $item->quantity,
                        "price_at_order" => $item->product->price,
                        "subtotal" => ($item->product->price * $item->quantity)
                    ]);

                    $this->orderItemsRepository->save($orderItems);
                }
            }

            $user->balance -= $grandTotal;
            $this->userRepository->update($user);

            foreach ($cartItems as $cartItem) {
                $this->cartItemRepository->deleteById($cartItem->cart_item_id);
            }


            $this->tx->commit();
        } catch (\Exception $e) {
            $this->tx->rollBack();
            throw $e;
        }

        return true;

    }
}
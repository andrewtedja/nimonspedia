<?php

namespace App\Services;

use App\Repositories\CartItemRepository;
use App\Repositories\ProductRepository;
use App\Repositories\StoreRepository;

class BuyerTransactionService
{
    public function __construct(
        private CartItemRepository $cartItemRepository,
        private ProductRepository $productRepository,
        private StoreRepository $storeRepository
    ) {}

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
}
<?php

namespace App\Services;

use App\Models\CartItem;
use App\Repositories\CartItemRepository;
use App\Repositories\ProductRepository;

class CartService
{
    public function __construct(
        private CartItemRepository $cartItemRepository
    ) {}

    public function getCartByID(int $cartId): ?CartItem
    {
        $cartItem = $this->cartItemRepository->findById($cartId);

        return $cartItem;
    }

    public function getCartByUserID(int $userId): array
    {
        $cartItems = $this->cartItemRepository->findUserCartItems($userId);

        return $cartItems;
    }

    public function getCartCountByUserID(int $userId): int
    {
        $count = $this->cartItemRepository->findUserCartItemsCount($userId);

        return $count;
    }

    public function addCartToUserID(int $userId, int $productId, int $quantity): int
    {
            $exisitingCartItem = $this->cartItemRepository->findByProductAndBuyerID($productId, $userId);
            if($exisitingCartItem) {
                $this->patchCartQuantity($exisitingCartItem->cart_item_id, $exisitingCartItem->quantity + $quantity);
                return $exisitingCartItem->cart_item_id;
            }

            $cartItem = new CartItem();
            $cartItem->buyer_id = $userId;
            $cartItem->product_id = $productId;
            $cartItem->quantity = $quantity;

            return $this->cartItemRepository->save($cartItem);
    }

    public function patchCartQuantity(int $cartId, int $quantity): bool
    {
            $cartItem = $this->getCartByID($cartId);
            $cartItem->quantity = $quantity;

            return $this->cartItemRepository->update($cartItem);
    }

    public function deleteCartByID(int $cartId): bool
    {
        return $this->cartItemRepository->deleteById($cartId);
    }
}
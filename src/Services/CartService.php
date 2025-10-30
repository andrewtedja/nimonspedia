<?php

namespace App\Services;

use App\Repositories\CartItemRepository;
use App\Repositories\ProductRepository;

class CartService
{
    public function __construct(
        private CartItemRepository $cartItemRepository
    ) {}

    public function getCartByUserID(int $userId): array
    {
        $cartItems = $this->cartItemRepository->findUserCartItems($userId);

        return $cartItems;
    }
}
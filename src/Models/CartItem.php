<?php

namespace App\Models;

class CartItem extends BaseModel
{
    public ?int $cart_item_id = null;
    public int $buyer_id;
    public int $product_id;
    public int $quantity;
}
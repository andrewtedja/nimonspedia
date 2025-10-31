<?php

namespace App\Models;

class OrderItems extends BaseModel
{
    public ?int $order_item_id = null;
    public int $order_id;
    public int $product_id;
    public int $quantity;
    public int $price_at_order;
    public int $subtotal;

    public ?Product $product;
}
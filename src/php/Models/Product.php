<?php

namespace App\Models;

class Product extends BaseModel
{
    public ?int $product_id = null;
    public int $store_id;
    public string $product_name;
    public string $description;
    public int $price;
    public int $stock;
    public ?string $main_image_path = null;
    public ?string $category = null;
    public ?Store $store = null;
}
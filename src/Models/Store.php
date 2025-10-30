<?php

namespace App\Models;

class Store extends BaseModel
{
    public ?int $store_id = null; 
    public int $user_id;         
    public string $store_name;            
    public ?string $store_description = null;
    public ?string $store_logo_path = null;
    public int $balance = 0; 
}

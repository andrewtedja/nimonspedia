<?php

namespace App\Models;

class ChatMessage extends BaseModel
{
    public ?int $message_id = null;
    public int $store_id;
    public int $buyer_id;
    public int $sender_id;
    public ?string $content = null;
    public ?string $message_type = null;
    public ?int $product_id = null;
    public bool $is_read = false;
}

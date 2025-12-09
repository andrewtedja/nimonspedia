<?php

namespace App\Models;

class ChatMessage extends BaseModel
{
    public ?int $message_id = null;
    public int $room_id;
    public int $sender_id;
    public ?string $content = null;
    public ?string $message_type = null;
    public ?string $file_path = null;
    public ?int $product_id = null;
}

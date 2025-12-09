<?php

namespace App\Models;

class ChatRoom extends BaseModel
{
    public ?int $room_id = null;
    public ?string $room_name = null;
    public ?int $last_message_id = null;
    public array $participants = [];
}

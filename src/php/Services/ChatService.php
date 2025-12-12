<?php

namespace App\Services;

use App\Repositories\ChatRepository;
use App\Models\ChatMessage;

class ChatService
{
    public function __construct(private ChatRepository $repo) {}

    public function getRoomsForUser(int $userId, $role): array
    {
        if ($role === 'SELLER') {
            return $this->repo->getRoomsByStoreUserId($userId);
        }
        return $this->repo->getRoomsByUser($userId);
    }

    public function getMessages(int $storeId, int $buyerId): array
    {
        return $this->repo->getMessages($storeId, $buyerId);
    }

    public function getOrCreateRoom(int $storeId, int $buyerId): array
    {
        return $this->repo->getOrCreateRoom($storeId, $buyerId);
    }

    public function postMessage(array $data): ChatMessage
    {
        return $this->repo->saveMessage($data);
    }

    public function markRoomRead(int $storeId, int $buyerId, int $userId): bool
    {
        return $this->repo->markRoomRead($storeId, $buyerId, $userId);
    }
}


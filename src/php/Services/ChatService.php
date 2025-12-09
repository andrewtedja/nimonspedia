<?php

namespace App\Services;

use App\Repositories\ChatRepository;
use App\Models\ChatMessage;

class ChatService
{
    public function __construct(private ChatRepository $repo) {}

    public function getRoomsForUser(int $userId): array
    {
        return $this->repo->getRoomsByUser($userId);
    }

    public function getMessages(int $roomId): array
    {
        return $this->repo->getMessages($roomId);
    }

    public function createRoom(string $roomName, array $participantIds): int
    {
        return $this->repo->createRoom($roomName, $participantIds);
    }

    public function postMessage(array $data): ChatMessage
    {
        return $this->repo->saveMessage($data);
    }

    public function markRoomRead(int $roomId, int $userId): bool
    {
        return $this->repo->markRoomRead($roomId, $userId);
    }
}

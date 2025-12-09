<?php

namespace App\Repositories;

use App\Core\Database;
use App\Models\ChatRoom;
use App\Models\ChatMessage;
use PDO;

class ChatRepository
{
    private PDO $db;

    public function __construct(Database $database)
    {
        $this->db = $database->getConnection();
    }

    public function getRoomsByUser(int $userId): array
    {
        $sql = "SELECT r.* FROM chat_room r
                -- JOIN chat_room_participants p ON p.room_id = r.room_id
                WHERE r.buyer_id = :user_id
                ORDER BY r.updated_at DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':user_id' => $userId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $rooms = [];
        foreach ($rows as $r) {
            $rooms[] = new ChatRoom($r);
        }

        return $rooms;
    }

    public function getMessages(int $roomId): array
    {
        $sql = "SELECT * FROM chat_messages WHERE room_id = :room_id ORDER BY created_at ASC";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':room_id' => $roomId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $messages = [];
        foreach ($rows as $m) {
            $messages[] = new ChatMessage($m);
        }
        return $messages;
    }

    public function createRoom(string $roomName, array $participantIds): int
    {
        $this->db->beginTransaction();
        try {
            $sql = "INSERT INTO chat_room (room_name, created_at, updated_at) VALUES (:room_name, NOW(), NOW()) RETURNING room_id";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([':room_name' => $roomName]);
            $roomId = $stmt->fetchColumn();

            $stmtPart = $this->db->prepare("INSERT INTO chat_room_participants (room_id, user_id) VALUES (:room_id, :user_id)");
            foreach ($participantIds as $uid) {
                $stmtPart->execute([':room_id' => $roomId, ':user_id' => $uid]);
            }

            $this->db->commit();
            return (int)$roomId;
        } catch (\Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function saveMessage(array $data): ChatMessage
    {
        $sql = "INSERT INTO chat_messages (room_id, sender_id, content, message_type, file_path, product_id, created_at)
                VALUES (:room_id, :sender_id, :content, :message_type, :file_path, :product_id, NOW()) RETURNING message_id, created_at";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':room_id' => $data['room_id'],
            ':sender_id' => $data['sender_id'],
            ':content' => $data['content'] ?? null,
            ':message_type' => $data['message_type'] ?? 'text',
            ':file_path' => $data['file_path'] ?? null,
            ':product_id' => $data['product_id'] ?? null,
        ]);

        $res = $stmt->fetch(PDO::FETCH_ASSOC);
        $messageId = $res['message_id'] ?? null;
        $createdAt = $res['created_at'] ?? null;

        $message = new ChatMessage(array_merge($data, [
            'message_id' => $messageId,
            'created_at' => $createdAt
        ]));

        return $message;
    }

    public function markRoomRead(int $roomId, int $userId): bool
    {
        try {
            $sql = "INSERT INTO chat_message_reads (message_id, user_id, read_at)
                    SELECT m.message_id, :user_id, NOW() FROM chat_messages m WHERE m.room_id = :room_id
                    ON CONFLICT DO NOTHING";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([':user_id' => $userId, ':room_id' => $roomId]);
            return true;
        } catch (\Exception $e) {
            return true;
        }
    }
}

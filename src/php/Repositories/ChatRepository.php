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
        $sql = "SELECT 
                    cr.store_id,
                    cr.buyer_id,
                    cr.last_message_at,
                    cr.created_at,
                    cr.updated_at,
                    s.store_name,
                    s.store_logo_path,
                    u.name as seller_name,
                    (SELECT content FROM chat_messages 
                     WHERE store_id = cr.store_id AND buyer_id = cr.buyer_id 
                     ORDER BY created_at DESC LIMIT 1) as last_message
                FROM chat_room cr
                JOIN store s ON s.store_id = cr.store_id
                JOIN user_ u ON u.user_id = s.user_id
                WHERE cr.buyer_id = :user_id
                ORDER BY cr.last_message_at DESC NULLS LAST, cr.created_at DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':user_id' => $userId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $rooms = [];
        foreach ($rows as $r) {
            $rooms[] = new ChatRoom($r);
        }

        return $rooms;
    }

    public function getMessages(int $storeId, int $buyerId): array
    {
        $sql = "SELECT 
                    cm.*,
                    u.name as sender_name,
                    p.product_name,
                    p.main_image_path as product_image,
                    p.price as product_price
                FROM chat_messages cm
                LEFT JOIN user_ u ON u.user_id = cm.sender_id
                LEFT JOIN product p ON p.product_id = cm.product_id
                WHERE cm.store_id = :store_id AND cm.buyer_id = :buyer_id
                ORDER BY cm.created_at ASC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':store_id' => $storeId, ':buyer_id' => $buyerId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $messages = [];
        foreach ($rows as $m) {
            $messages[] = new ChatMessage($m);
        }
        return $messages;
    }

    public function getOrCreateRoom(int $storeId, int $buyerId): array
    {
        $sql = "SELECT * FROM chat_room WHERE store_id = :store_id AND buyer_id = :buyer_id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':store_id' => $storeId, ':buyer_id' => $buyerId]);
        $room = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($room) {
            return $room;
        }

        $sql = "INSERT INTO chat_room (store_id, buyer_id, created_at, updated_at) 
                VALUES (:store_id, :buyer_id, NOW(), NOW())
                RETURNING store_id, buyer_id, created_at, updated_at";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':store_id' => $storeId, ':buyer_id' => $buyerId]);
        $newRoom = $stmt->fetch(PDO::FETCH_ASSOC);

        return $newRoom;
    }

    public function saveMessage(array $data): ChatMessage
    {
        $sql = "INSERT INTO chat_messages (store_id, buyer_id, sender_id, content, message_type, product_id, is_read, created_at)
                VALUES (:store_id, :buyer_id, :sender_id, :content, :message_type, :product_id, FALSE, NOW())
                RETURNING message_id, created_at";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':store_id' => $data['store_id'],
            ':buyer_id' => $data['buyer_id'],
            ':sender_id' => $data['sender_id'],
            ':content' => $data['content'] ?? '',
            ':message_type' => $data['message_type'] ?? 'text',
            ':product_id' => $data['product_id'] ?? null,
        ]);

        $res = $stmt->fetch(PDO::FETCH_ASSOC);
        $messageId = $res['message_id'] ?? null;
        $createdAt = $res['created_at'] ?? null;

        $updateSql = "UPDATE chat_room SET last_message_at = NOW() WHERE store_id = :store_id AND buyer_id = :buyer_id";
        $updateStmt = $this->db->prepare($updateSql);
        $updateStmt->execute([':store_id' => $data['store_id'], ':buyer_id' => $data['buyer_id']]);

        $message = new ChatMessage(array_merge($data, [
            'message_id' => $messageId,
            'created_at' => $createdAt,
            'is_read' => false
        ]));

        return $message;
    }

    public function markRoomRead(int $storeId, int $buyerId, int $userId): bool
    {
        try {
            $sql = "UPDATE chat_messages 
                    SET is_read = TRUE 
                    WHERE store_id = :store_id AND buyer_id = :buyer_id AND sender_id != :user_id";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                ':store_id' => $storeId,
                ':buyer_id' => $buyerId,
            ]);
            return true;
        } catch (\Exception $e) {
            return true;
        }
    }
}

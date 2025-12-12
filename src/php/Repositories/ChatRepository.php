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
                    s.store_name,
                    s.store_logo_path,
                    s.store_name as chat_partner_name,
                    'SELLER' as partner_role,
                    (SELECT content FROM chat_messages
                     WHERE store_id = cr.store_id AND buyer_id = cr.buyer_id
                     ORDER BY created_at DESC LIMIT 1) as last_message,
                    (SELECT COUNT(*) FROM chat_messages
                     WHERE store_id = cr.store_id AND buyer_id = cr.buyer_id
                     AND is_read = FALSE AND sender_id != :user_id) as unread_count
                FROM chat_room cr
                JOIN store s ON s.store_id = cr.store_id
                WHERE cr.buyer_id = :user_id
                ORDER BY cr.last_message_at DESC NULLS LAST";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':user_id' => $userId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getRoomsByStoreUserId(int $userId): array
    {
        $sql = "SELECT
                    cr.store_id,
                    cr.buyer_id,
                    cr.last_message_at,
                    u.name as buyer_name,
                    u.name as chat_partner_name,
                    'BUYER' as partner_role,
                    (SELECT content FROM chat_messages
                     WHERE store_id = cr.store_id AND buyer_id = cr.buyer_id
                     ORDER BY created_at DESC LIMIT 1) as last_message,
                     (SELECT COUNT(*) FROM chat_messages
                      WHERE store_id = cr.store_id AND buyer_id = cr.buyer_id
                      AND is_read = FALSE AND sender_id != :user_id) as unread_count
                FROM chat_room cr
                JOIN store s ON s.store_id = cr.store_id
                JOIN user_ u ON u.user_id = cr.buyer_id
                WHERE s.user_id = :user_id
                ORDER BY cr.last_message_at DESC NULLS LAST";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':user_id' => $userId]);

        // Return array asosiatif langsung
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    public function getMessages(int $storeId, int $buyerId): array
    {
        $sql = "SELECT * FROM chat_messages
                WHERE store_id = :store_id AND buyer_id = :buyer_id
                ORDER BY created_at ASC";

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

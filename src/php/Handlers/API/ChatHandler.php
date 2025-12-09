<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Core\Response;
use App\Services\ChatService;

class ChatHandler extends AbstractAPIHandler
{
    public function __construct(private ChatService $chatService)
    {
        parent::__construct();
    }

    public function handleGetRooms(Request $request): void
    {
        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
            Response::json(HTTPStatusCode::Unauthorized, 'Unauthorized', null, null);
        }

        $rooms = $this->chatService->getRoomsForUser((int)$userId);
        $this->json(HTTPStatusCode::OK, 'rooms fetched', $rooms);
    }

    public function handleCreateRoom(Request $request): void
    {
        $roomName = $request->form('room_name') ?? 'Room';
        $participants = $request->form('participants') ?? [];
        if (is_string($participants)) {
            $decoded = json_decode($participants, true);
            if (is_array($decoded)) $participants = $decoded;
        }

        try {
            $roomId = $this->chatService->createRoom($roomName, $participants);
            $this->json(HTTPStatusCode::Created, 'room created', ['room_id' => $roomId]);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::BadRequest, $e->getMessage());
        }
    }

    public function handleGetMessages(Request $request): void
    {
        $roomId = $request->params('id');
        if (!$roomId) {
            $this->json(HTTPStatusCode::BadRequest, 'missing room id');
        }

        $messages = $this->chatService->getMessages((int)$roomId);
        $this->json(HTTPStatusCode::OK, 'messages fetched', $messages);
    }

    public function handlePostMessage(Request $request): void
    {
        $roomId = $request->params('id');
        if (!$roomId) {
            $this->json(HTTPStatusCode::BadRequest, 'missing room id');
        }

        $senderId = $_SESSION['user_id'] ?? null;
        if (!$senderId) {
            $this->json(HTTPStatusCode::Unauthorized, 'Unauthorized');
        }

        $content = $request->form('content');
        $messageType = $request->form('message_type') ?? 'text';
        $productId = $request->form('product_id') ?? null;

        $fileInfo = $request->file('file');
        $filePath = null;
        if ($fileInfo && isset($fileInfo['tmp_name']) && $fileInfo['error'] === UPLOAD_ERR_OK) {
            $ext = pathinfo($fileInfo['name'], PATHINFO_EXTENSION);
            $allowed = ['jpg','jpeg','png','webp','gif'];
            if (!in_array(strtolower($ext), $allowed)) {
                $this->json(HTTPStatusCode::BadRequest, 'Unsupported file type');
            }

            $uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/chat/';
            if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
            $filename = 'chat-' . uniqid() . '.' . $ext;
            $filePathRel = '/uploads/chat/' . $filename;
            if (!move_uploaded_file($fileInfo['tmp_name'], $_SERVER['DOCUMENT_ROOT'] . $filePathRel)) {
                $this->json(HTTPStatusCode::BadRequest, 'failed to move uploaded file');
            }
            $filePath = $filePathRel;
            $messageType = 'image';
        }

        $payload = [
            'room_id' => (int)$roomId,
            'sender_id' => (int)$senderId,
            'content' => $content,
            'message_type' => $messageType,
            'file_path' => $filePath,
            'product_id' => $productId ? (int)$productId : null
        ];

        try {
            $message = $this->chatService->postMessage($payload);
            $this->json(HTTPStatusCode::Created, 'message sent', $message);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::BadRequest, $e->getMessage());
        }
    }

    public function handleMarkRead(Request $request): void
    {
        $roomId = $request->params('id');
        $userId = $_SESSION['user_id'] ?? null;
        if (!$roomId || !$userId) {
            $this->json(HTTPStatusCode::BadRequest, 'missing params');
        }

        $ok = $this->chatService->markRoomRead((int)$roomId, (int)$userId);
        $this->json(HTTPStatusCode::OK, 'marked read', ['ok' => $ok]);
    }
}

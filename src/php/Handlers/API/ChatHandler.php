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

    private function checkFeatureFlag(int $userId): void
    {
        $flag = \App\Services\FeatureFlagService::checkChat($userId);
        if (!$flag['is_enabled']) {
            $this->json(HTTPStatusCode::Forbidden, 'Chat feature is disabled: ' . $flag['reason']);
            exit; // Stop execution
        }
    }

    public function handleGetRooms(Request $request): void
    {
        $userId = $_SESSION['user_id'] ?? null;
        $role = $_SESSION['role'] ?? null;
        if (!$userId) {
            Response::json(HTTPStatusCode::Unauthorized, 'Unauthorized', null, null);
        }

        $this->checkFeatureFlag((int)$userId);

        $rooms = $this->chatService->getRoomsForUser((int)$userId, $role);
        $this->json(HTTPStatusCode::OK, 'rooms fetched', $rooms);
    }

    public function handleCreateRoom(Request $request): void
    {
        $storeId = $request->form('store_id');
        if (!$storeId) {
            $this->json(HTTPStatusCode::BadRequest, 'store_id is required');
            return;
        }

        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
            $this->json(HTTPStatusCode::Unauthorized, 'Unauthorized', null, null);
            return;
        }

        $this->checkFeatureFlag((int)$userId);

        try {
            $room = $this->chatService->getOrCreateRoom((int)$storeId, (int)$userId);
            $this->json(HTTPStatusCode::OK, 'room created or fetched', $room);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::BadRequest, $e->getMessage());
        }
    }

    public function handleGetMessages(Request $request): void
    {
        $storeId = $request->params('storeid');
        $buyerId = $request->params('buyerid');

        if (!$storeId || !$buyerId) {
            $this->json(HTTPStatusCode::BadRequest, 'store_id and buyer_id are required');
            return;
        }

        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
             $this->json(HTTPStatusCode::Unauthorized, 'Unauthorized');
             return;
        }
        $this->checkFeatureFlag((int)$userId);

        $messages = $this->chatService->getMessages((int)$storeId, (int)$buyerId);
        $this->json(HTTPStatusCode::OK, 'messages fetched', $messages);
    }

    public function handlePostMessage(Request $request): void
    {
        $storeId = $request->params('ayam');
        $buyerId = $request->params('bebek');

        if (!$storeId || !$buyerId) {
            $this->json(HTTPStatusCode::BadRequest, 'store_id and buyer_id are required');
            return;
        }

        $senderId = $_SESSION['user_id'] ?? null;
        if (!$senderId) {
            $this->json(HTTPStatusCode::Unauthorized, 'Unauthorized');
            return;
        }

        $this->checkFeatureFlag((int)$senderId);

        $content = $request->form('content') ?? '';
        $messageType = $request->form('message_type') ?? 'text';
        $productId = $request->form('product_id') ?? null;

        $fileInfo = $request->file('file');
        if ($fileInfo && isset($fileInfo['tmp_name']) && $fileInfo['error'] === UPLOAD_ERR_OK) {
            $ext = pathinfo($fileInfo['name'], PATHINFO_EXTENSION);
            $allowed = ['jpg','jpeg','png','webp','gif'];
            if (!in_array(strtolower($ext), $allowed)) {
                $this->json(HTTPStatusCode::BadRequest, 'Unsupported file type');
                return;
            }

            $uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/chat/';
            if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
            $filename = 'chat-' . uniqid() . '.' . $ext;
            $filePathRel = '/uploads/chat/' . $filename;
            if (!move_uploaded_file($fileInfo['tmp_name'], $_SERVER['DOCUMENT_ROOT'] . $filePathRel)) {
                $this->json(HTTPStatusCode::BadRequest, 'failed to move uploaded file');
                return;
            }
            $content = $filePathRel;
            $messageType = 'image';
        }

        $payload = [
            'store_id' => (int)$storeId,
            'buyer_id' => (int)$buyerId,
            'sender_id' => (int)$senderId,
            'content' => $content,
            'message_type' => $messageType,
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
        $storeId = $request->params('anjing');
        $buyerId = $request->params('kucing');
        $userId = $_SESSION['user_id'] ?? null;

        if (!$storeId || !$buyerId || !$userId) {
            $this->json(HTTPStatusCode::BadRequest, 'store_id, buyer_id required');
            return;
        }

        $this->checkFeatureFlag((int)$userId);

        $ok = $this->chatService->markRoomRead((int)$storeId, (int)$buyerId, (int)$userId);
        $this->json(HTTPStatusCode::OK, 'marked read', ['ok' => $ok]);
    }
}

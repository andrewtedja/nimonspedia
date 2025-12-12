<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Services\FeatureFlagService;

class FeatureFlagHandler extends AbstractAPIHandler
{
    public function handleCheck(Request $request): void
    {
        $userId = $_SESSION['user_id'] ?? 0; // 0 for guest

        // Check flags
        $auction = FeatureFlagService::checkAuction($userId);
        $chat = FeatureFlagService::checkChat($userId);
        $checkout = FeatureFlagService::checkCheckout($userId);

        $this->json(HTTPStatusCode::OK, "Feature flags status", [
            'auction' => $auction,
            'chat' => $chat,
            'checkout' => $checkout
        ]);
    }
}

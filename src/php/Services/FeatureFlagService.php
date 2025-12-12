<?php

namespace App\Services;

class FeatureFlagService
{
    private const NODE_API_BASE = 'http://node:3000';

    /**
     * Check if a feature is enabled for a user
     * Returns array: ['is_enabled', 'reason', 'blocked_by']
     */
    public static function checkFeature(int $userId, string $featureName): array
    {
        try {
            $url = self::NODE_API_BASE . "/features/check/{$userId}/{$featureName}";

            $context = stream_context_create([
                'http' => [
                    'method' => 'GET',
                    'timeout' => 5,
                    'ignore_errors' => true,
                ]
            ]);

            $response = @file_get_contents($url, false, $context);

            if ($response === false) {
                error_log("FeatureFlagService: API call failed - returning enabled (fail-safe)");
                return ['is_enabled' => true, 'reason' => null, 'blocked_by' => null];
            }

            $data = json_decode($response, true);

            if (!isset($data['success']) || !$data['success']) {
                error_log("FeatureFlagService: API error - returning enabled (fail-safe)");
                return ['is_enabled' => true, 'reason' => null, 'blocked_by' => null];
            }

            $result = [
                'is_enabled' => $data['data']['is_enabled'] ?? true,
                'reason' => $data['data']['reason'] ?? null,
                'blocked_by' => $data['data']['blocked_by'] ?? null,
            ];

            return $result;

        } catch (\Exception $e) {
            return ['is_enabled' => true, 'reason' => null, 'blocked_by' => null];
        }
    }

    // Check if checkout is enabled for user
    public static function checkCheckout(int $userId): array
    {
        return self::checkFeature($userId, 'checkout_enabled');
    }


    public static function checkAuction(int $userId): array
    {
        return self::checkFeature($userId, 'auction_enabled');
    }

        public static function checkChat(int $userId): array
    {
        return self::checkFeature($userId, 'chat_enabled');
    }
}

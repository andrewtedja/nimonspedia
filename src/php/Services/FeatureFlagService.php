<?php

namespace App\Services;

class FeatureFlagService
{
    private const NODE_API_BASE = 'http://node:3000/api/node';

    /**
     * Check if a feature is enabled for a user
     */
    public static function isFeatureEnabled(int $userId, string $featureName): bool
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
                error_log("Feature flag check failed for user {$userId}, feature {$featureName}");
                return true;
            }

            $data = json_decode($response, true);

            if (!isset($data['success']) || !$data['success']) {
                error_log("Feature flag API error: " . ($data['message'] ?? 'Unknown error'));
                return true;
            }

            return $data['data']['is_enabled'] ?? true;

        } catch (\Exception $e) {
            error_log("Feature flag exception: " . $e->getMessage());
            return true;
        }
    }

    /**
     * Check if checkout is enabled for user
     */
    public static function isCheckoutEnabled(int $userId): bool
    {
        return self::isFeatureEnabled($userId, 'checkout_enabled');
    }
}

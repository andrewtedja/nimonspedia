<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\Response;
use App\Core\HTTPStatusCode;
use App\Services\SellerDashboardService;

class SellerDashboardHandler extends AbstractAPIHandler
{
    private SellerDashboardService $dashboardService;

    public function __construct(SellerDashboardService $dashboardService)
    {
        $this->dashboardService = $dashboardService;
    }

    public function handleDashboard(): void
    {
        if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'SELLER') {
            $this->json(HTTPStatusCode::from(401), 'Unauthorized');
            return;
        }

        try {
            $sellerId = $_SESSION['user_id'];
            $data = $this->dashboardService->getDashboardData($sellerId);
            $this->json(HTTPStatusCode::from(200), 'success', $data);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::from(500), $e->getMessage());
        }
    }
}

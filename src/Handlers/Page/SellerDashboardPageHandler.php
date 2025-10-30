<?php

namespace App\Handlers\Page;

use App\Handlers\AbstractPageHandler;
use App\Services\SellerDashboardService;

class SellerDashboardPageHandler extends AbstractPageHandler
{
    private SellerDashboardService $dashboardService;

    public function __construct(SellerDashboardService $dashboardService)
    {
        $this->dashboardService = $dashboardService;
    }

    public function handleDashboard(): void
    {
        try {
            $sellerId = $_SESSION['user_id'];
            $dashboardData = $this->dashboardService->getDashboardData($sellerId);
            
            $this->view('seller/dashboard', [
                'title' => 'Dashboard - Nimonspedia Seller',
                'data' => $dashboardData
            ]);
        } catch (\Exception $e) {
            $this->view('error', [
                'title' => 'Error',
                'message' => $e->getMessage()
            ]);
        }
    }
}
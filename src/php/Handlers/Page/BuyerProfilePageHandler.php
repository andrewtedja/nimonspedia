<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;

class BuyerProfilePageHandler extends AbstractPageHandler
{
    public function handleProfile(Request $request): void
    {
        try {
            $this->view('buyer/profile', [
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }
}
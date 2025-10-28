<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;

class ProductPageHandler extends AbstractPageHandler
{
    public function handleProductDiscovery(Request $request): void
    {
        try {
            $this->view('product-discovery', [
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }

}
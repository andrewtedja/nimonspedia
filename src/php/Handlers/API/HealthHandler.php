<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Request;

class HealthHandler extends AbstractAPIHandler
{
    public function handleCheck(Request $request): void
    {
        $this->json(HTTPStatusCode::OK, "Health OK");
    }
}
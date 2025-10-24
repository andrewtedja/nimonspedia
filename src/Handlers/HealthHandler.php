<?php

namespace App\Handlers;

use App\Core\HTTPStatusCode;
use App\Core\Request;

class HealthHandler extends AbstractHandler
{
    public function check(Request $request): void
    {
        $this->json(HTTPStatusCode::OK, "Health OK");
    }
}
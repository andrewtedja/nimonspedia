<?php

namespace App\Controllers;

use App\Core\Request;

class HealthController extends AbstractController
{
    public function check(Request $request): void
    {
        $this->json("Health OK");
    }
}
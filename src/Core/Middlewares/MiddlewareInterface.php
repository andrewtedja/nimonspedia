<?php

namespace App\Core\Middlewares;

use App\Core\Request;

interface MiddlewareInterface
{
    public function handle(Request $request): void;
}
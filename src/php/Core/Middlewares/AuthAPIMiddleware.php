<?php

namespace App\Core\Middlewares;

use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Core\Response;

class AuthAPIMiddleware implements MiddlewareInterface
{
    public function handle(Request $request): void
    {
        if (!isset($_SESSION['user_id']) || !isset($_SESSION['login']) || $_SESSION['login'] !== true) {
            Response::json(HTTPStatusCode::Unauthorized, 'Unauthorized', null, null);
        }
    }
}

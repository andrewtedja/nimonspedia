<?php

namespace App\Core\Middlewares;

use App\Core\Request;
use App\Core\Response;

class BuyerPageMiddleware implements MiddlewareInterface
{
    public function handle(Request $request): void
    {
        if (!isset($_SESSION['user_id']) ) {
            Response::redirect('/login');
        } 
        if (isset($_SESSION['user_id']) && $_SESSION['role'] !== 'BUYER') {
            Response::redirect('/seller/dashboard');
        }
    }
}
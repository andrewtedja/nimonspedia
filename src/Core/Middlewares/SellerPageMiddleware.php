<?php
namespace App\Core\Middlewares;

use App\Core\Request;
use App\Core\Response;

class SellerPageMiddleware implements MiddlewareInterface
{
    public function handle(Request $request): void
    {
        if (!isset($_SESSION['user_id'])) {
            header('Location: /login');
            exit;
        } 
        if (isset($_SESSION['user_id']) && $_SESSION['role'] !== 'SELLER') {
            header('Location: /');
        }

    }
}


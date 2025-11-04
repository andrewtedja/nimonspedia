<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;

class AuthPageHandler extends AbstractPageHandler
{
    public function handleLogin(Request $request): void
    {
        try {
            if (isset($_SESSION['user_id']) && isset($_SESSION['role']) && $_SESSION['role'] === 'BUYER') {
                header('Location: /?');
            } else if (isset($_SESSION['user_id']) && isset($_SESSION['role']) && $_SESSION['role'] === 'SELLER') {
                header('Location: /seller/dashboard');;
            } else {
                $this->view('auth/login', []);
            }
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }

    public function handleRegister(Request $request): void
    {
        try {
            if (isset($_SESSION['user_id']) && isset($_SESSION['role']) && $_SESSION['role'] === 'BUYER') {
                header('Location: /?');
            } else if (isset($_SESSION['user_id']) && isset($_SESSION['role']) && $_SESSION['role'] === 'SELLER') {
                header('Location: /seller/dashboard');;
            } else {
                $this->view('auth/register', []);
            }
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }
}
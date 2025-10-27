<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;

class AuthPageHandler extends AbstractPageHandler
{
    public function handleLogin(Request $request): void
    {
        try {
            $this->view('auth/login', [
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }

    public function handleRegister(Request $request): void
    {
        try {
            $this->view('auth/register', [
            ]);
        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }
}
<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Services\AuthService;

class AuthHandler extends AbstractAPIHandler
{
    public function __construct(
        private AuthService $authService
    )
    {
        parent::__construct();
    }

    public function handleLogin(Request $request): void
    {
        $email = $request->form("email");
        $password = $request->form("password");
        $isLogin = $this->authService->loginUser($email, $password);
        if ($isLogin) {
            $this->json(HTTPStatusCode::Accepted, "berhasil masuk ke nimonspedia");
        } else {
            $this->json(HTTPStatusCode::BadRequest, "gagal masuk ke nimonspedia");
        }
    }
}
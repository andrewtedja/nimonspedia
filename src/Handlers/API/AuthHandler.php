<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Core\Response;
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

    public function handleRegister(Request $request): void
    {
        $data = [
            'name' => $request->form('username'),
            'email' => $request->form('email'),
            'password' => $request->form('password'),
            'address' => $request->form('address'),
            'role' => $request->form('role'),
            'store-name' => $request->form('store-name'),
            'store-description' => $request->form('store-description') ?? null,
            // 'store-logo' => $_FILES['logo']['tmp_name'] ?? null,
        ];

        $user = $this->authService->registerUser($data);

        if ($user) {
            $this->json(HTTPStatusCode::Accepted, "berhasil daftar ke nimonspedia");
        } else {
            $this->json(HTTPStatusCode::BadRequest, "gagal daftar ke nimonspedia");
        }
    }

    public function logout() : void {
        session_destroy();
        $this->redirect('/login');
    }
}
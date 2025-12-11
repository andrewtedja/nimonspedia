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
        $role = $_SESSION['role'];
        session_regenerate_id(true);
        if ($isLogin) {
            $this->json(HTTPStatusCode::Accepted, "berhasil masuk ke nimonspedia", $role);
        } else {
            $this->json(HTTPStatusCode::BadRequest, "gagal masuk ke nimonspedia");
        }
    }

    public function handleSelf(Request $request): void
    {
        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
            $this->json(HTTPStatusCode::Unauthorized, "tidak ada sesi aktif", null);
            return;
        }
        $user = $this->authService->getSelf($userId);
        if ($user) {
            $this->json(HTTPStatusCode::OK, "berhasil mendapatkan balance", $user);
        } else {
            $this->json(HTTPStatusCode::BadRequest, "gagal mendapatkan balance");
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
        ];

        if ($data['role'] === 'SELLER') {
            if (!isset($_FILES['logo']) || $_FILES['logo']['error'] !== UPLOAD_ERR_OK) {
                $this->json(HTTPStatusCode::BadRequest, "Logo toko wajib diupload untuk seller.");
                return;
            }
        }

        // Logo upload
        if (isset($_FILES['logo']) && $_FILES['logo']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['logo'];
            $ext = pathinfo($file['name'], PATHINFO_EXTENSION);

            $allowedExts = ['jpg', 'jpeg', 'png', 'webp'];
            if (!in_array(strtolower($ext), $allowedExts)) {
                $this->json(HTTPStatusCode::BadRequest, "Hanya boleh upload JPG atau PNG atau WEBP.");
                return;
            }

            // Upload folder: /uploads/store/
            $uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/uploads/store/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }

            $slug = preg_replace('/[^a-z0-9]+/i', '-', strtolower($data['store-name'] ?? 'store'));
            $filename = $slug . '-' . uniqid() . '.' . $ext;
            $filePath = '/uploads/store/' . $filename;

            // Move uploaded file
            if (!move_uploaded_file($file['tmp_name'], $_SERVER['DOCUMENT_ROOT'] . $filePath)) {
                $this->json(HTTPStatusCode::BadRequest, "Gagal upload logo toko.");
                return;
            }

            $data['store-logo'] = $filePath;
        }

        try {
            $user = $this->authService->registerUser($data);
            $_SESSION["user_id"] = $user->user_id;
            $_SESSION["login"] = true;
            $_SESSION["name"] = $user->name;
            $_SESSION["role"] = $user->role;
            session_regenerate_id(true);
            $this->json(HTTPStatusCode::Accepted, "berhasil daftar ke nimonspedia", $user->role);
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::BadRequest, $e->getMessage());
        }
    }


    public function logout() : void {
        session_unset();
        session_destroy();
        session_write_close();

        setcookie(session_name(), '', time() - 3600, '/');
        $this->redirect('/login');
    }
}

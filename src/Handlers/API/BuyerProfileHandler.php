<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Services\AuthService;
use App\Services\UserService;

class BuyerProfileHandler extends AbstractAPIHandler
{
    public function __construct(
        private UserService $userService,
        private AuthService $authService
    )
    {
        parent::__construct();
    }

    public function handleGetBuyerProfile(Request $request): void
    {
        $userId = $_SESSION['user_id'] ?? null;
        $user = $this->userService->getProfile($userId);
        if ($user) {
            $this->json(HTTPStatusCode::OK, "berhasil mendapatkan profil", [
                "email" => $user->email,
                "name" => $user->name,
                "address" => $user->address
            ]);
        } else {
            $this->json(HTTPStatusCode::BadRequest, "gagal masuk ke nimonspedia");
        }
    }

    public function handlePatchBuyerProfileData(Request $request): void
    {
        $userId = $_SESSION['user_id'] ?? null;
        $name = $request->form("name", null);
        $address = $request->form("address", null);


        $user = $this->userService->updateProfile($userId, $name, $address);
        if ($user) {
            $this->json(HTTPStatusCode::OK, "berhasil mengubah data profil");
        } else {
            $this->json(HTTPStatusCode::BadRequest, "gagal menngubah data profil");
        }
    }

    public function handlePatchBuyerProfilePassword(Request $request): void
    {
        $userId = $_SESSION['user_id'] ?? null;

        $old_password = $request->form("old_password", null);
        $new_password = $request->form("new_password", null);

        if (!$old_password || !$new_password) {
            $this->json(HTTPStatusCode::BadRequest, "Gagal menngubah password");
            return;
        }

        try {
            $this->userService->updatePassword($userId, $old_password, $new_password);
            $this->json(HTTPStatusCode::OK, "Berhasil mengubah data profil");
        } catch (\Exception $e) {
            $this->json(HTTPStatusCode::BadRequest, $e->getMessage());
        }
    }
}
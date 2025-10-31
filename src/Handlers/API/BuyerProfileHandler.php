<?php

namespace App\Handlers\API;

use App\Handlers\AbstractAPIHandler;
use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Services\UserService;

class BuyerProfileHandler extends AbstractAPIHandler
{
    public function __construct(
        private UserService $userService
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
}
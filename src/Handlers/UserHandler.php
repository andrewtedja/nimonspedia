<?php

namespace App\Handlers;

use App\Core\HTTPStatusCode;
use App\Core\Request;
use App\Handlers\AbstractHandler;
use App\Services\UserService;

class UserHandler extends AbstractHandler
{

    public function __construct(
        private UserService $userService
    )
    {
        parent::__construct();
    }


    public function getAllUsers(Request $request): void
    {

        try {
            $users = $this->userService->getAllUsers();

            // response pakai json: status 200 (OK), message sukses, data array users
            $this->json(HTTPStatusCode::from(200), "succesfully fetched all users", $users);
        } catch (\Exception $e) {

            // response pakai json: status 500 (internal server error), error message, tanpa data
            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch users: ". $e->getMessage());
        }
    }
}
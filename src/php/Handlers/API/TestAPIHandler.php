<?php

namespace App\Handlers\API;

use App\Core\Request;
use App\Core\HTTPStatusCode;
use App\Handlers\AbstractAPIHandler;
use App\Services\UserService;

class TestAPIHandler extends AbstractAPIHandler
{

    public function __construct(
        private UserService $userService
    )
    {
        parent::__construct();
    }


    public function handleTestAPI(Request $request): void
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

    public function handleTestFormAPI(Request $request): void
    {

        try {
            $this->json(HTTPStatusCode::from(200), "form submitted: ". $request->form("username", 'no username') . " " . $request->form("password", 'no password'));

        } catch (\Exception $e) {

            $this->json(HTTPStatusCode::InternalServerError, "failed to fetch users: ". $e->getMessage());
        }
    }
}
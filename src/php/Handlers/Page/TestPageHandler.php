<?php

namespace App\Handlers\Page;

use App\Core\Request;
use App\Handlers\AbstractPageHandler;
use App\Services\UserService;

class TestPageHandler extends AbstractPageHandler
{

    public function __construct(
        private UserService $userService
    )
    {
        parent::__construct();
    }


    public function handleTest(Request $request): void
    {

        try {
            $users = $this->userService->getAllUsers();

            $this->view('components/navbar', [
                'title' => 'User List',
                'users' => $users
            ]);

        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }

    public function handleTestForm(Request $request): void
    {

        try {
            $this->view('test-form-page', [
            ]);

        } catch (\Exception $e) {
            echo "Error: " . $e->getMessage();
        }
    }
}
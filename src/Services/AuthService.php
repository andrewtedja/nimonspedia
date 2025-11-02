<?php

namespace App\Services;

use App\Repositories\UserRepository;
use App\Models\User;
use App\Repositories\StoreRepository;

class AuthService
{

    public function __construct(
        private UserRepository $userRepository,
        private StoreRepository $storeRepository
    ) {}

    /**
     * Pendaftaran User baru.
     * Logika bisnis: Validasi input, hashing password, membuat Entity, memanggil Repository.
     * @param array $data Data input dari Request.
     * @return User Entity User yang baru dibuat.
     */
    public function registerUser(array $data): User
    {
        if (empty($data['email']) || empty($data['password']) || empty($data['name'])) {
            throw new \InvalidArgumentException("Email, password, dan nama wajib diisi.");
        }
        if ($this->userRepository->findByEmail($data['email'])) {
            throw new \Exception("Email sudah terdaftar. Gunakan email lain.");
        }

        $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);

        $role = strtoupper($data['role'] ?? 'BUYER');

        $user = new User([
            'email' => $data['email'],
            'password' => $hashedPassword,
            'role' => $role,
            'name' => $data['name'],
            'address' => $data['address'] ?? null,
            'balance' => 0,
        ]);

        $userId = $this->userRepository->save($user);
        $user->user_id = $userId;

        if ($role === 'SELLER') {
            $store = [
                'user_id' => $userId,
                'store_name' => $data['store-name'],
                'store_description' => $data['store-description'] ?? null,
                'store_logo_path' => $user->logo ?? null,
                'balance' => 0,
            ];
            $this->storeRepository->create($userId, $data['store-name'], $data['store-description']);
        }

        return $user;
    }

    public function loginUser(string $email, string $password): bool {
        $email = $_POST["email"];
        $password = $_POST["password"];

        $result = $this->userRepository->findByEmail($email);

        if ($result != null) {
            if (password_verify($password, $result->password)) {
                $_SESSION["user_id"] = $result->user_id;
                $_SESSION["login"] = true;
                $_SESSION["name"] = $result->name;
                $_SESSION["role"] = $result->role;

                header("Location: index.php");
                return true;
            } else {
                return false;
            }
        } else {
            return false;
        }
        return true;
    }
}
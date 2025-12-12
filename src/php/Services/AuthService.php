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
        if (
            !strpos($data['email'], '@') ||
            strpos($data['email'], '@') === strlen($data['email']) - 1 ||
            strlen($data['password']) < 8 ||
            !preg_match('/[A-Z]/', $data['password']) ||
            !preg_match('/[a-z]/', $data['password']) ||
            !preg_match('/[0-9]/', $data['password']) ||
            !preg_match('/[\W_]/', $data['password'])
        ) {
            throw new \InvalidArgumentException("Email atau password tidak valid.");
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
            $this->storeRepository->create($userId, $data['store-name'], $data['store-description'] ?? null, $data['store-logo'] ?? null);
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

    public function getSelf(int $id): User {
        return $this->userRepository->findById($id);
    }
}
<?php

namespace App\Services;

use App\Repositories\UserRepository;
use App\Models\User;

class AuthService
{

    public function __construct(
        private UserRepository $userRepository
    ) {}

    /**
     * Pendaftaran User baru.
     * Logika bisnis: Validasi input, hashing password, membuat Entity, memanggil Repository.
     * @param array $data Data input dari Request.
     * @return User Entity User yang baru dibuat.
     */
    public function registerUser(array $data): User
    {
        // 1. Validasi
        if (empty($data['email']) || empty($data['password']) || empty($data['name'])) {
            throw new \InvalidArgumentException("Email, password, dan nama wajib diisi.");
        }
        if ($this->userRepository->findByEmail($data['email'])) {
            throw new \Exception("Email sudah terdaftar. Gunakan email lain.");
        }

        // HASH PASSWORD
        $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);

        $user = new User([
            'email' => $data['email'],
            'password' => $hashedPassword,
            'role' => $data['role'] ?? 'BUYER',
            'name' => $data['name'],
            'address' => $data['address'] ?? null,
            'balance' => 0,
        ]);

        $userId = $this->userRepository->save($user);
        $user->user_id = $userId;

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
<?php

namespace App\Services;

use App\Repositories\UserRepository;
use App\Models\User;

class UserService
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

    public function getAllUsers(): array
    {
        return $this->userRepository->getAllUsers();
    }

    public function getProfile(int $userId): ?User
    {
        return $this->userRepository->findById($userId);
    }

    /**
     * Update nama dan alamat user.
     */
    public function updateProfile(int $userId, string $name, ?string $address): User
    {
        $user = $this->userRepository->findById($userId);

        if (!$user) {
            throw new \Exception("User tidak ditemukan.");
        }

        $user->name = $name ?? $user->name;
        $user->address = $address ?? $user->address;

        $this->userRepository->update($user);

        return $user;
    }

    public function updatePassword(int $userId, string $old_password, ?string $new_password): void
    {
        $user = $this->userRepository->findById($userId);

        if (!$user) {
            throw new \Exception("User tidak ditemukan.");
        }

        if (!$new_password) {
            throw new \Exception("Password baru tidak valid.");
        }

        if(!password_verify($old_password, $user->password)) {
            throw new \Exception("Password lama tidak match.");
        }

        $user->password = password_hash($new_password, PASSWORD_DEFAULT);

        $this->userRepository->update($user);

    }

    public function addBalance(int $userId, int $value): bool
    {
        $user = $this->userRepository->findById($userId);

        if (!$user) {
            throw new \Exception("User tidak ditemukan.");
        }

        $user->balance += $value;

        return $this->userRepository->update($user);

    }
}
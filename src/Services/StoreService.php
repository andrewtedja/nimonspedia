<?php

namespace App\Services;

use App\Models\Store;
use App\Repositories\StoreRepository;

class StoreService
{
    public function __construct(
        private StoreRepository $storeRepository
    ) {}

    public function getStoreByUserID(int $userId): ?Store
    {
        $store = $this->storeRepository->findByUserId($userId);

        return $store;
    }

    public function getStoreByID(int $storeId): ?Store
    {
        $store = $this->storeRepository->findById($storeId);

        return $store;
    }

    // for seller dboard

    public function updateStore(int $userId, string $name, string $desc, ?array $file = null): void
    {
        $store = $this->storeRepository->findByUserId($userId);
        if (!$store) {
            throw new \Exception("Store not found for this user.");
        }

        $storeId = $store->store_id;
        $logoPath = $store->store_logo_path; // default keep old logo

        // Handle file upload
        if ($file && $file['error'] === UPLOAD_ERR_OK) {
            $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            $allowed = ['png', 'jpg', 'jpeg', 'webp'];

            if (!in_array($ext, $allowed)) {
                throw new \Exception("Invalid file type (allowed: png, jpg, jpeg, webp)");
            }

            if ($file['size'] > 2 * 1024 * 1024) {
                throw new \Exception("File too large (max 2MB)");
            }

            // foldernya: public/uploads/store/
            $relativeDir = '/uploads/store/';
            $targetDir = $_SERVER['DOCUMENT_ROOT'] . $relativeDir;

            if (!is_dir($targetDir)) {
                mkdir($targetDir, 0777, true);
            }

            $fileName = 'store_' . $storeId . '_' . time() . '.' . $ext;
            $targetPath = $targetDir . $fileName;

            // Delete old logo if exists
            if ($logoPath && file_exists($_SERVER['DOCUMENT_ROOT'] . $logoPath)) {
                unlink($_SERVER['DOCUMENT_ROOT'] . $logoPath);
            }

            if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
                throw new \Exception("Failed to upload file.");
            }

            // Save relative path for DB
            $logoPath = $relativeDir . $fileName;
        }

        $store->store_name = $name;
        $store->store_description = $desc;
        $store->store_logo_path = $logoPath;

        // $this->storeRepository->update($storeId, [
        //     'store_name'        => $name,
        //     'store_description' => $desc,
        //     'store_logo_path'   => $logoPath,
        // ]);

        $this->storeRepository->update($store);
    }

}
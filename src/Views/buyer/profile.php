<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Halaman profile management buyer Nimonspedia">
    <title><?= htmlspecialchars($title ?? 'Buyer - Profile') ?></title>
    <link rel="stylesheet" href="/style/toast.css">
    <link rel="stylesheet" href="/style/navbar.css">
    <link rel="stylesheet" href="/style/product-detail.css">
    <link rel="stylesheet" href="/style/checkout.css">
    <link rel="stylesheet" href="/style/profile.css">
</head>

<body>
    <?php include __DIR__ . '/../components/navbar.php'; ?>

    <div class="profile-page">
        <h2>Manajemen Profil</h2>

        <div id="profile-loading" class="loading-state">
            <div class="loader-spinner"></div>
            <p>Memuat data profil...</p>
        </div>

        <div id="profile-content" class="profile-content">

            <section class="profile-section" id="info-section">
                <h3>Informasi Dasar</h3>
                <form id="info-form">
                    <div class="form-group">
                        <label for="name">Nama Lengkap</label>
                        <input type="text" id="name" name="name" value="" required>
                        <p class="error-text" id="error-name"></p>
                    </div>

                    <div class="form-group">
                        <label for="email">Email (ID Login)</label>
                        <input type="email" id="email" name="email" value="" readonly class="readonly-input">
                    </div>

                    <div class="form-group">
                        <label for="address">Alamat</label>
                        <textarea id="address" name="address" rows="3" required></textarea>
                        <p class="error-text" id="error-address"></p>
                    </div>

                    <button aria-label="Simpan perubahan info" class="submit-button" type="button" id="save-info-btn" class="btn btn-primary" onclick="openConfirmationModal('info')">
                        Simpan Perubahan Info
                    </button>
                </form>
            </section>

            <hr>

            <section class="profile-section" id="password-section">
                <h3>Ubah Password</h3>
                <form id="password-form">
                    <div class="form-group">
                        <label for="old_password">Password Lama</label>
                        <div class="password-input-group">
                            <input type="password" id="old_password" name="old_password" required>
                            <span class="password-toggle" onclick="togglePasswordVisibility('old_password')">
                                <img class="eye-icon" src="assets/eye-password-show-svgrepo-com.svg" alt="Show Password" />
                            </span>
                        </div>
                        <p class="error-text" id="error-old_password"></p>
                    </div>

                    <div class="form-group">
                        <label for="new_password">Password Baru</label>
                        <div class="password-input-group">
                            <input type="password" id="new_password" name="new_password" required>
                            <span class="password-toggle" onclick="togglePasswordVisibility('new_password')">
                                <img class="eye-icon" src="assets/eye-password-show-svgrepo-com.svg" alt="Show Password" />
                            </span>
                        </div>
                        <p class="error-text" id="error-new_password"></p>
                    </div>

                    <div class="form-group">
                        <label for="confirm_password">Konfirmasi Password Baru</label>
                        <div class="password-input-group">
                            <input type="password" id="confirm_password" name="confirm_password" required>
                            <span class="password-toggle" onclick="togglePasswordVisibility('confirm_password')">
                                <img class="eye-icon" src="assets/eye-password-show-svgrepo-com.svg" alt="Show Password" />
                            </span>
                        </div>
                        <p class="error-text" id="error-confirm_password"></p>
                    </div>

                    <button aria-label="Ubah password" class="submit-button" type="button" id="save-password-btn" class="btn btn-warning" onclick="openConfirmationModal('password')">
                        Ubah Password
                    </button>
                </form>
            </section>
        </div>
    </div>

    <div id="confirmation-modal" class="modal-overlay">
        <div class="modal-content">
            <h4>Konfirmasi Perubahan</h4>
            <p id="modal-message">Apakah Anda yakin ingin menyimpan perubahan?</p>
            <div class="modal-actions">
                <button aria-label="Modal batal" class="cancel btn btn-secondary" onclick="closeConfirmationModal()">Batal</button>
                <button aria-label="Modal ya" id="modal-confirm-btn" class="accept btn btn-primary">Ya, Simpan</button>
            </div>
        </div>
    </div>

    <script src="/script/toast.js"></script>
    <script src="/script/profile.js"></script>
</body>

</html>
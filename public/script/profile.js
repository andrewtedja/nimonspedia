document.addEventListener('DOMContentLoaded', () => {
    fetchProfileData();
});

let currentFormType = null; // Menentukan form mana yang dikonfirmasi (info/password)

// --- Utility Functions (Asumsi formatRupiah, showToast ada) ---

function formatRupiah(number) {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(number);
}

function showToast(message, type = 'success') {
    // [Implementation omitted for brevity, assume global showToast is available]
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('show'); }, 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// --- Toggle Password Visibility ---
window.togglePasswordVisibility = function(fieldId) {
    const input = document.getElementById(fieldId);
    if (input.type === "password") {
        input.type = "text";
    } else {
        input.type = "password";
    }
};

// --- Modal Functions ---

window.openConfirmationModal = function(type) {
    currentFormType = type;
    document.getElementById('modal-message').textContent =
        type === 'info' ? "Apakah Anda yakin ingin menyimpan perubahan informasi profil (Nama/Alamat)?" :
                          "Anda akan mengubah password. Lanjutkan?";

    document.getElementById('confirmation-modal').style.display = 'flex';
};

window.closeConfirmationModal = function() {
    document.getElementById('confirmation-modal').style.display = 'none';
    currentFormType = null;
};

// Event listener untuk tombol konfirmasi di modal
document.getElementById('modal-confirm-btn').addEventListener('click', () => {
    if (currentFormType === 'info') {
        processInfoUpdate();
    } else if (currentFormType === 'password') {
        processPasswordUpdate();
    }
});


// --- Validation (Client-Side) ---

function validatePasswordInput(data) {
    const errors = {};
    const pass = data.new_password;
    const oldPass = data.old_password;
    const confirmPass = data.confirm_password;

    // Clear previous errors
    document.querySelectorAll('.error-text').forEach(el => el.textContent = '');

    if (!oldPass) { errors.old_password = "Password lama wajib diisi."; }
    if (!pass) { errors.new_password = "Password baru wajib diisi."; }
    if (!confirmPass) { errors.confirm_password = "Konfirmasi password wajib diisi."; }

    if (pass && pass.length < 8) { errors.new_password = "Minimal 8 karakter."; }
    if (pass && !/[A-Z]/.test(pass)) { errors.new_password = "Harus mengandung huruf besar."; }
    if (pass && !/[a-z]/.test(pass)) { errors.new_password = "Harus mengandung huruf kecil."; }
    if (pass && !/[0-9]/.test(pass)) { errors.new_password = "Harus mengandung angka."; }
    if (pass && !/[^a-zA-Z0-9\s]/.test(pass)) { errors.new_password = "Harus mengandung simbol."; }

    if (pass && confirmPass && pass !== confirmPass) {
        errors.confirm_password = "Password baru tidak cocok.";
    }

    if (Object.keys(errors).length > 0) {
        for (const field in errors) {
            document.getElementById(`error-${field}`).textContent = errors[field];
        }
        return false;
    }
    return true;
}

// --- API Calls ---

function fetchProfileData() {
    const loading = document.getElementById('profile-loading');
    const content = document.getElementById('profile-content');
    loading.style.display = 'block';
    content.style.display = 'none';

    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/profile', true);

    xhr.onload = function() {
        loading.style.display = 'none';

        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            if (data.data) {
                // Isi form dengan data yang diambil
                document.getElementById('name').value = data.data.name;
                document.getElementById('email').value = data.data.email;
                document.getElementById('address').value = data.data.address || '';
                content.style.display = 'block';
            }
        } else {
            showToast('Gagal memuat data profil. Silakan coba lagi.', 'error');
        }
    };
    xhr.onerror = function() {
        loading.style.display = 'none';
        showToast('Kesalahan koneksi jaringan.', 'error');
    };
    xhr.send();
}

// --- Process Update Info ---
function processInfoUpdate() {
    closeConfirmationModal();

    const btn = document.getElementById('save-info-btn');
    btn.disabled = true;
    btn.classList.add('loading-indicator');

    const name = document.getElementById('name').value;
    const address = document.getElementById('address').value;

    const xhr = new XMLHttpRequest();
    xhr.open('PATCH', '/api/profile/data', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onload = function() {
        btn.disabled = false;
        btn.classList.remove('loading-indicator');

        const result = JSON.parse(xhr.responseText);

        if (xhr.status === 200) {
            showToast('Profil berhasil diperbarui!', 'success');
        } else {
            // Tampilkan error validasi dari server
            showToast(result.message || 'Gagal menyimpan perubahan.', 'error');
            // Jika ada error spesifik, tampilkan di bawah field (contoh: error name)
            if (result.errors) {
                document.getElementById('error-name').textContent = result.errors.name || '';
                document.getElementById('error-address').textContent = result.errors.address || '';
            }
        }
    };
    xhr.onerror = function() {
        btn.disabled = false;
        btn.classList.remove('loading-indicator');
        showToast('Kesalahan koneksi saat menyimpan info.', 'error');
    };

    // Kirim data yang sudah di-sanitize di Client (Sanitasi akhir di Server)
    xhr.send(JSON.stringify({ name: name, address: address }));
}

// --- Process Update Password ---
function processPasswordUpdate() {
    const oldPass = document.getElementById('old_password').value;
    const newPass = document.getElementById('new_password').value;
    const confirmPass = document.getElementById('confirm_password').value;

    // 1. Client-Side Validation
    if (!validatePasswordInput({ old_password: oldPass, new_password: newPass, confirm_password: confirmPass })) {
        closeConfirmationModal();
        return;
    }

    closeConfirmationModal();

    const btn = document.getElementById('save-password-btn');
    btn.disabled = true;
    btn.classList.add('loading-indicator');

    const xhr = new XMLHttpRequest();
    xhr.open('PATCH', '/api/profile/password', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onload = function() {
        btn.disabled = false;
        btn.classList.remove('loading-indicator');

        const result = JSON.parse(xhr.responseText);

        if (xhr.status === 200) {
            showToast('Password berhasil diubah. Anda harus login ulang.', 'success');
            // Opsional: Redirect ke halaman login setelah ganti password
            setTimeout(() => window.location.href = '/logout', 1500);
        } else {
            showToast(result.message || 'Gagal mengubah password.', 'error');
            // Tampilkan error khusus jika password lama salah
            if (result.errors && result.errors.old_password) {
                document.getElementById('error-old_password').textContent = result.errors.old_password;
            }
        }
    };
    xhr.onerror = function() {
        btn.disabled = false;
        btn.classList.remove('loading-indicator');
        showToast('Kesalahan koneksi saat mengubah password.', 'error');
    };

    xhr.send(JSON.stringify({
        old_password: oldPass,
        new_password: newPass
    }));
}
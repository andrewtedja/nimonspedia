function showPassword() {
	const togglePassword = document.querySelectorAll(".toggle-password");

	togglePassword.forEach((btn) => {
		const passwordInput = btn.previousElementSibling;
		const eyeIcon = btn.querySelector("img");

		btn.addEventListener("click", () => {
			const isPassword = passwordInput.type === "password";
			if (isPassword) {
				passwordInput.type = "text";
				eyeIcon.src = "../assets/eye-password-hide-svgrepo-com.svg";
			} else {
				passwordInput.type = "password";
				eyeIcon.src = "../assets/eye-password-show-svgrepo-com.svg";
			}
		});
	});
}

function showSellerForm() {
	const allElementsHidden = document.querySelectorAll(".hidden");
	const clickedPembeli = document.getElementById("pembeli");
	const clickedPenjual = document.getElementById("penjual");

	const toggleHiddenClass = (action) => {
		allElementsHidden.forEach((element) => {
			if (action === "add") {
				element.classList.add("hidden");
			} else if (action === "remove") {
				element.classList.remove("hidden");
			}
		});
	};

	clickedPembeli.addEventListener("change", () => {
		if (clickedPembeli.checked) {
			toggleHiddenClass("add");
		}
	});

	if (clickedPenjual) {
		clickedPenjual.addEventListener("change", () => {
			if (clickedPenjual.checked) {
				toggleHiddenClass("remove");
			}
		});
	}
}

function validateEmail() {
	const emailInput = document.querySelector('input[name="email"]');
	const errorText = document.getElementById("error-email");

	if (!emailInput || !errorText) return true;

	errorText.textContent = "";
	const email = emailInput.value.trim();

	if (!email) {
		errorText.textContent = "Email wajib diisi.";
		return false;
	}

	if (/\s/.test(email)) {
		errorText.textContent = "Email tidak boleh mengandung spasi.";
		return false;
	}

	const atCount = (email.match(/@/g) || []).length;
	if (atCount !== 1) {
		errorText.textContent = "Email harus mengandung '@'.";
		return false;
	}

	const [beforeAt, afterAt] = email.split("@");
	if (!beforeAt || beforeAt.length === 0) {
		errorText.textContent = "Email harus memiliki karakter sebelum '@'.";
		return false;
	}

	if (!afterAt || afterAt.length === 0) {
		errorText.textContent = "Email harus memiliki karakter setelah '@'.";
		return false;
	}

	if (/@/.test(afterAt)) {
		errorText.textContent =
			"Email tidak boleh memiliki lebih dari satu '@'.";
		return false;
	}

	return true;
}

function validatePassword() {
	const passInput = document.querySelector('input[name="password"]');
	const errorText = document.getElementById("error-password");

	errorText.textContent = "";
	const pass = passInput.value.trim();

	if (!pass) {
		errorText.textContent = "Password wajib diisi.";
		return false;
	} else if (pass.length < 8) {
		errorText.textContent = "Minimal 8 karakter.";
		return false;
	} else if (!/[A-Z]/.test(pass)) {
		errorText.textContent = "Harus mengandung huruf besar.";
		return false;
	} else if (!/[a-z]/.test(pass)) {
		errorText.textContent = "Harus mengandung huruf kecil.";
		return false;
	} else if (!/[0-9]/.test(pass)) {
		errorText.textContent = "Harus mengandung angka.";
		return false;
	} else if (!/[^a-zA-Z0-9\s]/.test(pass)) {
		errorText.textContent = "Harus mengandung simbol.";
		return false;
	}

	return true;
}

function validateName() {
	const nameInput = document.querySelector('input[name="username"]');
	const errorText = document.getElementById("error-name");

	errorText.textContent = "";
	const name = nameInput.value.trim();

	if (!name) {
		errorText.textContent = "Nama wajib diisi.";
		return false;
	}

	return true;
}

function validateConfirmPassword() {
	const passInput = document.querySelector('input[name="password"]');
	const confirmInput = document.querySelector(
		'input[name="password-confirm"]'
	);
	const errorText = document.getElementById("error-password-confirm");

	if (!confirmInput || !errorText) return true;

	errorText.textContent = "";
	const pass = passInput.value.trim();
	const confirmPass = confirmInput.value.trim();

	if (!confirmPass) {
		errorText.textContent = "Konfirmasi password wajib diisi.";
		return false;
	}

	if (pass !== confirmPass) {
		errorText.textContent = "Password dan konfirmasi tidak cocok.";
		return false;
	}

	return true;
}

function validateAddress() {
	const addressInput = document.querySelector('input[name="address"]');
	const errorText = document.getElementById("error-address");

	if (!addressInput || !errorText) return true;

	errorText.textContent = "";
	const address = addressInput.value.trim();

	if (!address) {
		errorText.textContent = "Alamat wajib diisi.";
		return false;
	}

	return true;
}

function validateStoreName() {
	const storeInput = document.querySelector('input[name="store-name"]');
	const errorText = document.getElementById("error-store-name");

	if (!storeInput || !errorText) return true;

	errorText.textContent = "";
	const storeName = storeInput.value.trim();

	if (!storeName) {
		errorText.textContent = "Nama toko wajib diisi.";
		return false;
	}
	return true;
}

function validateStoreDescription() {
	const editor = document.querySelector("#editor .ql-editor");
	const errorText = document.getElementById("error-store-desc");

	if (!editor || !errorText) return true;

	errorText.textContent = "";
	const desc = editor.innerText.trim();

	if (!desc) {
		errorText.textContent = "Deskripsi toko wajib diisi.";
		return false;
	}
	return true;
}

function validateLogo() {
	const logoInput = document.querySelector('input[name="logo"]');
	const errorText = document.getElementById("error-logo");

	if (!logoInput || !errorText) return true;

	errorText.textContent = "";
	if (!logoInput.files || logoInput.files.length === 0) {
		errorText.textContent = "Logo wajib ada.";
		return false;
	}
	const file = logoInput.files[0];

	// Validate file type
	const allowedTypes = ["image/png", "image/jpeg"];
	if (!allowedTypes.includes(file.type)) {
		errorText.textContent = "Logo harus berupa file JPG atau PNG.";
		return false;
	}

	// Validate file size (max 2MB)
	if (file.size > 2 * 1024 * 1024) {
		errorText.textContent = "Ukuran file maksimal 2MB.";
		return false;
	}
	return true;
}

function redirectLogin() {
	document.getElementById('loginForm').addEventListener('submit', function (e) {
	e.preventDefault();

	const form = document.getElementById('loginForm');
	const formData = new FormData(form);

	const xhr = new XMLHttpRequest();
	xhr.open('POST', '/api/auth/login', true);

	xhr.onload = function () {
		if (xhr.readyState === XMLHttpRequest.DONE) {
		if (xhr.status === 202) {
			const response = JSON.parse(xhr.responseText);
			if (response.message === "berhasil masuk ke nimonspedia" && response.data === "SELLER") {
				window.location.href = '/seller/dashboard';
			} else {
				window.location.href = '/';
			}
		} else {
			showToast('Login gagal! Periksa email atau password.', "error");
		}
		}
	};

	xhr.send(formData);
	});
}

function redirectregister() {
	document.getElementById('registerForm').addEventListener('submit', function (e) {
	e.preventDefault();

	const form = document.getElementById('registerForm');
	const formData = new FormData(form);

	const xhr = new XMLHttpRequest();
	xhr.open('POST', '/api/auth/register', true);

	xhr.onload = function () {
		if (xhr.readyState === XMLHttpRequest.DONE) {
		if (xhr.status === 202) {
			const response = JSON.parse(xhr.responseText);
			if (response.message === "berhasil daftar ke nimonspedia" && response.data.role === 'SELLER') {
				window.location.href = '/seller/dashboard';
			} else {
				window.location.href = '/';
			}
		} else {
			showToast('Daftar gagal!', "error");
		}
		}
	};

	xhr.send(formData);
	});
}

function loginValidation() {
	showPassword();

	const loginForm = document.getElementById("loginForm");
	let submitting = false;

	loginForm.addEventListener("submit", function (e) {
		if (submitting) return;

		e.preventDefault();

		const emailValid = validateEmail();
		const passwordValid = validatePassword();
		if (!emailValid || !passwordValid) {
			return;
		}

		if (submitting) return;
		submitting = true;
	});
}

function registerValidation() {
	showPassword();

	const registerForm = document.getElementById("registerForm");
	let submitting = false;

	registerForm.addEventListener("submit", function (e) {
		if (submitting) return;
		e.preventDefault();

		const roleSelect = document.querySelector(
			'input[name="role"]:checked'
		).value;

		const nameValid = validateName();
		const emailValid = validateEmail();
		const passwordValid = validatePassword();
		const confirmValid = validateConfirmPassword();
		const addressValid = validateAddress();

		if (roleSelect === "BUYER") {
			if (
				!nameValid ||
				!emailValid ||
				!passwordValid ||
				!confirmValid ||
				!addressValid
			) {
				return;
			}
		}

		if (roleSelect === "SELLER") {
			const storeValid = validateStoreName();
			const descValid = validateStoreDescription();
			const logoValid = validateLogo();
			if (
				!nameValid ||
				!emailValid ||
				!passwordValid ||
				!confirmValid ||
				!addressValid ||
				!storeValid ||
				!descValid ||
				!logoValid
			) {
				return;
			}
		}

		submitting = true;
	});
}

// quill + dom laoad
document.addEventListener("DOMContentLoaded", () => {
	const editorContainer = document.querySelector("#editor");
	if (editorContainer) {
		const quill = new Quill("#editor", { theme: "snow" });

		// Add hidden input for description
		const form = document.getElementById("registerForm");
		const hiddenInput = document.createElement("input");
		hiddenInput.type = "hidden";
		hiddenInput.name = "store-description";
		form.appendChild(hiddenInput);

		// On submit, set Quill content to hidden input
		form.addEventListener("submit", () => {
			hiddenInput.value = quill.root.innerHTML;
		});
	}

	// Init
	showSellerForm();
	registerValidation();
	redirectregister();

	// Optional live logo validation
	const logoInput = document.querySelector('input[name="logo"]');
	if (logoInput) logoInput.addEventListener("change", validateLogo);
});

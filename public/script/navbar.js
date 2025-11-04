document.addEventListener("DOMContentLoaded", () => {
	const profileBtn = document.getElementById("profileBtn");
	const dropdown = document.getElementById("profileDropdown");
	const openModal = document.getElementById("profileBalance");
	const closeModal = document.getElementById("closeModal");
	const modal = document.getElementById("topupModal");
	const confirmBtn = document.getElementById("confirmTopup");
	const navbarBrand = document.getElementById("navbarBrand");

	// Handle

	// Handle nav links/profile btn
	const navbarCenter = document.getElementById("navbarCenter");
	const navLinks = navbarCenter
		? navbarCenter.querySelectorAll(".nav-link")
		: [];
	const isSeller = navLinks.length > 0;

	if (isSeller && profileBtn) {
		profileBtn.classList.add("seller");
	} else {
		profileBtn.classList.remove("seller");
	}

	if (isSeller) {
		navbarBrand.innerText = "Nimonspedia Seller";
	}

	if (!profileBtn || !dropdown) return;

	profileBtn.addEventListener("click", (e) => {
		e.stopPropagation();
		dropdown.classList.toggle("hidden");
	});

	document.addEventListener("click", (e) => {
		if (!dropdown.contains(e.target)) {
			dropdown.classList.add("hidden");
		}
	});

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") {
			dropdown.classList.add("hidden");
		}
	});

	if (openModal) {
		openModal.onclick = () => {
			modal.style.display = "flex";
		};
	}
	if (closeModal) {
		closeModal.onclick = () => {
			modal.style.display = "none";
		};
	}

	window.onclick = (event) => {
		if (event.target === modal) {
			modal.style.display = "none";
		}
	};

	if (confirmBtn) {
		confirmBtn.onclick = function () {
			const amount = document.getElementById("amount").value;

			if (!amount || amount < 1000) {
				showToast("Masukkan nominal minimal Rp1.000,00", "error");
				return;
			}

			const xhr = new XMLHttpRequest();
			xhr.open("POST", "/api/profile/balance", true);
			xhr.setRequestHeader(
				"Content-Type",
				"application/json;charset=UTF-8"
			);

			xhr.onload = function () {
				if (xhr.status === 200) {
					showToast("Top up berhasil!");
					modal.style.display = "none";

					fetchUserBalance();
				} else {
					showToast("Gagal melakukan top up.", "error");
				}
			};

			xhr.onerror = function () {
				showToast("Terjadi kesalahan jaringan.", "error");
			};

			xhr.send(JSON.stringify({ value: parseInt(amount) }));
		};
	}

	fetchUserBalance();
	fetchCart();
});

function fetchUserBalance() {
	const xhr = new XMLHttpRequest();

	const profileBalance = document.getElementById("profileBalance");
	const storeBalance = document.getElementById("storeBalance");

	if (storeBalance) {
		xhr.open("GET", "/api/seller/store/balance", true);
		storeBalance.innerText = "Balance: Rp -";
		console.log("ahahah");

		xhr.onload = function () {
			if (xhr.status === 200) {
				try {
					const data = JSON.parse(xhr.responseText);
					if (data.data) {
						storeBalance.innerText =
							"Balance: " + formatRupiah(data.data.balance);
					} else {
					}
				} catch (e) {
					showToast("Gagal mendapatkan data store balance.", "error");
				}
			} else {
				const errorData = JSON.parse(xhr.responseText);
				showToast(errorData.message, "error");
			}
		};
		xhr.onerror = function () {
			showToast("Kesalahan koneksi jaringan.", "error");
		};
		xhr.send();
	} else if (profileBalance) {
		xhr.open("GET", "/api/profile/balance", true);
		profileBalance.innerText = "Rp -";

		xhr.onload = function () {
			if (xhr.status === 200) {
				try {
					const data = JSON.parse(xhr.responseText);
					if (data.data) {
						profileBalance.innerText = formatRupiah(
							data.data.balance
						);
					} else {
					}
				} catch (e) {
					showToast("Gagal mendapatkan data balance.", "error");
				}
			} else {
				const errorData = JSON.parse(xhr.responseText);
				showToast(errorData.message, "error");
			}
		};
		xhr.onerror = function () {
			showToast("Kesalahan koneksi jaringan.", "error");
		};
		xhr.send();
	}
}

function formatRupiah(number) {
	return "Rp " + new Intl.NumberFormat("id-ID").format(number);
}

function fetchCart() {
	const cartBadge = document.getElementById("cartBadge");

	if (!cartBadge) return;

	const xhr = new XMLHttpRequest();
	xhr.open("GET", "/api/profile/cart", true);

	xhr.onload = function () {
		if (xhr.status === 200) {
			try {
				const data = JSON.parse(xhr.responseText);
				if (data.data) {
					let cartItems = data.data.cart_items;
					cartBadge.innerText = cartItems;
					if (cartItems > 0) {
						cartBadge.classList = "cart-badge active";
					} else {
						cartBadge.classList = "cart-badge";
					}
				} else {
				}
			} catch (e) {
				showToast("Gagal mendapatkan data cart items.", "error");
			}
		} else {
			const errorData = JSON.parse(xhr.responseText);
			showToast(errorData.message, "error");
		}
	};
	xhr.onerror = function () {
		showToast("Kesalahan koneksi jaringan.", "error");
	};
	xhr.send();
}

function formatRupiah(number) {
	return "Rp " + new Intl.NumberFormat("id-ID").format(number);
}

function handleLogout() {
	const xhr = new XMLHttpRequest();
	xhr.open("POST", "/api/auth/logout", true);

	const profileBalance = document.getElementById("profileBalance");
	if (profileBalance) {
		profileBalance.innerText = "Rp -";
	}

	xhr.onload = function () {
		if (xhr.status === 200) {
			window.location.href = "/";
		} else {
			const errorData = JSON.parse(xhr.responseText);
			showToast(errorData.message, "error");
		}
	};
	xhr.onerror = function () {
		showToast("Kesalahan koneksi jaringan.", "error");
	};
	xhr.send();

	return false;
}

// ================== For Hamburger Menu Nav ===================
const hamburgerBtn = document.getElementById("hamburgerBtn");
const navbarCenter = document.getElementById("navbarCenter");

const overlay = document.createElement("div");
overlay.className = "navbar-overlay";
document.querySelector(".navbar").appendChild(overlay);

function toggleMenu() {
	hamburgerBtn.classList.toggle("active");
	navbarCenter.classList.toggle("active");
	overlay.classList.toggle("active");

	// Prevent body scroll when menu is open
	if (navbarCenter.classList.contains("active")) {
		document.body.style.overflow = "hidden";
	} else {
		document.body.style.overflow = "";
	}
}

if (hamburgerBtn) {
	hamburgerBtn.addEventListener("click", toggleMenu);
}

overlay.addEventListener("click", toggleMenu);

const navLinks = navbarCenter.querySelectorAll(".nav-link");
navLinks.forEach((link) => {
	link.addEventListener("click", () => {
		if (navbarCenter.classList.contains("active")) {
			toggleMenu();
		}
	});
});

// Close menu on window resize if screen becomes larger
window.addEventListener("resize", () => {
	if (window.innerWidth > 768 && navbarCenter.classList.contains("active")) {
		toggleMenu();
	}
});

// Close menu on ESC key press
document.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && navbarCenter.classList.contains("active")) {
		toggleMenu();
	}
});

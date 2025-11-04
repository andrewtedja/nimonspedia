// Delete Product
document.addEventListener("DOMContentLoaded", function () {
	const deleteButtons = document.querySelectorAll(".delete-btn");

	deleteButtons.forEach((btn) => {
		btn.addEventListener("click", function () {
			const row = btn.closest("tr");
			const productId = row.dataset.id;

			const modal = document.getElementById("confirmModal");
			modal.classList.remove("hidden");

			const btnYes = document.getElementById("confirmYes");
			const btnNo = document.getElementById("confirmNo");

			btnYes.onclick = null;
			btnNo.onclick = null;

			btnYes.onclick = function () {
				modal.classList.add("hidden");
				btn.textContent = "Loading...";
				btn.classList.add("disabled");

				const xhr = new XMLHttpRequest();

				xhr.open("DELETE", "/api/seller/products/" + productId, true);
				xhr.onload = function () {
					// reload otomatis
					if (xhr.status === 200) {
						row.remove();
						showToast("Produk berhasil dihapus!", "success");
						setTimeout(() => window.location.reload(), 1000);
					} else {
						showToast("Gagal menghapus produk.", "error");
						btn.textContent = "Delete";
						btn.classList.remove("disabled");
					}
				};
				xhr.send();
				btn.classList.add("disabled");
			};

			btnNo.onclick = function () {
				modal.classList.add("hidden");
			};
		});
	});
});

// Debouncing Search
const searchInput = document.getElementById("searchInput");
let debounceTimer;

searchInput.addEventListener("input", () => {
	clearTimeout(debounceTimer);

	debounceTimer = setTimeout(() => {
		const search = searchInput.value.trim();
		const category = document.getElementById("category_id").value;

		const params = new URLSearchParams();
		if (search) params.set("search", search);
		if (category) params.set("category_id", category);

		window.location.href = "/seller/products?" + params.toString();
	}, 400); // 400ms debounce
});

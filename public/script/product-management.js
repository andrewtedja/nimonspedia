document.addEventListener("DOMContentLoaded", function () {
	const deleteButtons = document.querySelectorAll(".delete-btn");

	deleteButtons.forEach((btn) => {
		btn.addEventListener("click", function () {
			const row = btn.closest("tr");
			const productId = row.dataset.id;

			if (confirm("Apakah anda yakin ingin menghapus produk ini?")) {
				const xhr = new XMLHttpRequest();
				xhr.open("DELETE", "/api/seller/products/" + productId, true);
				xhr.onload = function () {
					if (xhr.status === 200) {
						alert("Product deleted successfully");
						window.location.reload();
					} else {
						alert("Failed to delete product");
					}
				};
				xhr.send();
			}
		});
	});
});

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

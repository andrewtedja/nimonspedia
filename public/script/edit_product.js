document.addEventListener("DOMContentLoaded", () => {
	const quill = new Quill("#editor", {
		theme: "snow",
		placeholder: "Tulis deskripsi produk di sini... (max 2000 karakter)"
	});

	const form = document.getElementById("editProductForm");
	const submitBtn = form.querySelector(".btn-primary");
	const fileInput = form.querySelector('input[name="main_image_path"]');
	const uploadArea = document.querySelector(".image-upload-area");
	const uploadContent = uploadArea.querySelector(".image-upload-content");
	const modal = document.getElementById("confirmModal");
	const confirmYes = document.getElementById("confirmYes");
	const confirmNo = document.getElementById("confirmNo");

	fileInput.addEventListener("change", (e) => {
		const file = e.target.files[0];
		if (!file) return;

		if (!file.type.startsWith("image/")) {
			showToast("File harus berupa gambar!", "error");
			e.target.value = "";
			return;
		}

		if (file.size > 2 * 1024 * 1024) {
			showToast("Ukuran maksimal 2MB!", "error");
			e.target.value = "";
			return;
		}

		const reader = new FileReader();
		reader.onload = (ev) => {
			let previewImg = uploadArea.querySelector(".preview-image");
			let previewText = uploadArea.querySelector(".preview-text");

			if (!previewImg) {
				previewImg = document.createElement("img");
				previewImg.className = "preview-image";
				previewImg.alt = "Preview";

				previewText = document.createElement("p");
				previewText.className = "preview-text";
				previewText.textContent = "Klik untuk ganti foto";

				uploadArea.innerHTML = "";
				uploadArea.appendChild(previewImg);
				uploadArea.appendChild(previewText);
			}

			previewImg.src = ev.target.result;
		};
		reader.readAsDataURL(file);
	});

	uploadArea.addEventListener("click", (e) => {
		if (!e.target.classList.contains("preview-image")) {
			fileInput.click();
		}
	});

	form.addEventListener("submit", (e) => {
		e.preventDefault();
		modal.classList.remove("hidden");
	});

	confirmYes.addEventListener("click", () => {
		modal.classList.add("hidden");
		submitForm();
	});

	confirmNo.addEventListener("click", () => {
		modal.classList.add("hidden");
	});

	function submitForm() {
		document.getElementById("descInput").value = quill.root.innerHTML;

		const formData = new FormData(form);
		const productId = formData.get("product_id");

		submitBtn.textContent = "Menyimpan...";
		submitBtn.disabled = true;

		const xhr = new XMLHttpRequest();
		xhr.open("POST", `/api/seller/products/${productId}/update`, true);

		xhr.onload = function () {
			try {
				const response = JSON.parse(xhr.responseText);

				if (xhr.status === 200) {
					showToast("✅ Produk berhasil diupdate!", "success");
					setTimeout(() => {
						window.location.href = "/seller/products";
					}, 1000);
				} else {
					showToast(
						response.message || "Gagal mengupdate produk",
						"error"
					);
					submitBtn.textContent = "Simpan Perubahan";
					submitBtn.disabled = false;
				}
			} catch (e) {
				showToast("Gagal mengupdate produk", "error");
				submitBtn.textContent = "Simpan Perubahan";
				submitBtn.disabled = false;
			}
		};

		xhr.onerror = function () {
			showToast("Terjadi kesalahan jaringan", "error");
			submitBtn.textContent = "Simpan Perubahan";
			submitBtn.disabled = false;
		};

		const categoryCheckboxes = Array.from(document.querySelectorAll('input[name="category"]:checked'))
		.map(cb => cb.value)
		.filter(val => val !== 'all');
		categoryCheckboxes.forEach((val) => {
			formData.append("categories[]", val);
		  });

		xhr.send(formData);
	}
});

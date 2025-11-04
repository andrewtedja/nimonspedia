// For Quill, image upload and preview
document.addEventListener("DOMContentLoaded", () => {
	// For Quill
	const quill = new Quill("#editor", {
		theme: "snow",
		placeholder: "Tulis deskripsi produk di sini... (max 2000 karakter)",
	});

	const form = document.getElementById("addProductForm");
	const submitBtn = form.querySelector(".btn-primary");
	const fileInput = form.querySelector('input[name="main_image_path"]');
	const uploadArea = document.querySelector(".image-upload-area");
	const uploadContent = uploadArea.querySelector(".image-upload-content");

	//  IMAGE PREVIEW HANDLER
	fileInput.addEventListener("change", (e) => {
		const file = e.target.files[0];
		if (!file) return;

		// ================= VALIDATION ================
		// Validate file type
		if (!file.type.startsWith("image/")) {
			showToast("File harus berupa gambar!", "error");
			e.target.value = "";
			return;
		}

		// Validate size (max 2MB)
		if (file.size > 2 * 1024 * 1024) {
			showToast("Ukuran maksimal foto 2MB!", "error");
			e.target.value = "";
			return;
		}

		// Show preview
		const reader = new FileReader();
		reader.onload = (ev) => {
			// Hide default upload content
			if (uploadContent) {
				uploadContent.style.display = "none";
			}

			// Check if preview exists
			let previewImg = uploadArea.querySelector(".preview-image");
			let previewText = uploadArea.querySelector(".preview-text");

			if (!previewImg) {
				previewImg = document.createElement("img");
				previewImg.className = "preview-image";
				previewImg.style.maxWidth = "100%";
				previewImg.style.maxHeight = "200px";
				previewImg.style.objectFit = "contain";
				previewImg.alt = "Preview";

				previewText = document.createElement("p");
				previewText.className = "preview-text";
				previewText.textContent = "Edit foto produk";

				uploadArea.insertBefore(previewText, uploadArea.firstChild);
				uploadArea.insertBefore(previewImg, uploadArea.firstChild);
			}

			previewImg.src = ev.target.result;
		};
		reader.readAsDataURL(file);
	});

	// Click handler for upload area
	uploadArea.addEventListener("click", (e) => {
		if (e.target.classList.contains("preview-image")) {
			// ini buat non event bubbling click (harus click di text)
			return;
		}
		fileInput.click();
	});

	// FORM SUBMIT HANDLER
	form.addEventListener("submit", (e) => {
		e.preventDefault();

		if (
			!fileInput.files ||
			fileInput.files.length === 0 ||
			!fileInput.files[0]
		) {
			showToast("Foto produk wajib diupload!", "error");
			return;
		}

		// rich text
		document.getElementById("descInput").value = quill.root.innerHTML;

		// Client side validation
		const priceInput = form.querySelector('input[name="price"]');
		const stockInput = form.querySelector('input[name="stock"]');
		const price = parseInt(priceInput.value, 10);
		const stock = parseInt(stockInput.value, 10);

		if (isNaN(price) || price < 1000) {
			showToast("Harga harus angka dan minimal 1000.", "error");
			priceInput.focus();
			return;
		}

		if (isNaN(stock) || stock < 0) {
			showToast("Stok harus angka dan tidak boleh negatif.", "error");
			stockInput.focus();
			return;
		}

		submitBtn.textContent = "Menyimpan...";
		submitBtn.disabled = true;

		const formData = new FormData(form);

		const xhr = new XMLHttpRequest();
		xhr.open("POST", "/api/seller/products", true);

		xhr.onload = function () {
			try {
				const response = JSON.parse(xhr.responseText);

				if (xhr.status === 200 || xhr.status === 201) {
					showToast("Produk berhasil ditambahkan!", "success");
					setTimeout(() => {
						window.location.href = "/seller/products";
					}, 1000);
				} else {
					showToast(
						response.message || "Gagal menambahkan produk",
						"error"
					);
					submitBtn.textContent = "Simpan Produk";
					submitBtn.disabled = false;
				}
			} catch (e) {
				showToast("Gagal menambahkan produk", "error");
				submitBtn.textContent = "Simpan Produk";
				submitBtn.disabled = false;
			}
		};

		xhr.onerror = function () {
			showToast("Terjadi kesalahan jaringan", "error");
			submitBtn.textContent = "Simpan Produk";
			submitBtn.disabled = false;
		};

		const categoryCheckboxes = Array.from(
			document.querySelectorAll('input[name="category"]:checked')
		);
		console.log("Detected categories:", categoryCheckboxes);
		if (categoryCheckboxes.length === 0) {
			showToast("Pilih minimal satu kategori!", "error");
			submitBtn.textContent = "Simpan Produk";
			submitBtn.disabled = false;
			return;
		}

		categoryCheckboxes
			.map((cb) => cb.value)
			.filter((val) => val !== "all")
			.forEach((val) => {
				formData.append("categories[]", val);
			});

		xhr.send(formData);
	});
});

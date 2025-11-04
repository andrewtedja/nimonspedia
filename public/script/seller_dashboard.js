let quill = null;
let logoFile = null;

// Init elements + editor hidden
document.addEventListener("DOMContentLoaded", function () {
	// Hide all edit elements initially
	const nameInput = document.getElementById("storeNameInput");
	const editor = document.getElementById("editor");
	const editButtons = document.querySelector(".edit-buttons");
	const btnChangeLogo = document.getElementById("btnChangeLogo");

	nameInput?.classList.add("hidden");
	editor?.classList.add("hidden");
	editButtons?.classList.add("hidden");
	btnChangeLogo?.classList.add("hidden");
});

// Enable edit mode
function enableEditMode() {
	// Hide and show elements
	document.getElementById("storeNameDisplay").classList.add("hidden");
	document.getElementById("storeDescriptionDisplay").classList.add("hidden");
	document.getElementById("storeNameInput").classList.remove("hidden");

	const editor = document.getElementById("editor");
	editor.classList.remove("hidden");
	editor.classList.add("active");

	document.getElementById("btnChangeLogo")?.classList.remove("hidden");

	if (!quill) {
		quill = new Quill("#editor", {
			theme: "snow",
			placeholder: "Tulis deskripsi toko Anda...",
			modules: {
				toolbar: [
					["bold", "italic", "underline"],
					[{ list: "ordered" }, { list: "bullet" }],
					["link"],
					["clean"],
				],
			},
		});
	}

	const desc = document
		.getElementById("storeDescriptionDisplay")
		.innerHTML.trim();
	quill.root.innerHTML = desc;
	// Show/hide edit buttons
	document.querySelector(".edit-buttons").classList.remove("hidden");
	document.querySelector(".btn-edit").style.display = "none";
}

// Cancel edit
function cancelEdit() {
	// Show display elements
	document.getElementById("storeNameDisplay").classList.remove("hidden");
	document
		.getElementById("storeDescriptionDisplay")
		.classList.remove("hidden");

	// Hide input elements
	document.getElementById("storeNameInput").classList.add("hidden");

	const editor = document.getElementById("editor");
	const toolbar = document.querySelector(".ql-toolbar");
	if (toolbar) toolbar.style.display = "none";
	editor.classList.remove("active");
	editor.classList.add("hidden");

	// Hide edit buttons
	document.querySelector(".edit-buttons").classList.add("hidden");

	// Show edit button
	document.querySelector(".btn-edit").style.display = "block";

	// buat logo
	document.getElementById("btnChangeLogo").classList.add("hidden");
	logoFile = null;
}

function triggerLogoInput() {
	const input = document.getElementById("storeLogoInput");
	if (!input) return;
	input.click();
}

document
	.getElementById("storeLogoInput")
	?.addEventListener("change", function (e) {
		const file = e.target.files[0];
		if (!file) return;

		if (file.size > 2 * 1024 * 1024) {
			showToast("File terlalu besar! Max 2MB.", "error");
			e.target.value = "";
			return;
		}

		const allowedTypes = [
			"image/png",
			"image/jpeg",
			"image/jpg",
			"image/webp",
		];
		if (!allowedTypes.includes(file.type)) {
			showToast(
				"Tipe file tidak valid. Gunakan PNG, JPG/JPEG, atau WEBP.",
				"error"
			);
			e.target.value = "";
			return;
		}

		logoFile = file;

		// Update (ato replace) preview image
		const preview = document.getElementById("storeLogoPreview");
		if (preview.tagName.toLowerCase() === "img") {
			preview.src = URL.createObjectURL(file);
		} else {
			const img = document.createElement("img");
			img.src = URL.createObjectURL(file);
			img.id = "storeLogoPreview";
			img.alt = "Store Logo";
			const parent = document.querySelector(".logo-preview");
			parent.innerHTML = "";
			parent.appendChild(img);
		}
	});

// Save store info
function saveStoreInfo() {
	const storeName = document.getElementById("storeNameInput").value.trim();
	const storeDescription = quill.root.innerHTML.trim();

	if (!storeName) {
		showToast("Nama toko tidak boleh kosong!", "error");
		return;
	}

	const formData = new FormData();
	formData.append("store_name", storeName);
	formData.append("store_description", storeDescription);
	if (logoFile) {
		formData.append("store_logo", logoFile);
	}

	const xhr = new XMLHttpRequest();
	xhr.open("POST", "/api/seller/store/update", true);

	xhr.onreadystatechange = function () {
		if (xhr.readyState === 4) {
			if (xhr.status === 200) {
				try {
					const result = JSON.parse(xhr.responseText);

					if (result.success) {
						document.getElementById(
							"storeNameDisplay"
						).textContent = storeName;
						document.getElementById(
							"storeDescriptionDisplay"
						).innerHTML = storeDescription;
						showToast(
							"Informasi toko berhasil diperbarui!",
							"success"
						);
						cancelEdit();
					} else {
						showToast(
							result.message || "Gagal memperbarui toko",
							"error"
						);
					}
				} catch (e) {
					console.error("Invalid JSON:", xhr.responseText);
					showToast("Response server tidak valid", "error");
				}
			} else {
				showToast("Gagal terhubung ke server", "error");
			}
		}
	};

	xhr.send(formData);
}

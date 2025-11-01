document.addEventListener("DOMContentLoaded", () => {
	const profileBtn = document.getElementById("profileBtn");
	const dropdown = document.getElementById("profileDropdown");
    const openModal = document.getElementById('profileBalance');
    const closeModal = document.getElementById('closeModal');
    const modal = document.getElementById('topupModal');
    const confirmBtn = document.getElementById('confirmTopup');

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


    openModal.onclick = () => {
        modal.style.display = 'flex';
    };

    closeModal.onclick = () => {
        modal.style.display = 'none';
    };

    window.onclick = (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };

    confirmBtn.onclick = function() {
        const amount = document.getElementById('amount').value;

        if (!amount || amount < 1000) {
            alert('Masukkan nominal minimal Rp1.000,00');
            return;
        }

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/profile/balance', true);
        xhr.setRequestHeader('Content-Type', 'application/json;charset=UTF-8');

        xhr.onload = function() {
            if (xhr.status === 200) {
                alert('Top up berhasil!');
                modal.style.display = 'none';

                fetchUserBalance();
            } else {
                alert('Gagal melakukan top up.');
            }
        };

        xhr.onerror = function() {
            alert('Terjadi kesalahan jaringan.');
        };

        xhr.send(JSON.stringify({ value: parseInt(amount) }));
    };

	fetchUserBalance();
	fetchCart();

});

function fetchUserBalance() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/profile/balance', true);

	const profileBalance = document.getElementById("profileBalance");

	profileBalance.innerText = 'Rp -';

    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                const data = JSON.parse(xhr.responseText);
                if (data.data) {
					profileBalance.innerText = formatRupiah(data.data.balance);
                } else {
                }
            } catch (e) {
                displayError('Gagal mendapatkan data balance.');
            }
        } else {
            const errorData = JSON.parse(xhr.responseText);
            displayError(errorData.message);
        }
    };
    xhr.onerror = function() {
        displayError('Kesalahan koneksi jaringan.');
    };
    xhr.send();
}

function formatRupiah(number) {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(number);
}


function handleLogout() {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/auth/logout', true);

	const profileBalance = document.getElementById("profileBalance");
    if (profileBalance) {
        profileBalance.innerText = 'Rp -';
    }

    xhr.onload = function() {
        if (xhr.status === 200) {
            window.location.href = "/";
        } else {
            const errorData = JSON.parse(xhr.responseText);
            alert(errorData.message);
        }
    };
    xhr.onerror = function() {
        alert('Kesalahan koneksi jaringan.');
    };
    xhr.send();

    return false;

}
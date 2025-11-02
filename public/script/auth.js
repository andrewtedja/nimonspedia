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
    errorText.textContent = "Email tidak boleh memiliki lebih dari satu '@'.";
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

document.addEventListener("DOMContentLoaded", () => {
  showPassword();

  const form = document.getElementById("loginForm");
  let submitting = false;

  form.addEventListener("submit", function (e) {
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
});

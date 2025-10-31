function showPassword () {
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

function showSellerForm () {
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

document.addEventListener("DOMContentLoaded", () => {
  showPassword();
  showSellerForm();
});
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="style/auth.css" />
    <link rel="stylesheet" href="/style/toast.css" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap"
      rel="stylesheet" />
    <title>Masuk</title>
  </head>
  <body>
    <div class="page-title">
      <h1>nimonspedia</h1>
    </div>
    <div class="main-content">
      <div class="form-container">
        <div class="form-header">
          <div class="login">
            <h4>Masuk ke Nimonspedia</h4>
            <p><a href="register">Daftar</a></p>
          </div>
        </div>
        <form id="loginForm" action="/api/auth/login" method="POST">
          <div class="info-input">
            <div class="text-input">
              <input type="text" name="email" placeholder="Email" />
              <p>Contoh: user@gmail.com</p>
              <span class="error-text" id="error-email"></span>
            </div>
            <div class="text-input password">
              <input type="password" name="password" placeholder="Password" />
              <button type="button" class="eye-btn toggle-password">
                <img src="assets/eye-password-show-svgrepo-com.svg" alt="Show Password" />
              </button>
            </div>
            <span class="error-text" id="error-password"></span>
          </div>
          <div class="help">
            <p><a href="#">Butuh Bantuan?</a></p>
          </div>
          <div>
            <input type="submit" value="Masuk" class="btn-submit" />
          </div>
        </form>
      </div>
      <div>
        <p class="deskripsi">
          Dengan masuk di sini, kamu menyetujui <a href="#">Syarat & Ketentuan</a> serta
          <a href="#">Kebijakan Privasi</a> Nimonspedia
        </p>
      </div>
    </div>
    <script src="script/auth.js"></script>
    <script>
      document.addEventListener("DOMContentLoaded", () => {
        loginValidation();
        redirectLogin();
      });
    </script>
    <script src="script/toast.js"></script>
  </body>
</html>

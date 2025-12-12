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
      <h1><a href="/?">nimonspedia</a></h1>
    </div>
    <div class="main-content">
      <div class="form-container">
        <div class="form-header">
          <div class="login">
            <h2>Masuk ke Nimonspedia</h2>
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
              <button aria-label="toggle password visibility" type="button" class="eye-btn toggle-password">
                <img src="assets/eye-password-show-svgrepo-com.svg" alt="Show Password" />
              </button>
            </div>
            <span class="error-text" id="error-password"></span>
          </div>
          <div class="help">
            <p class="fake-link">Butuh Bantuan?</p>
          </div>
          <div>
            <input type="submit" value="Masuk" class="btn-submit" />
          </div>
        </form>
      </div>
      <div>
        <p class="deskripsi">
          Dengan masuk di sini, kamu menyetujui <span class="fake-link">Syarat & Ketentuan</span> serta
          <span class="fake-link">Kebijakan Privasi</span> Nimonspedia
        </p>
      </div>
      <div style="text-align: center; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #e5e7eb;">
        <p style="font-size: 0.875rem; color: #6b7280;">
          Admin? <a href="/admin/login" style="color: #03AC0E; font-weight: 600; text-decoration: none;">Login sebagai Admin</a>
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

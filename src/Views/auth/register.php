<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="style/auth.css" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap"
      rel="stylesheet" />
    <link href="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css" rel="stylesheet" />
    <title>Daftar</title>
  </head>
  <body>
    <div class="page-title">
      <h1>nimonspedia</h1>
    </div>
    <div class="main-content">
      <div class="form-container">
        <div class="form-header">
          <div class="register">
            <h4>Daftar Sekarang</h4>
            <p>Sudah punya akun Nimonspedia? <a href="login">Masuk</a></p>
          </div>
        </div>
        <form id="registerForm" action="api/auth/register" method="POST">
          <div class="info-input">
            <div class="text-input username">
              <input type="text" name="username" placeholder="Nama">
              <span class="error-text" id="error-name"></span>
            </div>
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
              <span class="error-text" id="error-password"></span>
            </div>
            <div class="text-input password">
              <input type="password" name="password-confirm" placeholder="Konfirmasi Password" />
              <button type="button" class="eye-btn toggle-password">
                <img src="assets/eye-password-show-svgrepo-com.svg" alt="Show Password" />
              </button>
              <span class="error-text" id="error-password-confirm"></span>
            </div>
            <div class="text-input address">
              <input type="text" name="address" placeholder="Alamat">
              <span class="error-text" id="error-address"></span>
            </div>
            <div class="user-type">
            <div class="radio-container">
              <input type="radio" id="pembeli" value="BUYER" name="role" checked>
              <label for="pembeli">Pembeli</label>
            </div>
            <div class="radio-container penjual">
              <input type="radio" id="penjual" value="SELLER" name="role" onclick="showSellerForm();">
              <label for="pembeli">Penjual</label>
            </div>
            </div>
              <div class="text-input hidden">
                <input type="text" name="store-name" placeholder="Nama Toko">
                <span class="error-text" id="error-store-name"></span>
              </div>
              <div class="hidden mt055">
                <label class="penjual-info" for="editor">Deskripsi Toko</label>
                <div id="editor"> 
                </div>
                <span class="error-text" id="error-store-desc"></span>
              </div>
            </div>
          <div class="hidden mt055">
            <label class="penjual-info" for="logo">Logo</label>
            <input type="file" id="logo" name="logo" accept="image/png, image/jpeg" />
            <span class="error-text" id="error-logo"></span>
          </div>
          <div class="help">
            <p><a href="#">Butuh Bantuan?</a></p>
          </div>
          <div>
            <input type="submit" value="Daftar" class="btn-submit" />
          </div>
        </form>
        <div>
          <p class="deskripsi">
            Dengan mendaftar, saya menyetujui <a href="#">Syarat & Ketentuan</a> serta <a href="#">Kebijakan Privasi</a> Nimonspedia
          </p>
        </div>
      </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js"></script>
    <script>
      const quill = new Quill('#editor', {
        theme: 'snow'
      });
    </script>
    <script src="script/auth.js"></script>
    <script>
      document.addEventListener("DOMContentLoaded", () => {
        registerValidation();
      });
    </script>
  </body>
</html>

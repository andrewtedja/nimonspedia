<div align="center">
   <img width=100% src="https://capsule-render.vercel.app/api?type=waving&height=300&color=0:1bd151,50:05a82b,100:05a95b&text=Nimonspedia&fontColor=FFFFFF" />
</div>

> **Milestone 1 IF3110 Pengembangan Aplikasi Berbasis Web - Nimonspedia**

> <b>Developed with ❤️ for Labpro & WBD 2025/2026</b>

---

# **🛒 Nimonspedia**

**Nimonspedia** adalah platform e-commerce **Pure PHP-based** yang dirancang khusus untuk para Nimons.
Platform ini memungkinkan penjual untuk membuka toko digital sendiri, dan pembeli untuk menemukan serta membeli produk dengan mudah.
Dibangun menggunakan **HTML, CSS, dan JavaScript vanilla** di sisi client dan PHP di sisi server tanpa framework.

[![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

---

## Fitur Utama

### **Multi-Role System**

- **Guest**: Dapat melihat katalog produk dan detail toko tanpa login
- **Buyer**: Dapat berbelanja, mengelola keranjang, dan melacak pesanan
- **Seller**: Dapat mengelola toko, produk, dan pesanan pelanggan

### **Shopping Experience**

- Product discovery dengan search, filter kategori, dan range harga
- Shopping cart dengan persistent storage
- Checkout system dengan balance management
- Order tracking dengan multiple status (waiting approval, approved, on delivery, received, rejected)

### **Seller Dashboard**

- Product management (CRUD operations)
- Order management dengan approval system
- Store profile customization
- Balance tracking

### **Security Features**

- Password hashing untuk keamanan akun
- Session-based authentication
- Role-based access control
- Input validation (client-side & server-side)

### **Advanced Features**

- Rich text editor untuk deskripsi produk dan toko (Quill.js)
- Server-side pagination
- Responsive design (minimal untuk home & product detail)
- File upload untuk foto produk dan logo toko
- State indicators dan error handling

---

## Prerequisites

Sebelum memulai, pastikan sistem Anda telah terinstall:

- Docker Desktop
- Docker Compose
- Git

---

## Cara Instalasi

### Instalasi Docker

> Pastikan Docker Desktop atau Docker Engine telah terinstal di sistem Anda.  
> Pilih panduan sesuai dengan OS yang digunakan:

#### Windows

Kunjungi [Dokumentasi Instalasi Docker untuk Windows](https://docs.docker.com/desktop/setup/install/windows-install/)

#### Linux

Kunjungi [Dokumentasi Instalasi Docker untuk Linux](https://docs.docker.com/desktop/setup/install/linux/)

#### macOS

Kunjungi [Dokumentasi Instalasi Docker untuk Mac](https://docs.docker.com/desktop/setup/install/mac-install/)

---

## Menjalankan Aplikasi

1. **Clone Repository**

```bash
git clone https://github.com/Labpro-22/milestone-1-tugas-besar-if-3110-web-based-development-k03-03.git
cd milestone-1-tugas-besar-if-3110-web-based-development-k03-03
```

2. **Jalankan dengan Docker Compose**

```bash
# Pertama kali menjalankan (build image)
docker compose up --build -d

# Menjalankan setelah build
docker compose up -d
```

Web aplikasi kemudian dapat diakses melalui alamat: `http://localhost:8080`

## **Menghentikan Aplikasi**

```bash
docker compose down
```

---

## Bonus yang Diimplementasikan

| Fitur                         | Checklist | Dev      |
| ----------------------------- | --------- | -------- |
| All Responsive Web Design     | ✅        | All      |
| UI/UX Seperti Tokopedia       | ✅        | All      |
| Data Export (CSV/Excel)       | ✅        | Fachriza |
| Google Lighthouse Great Score | ✅        | All      |

---

## Technical Implementation

### Teknologi yang Digunakan

- **Backend**: PHP murni tanpa framework
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Database**: PostgreSQL/MySQL
- **Rich Text Editor**: Quill.js
- **Authentication**: Session-based authentication
- **File Storage**: Local file system (bukan database)
- **Templating & Autoloading**

### Best Practices yang Diterapkan

- Separation of concerns & MVC N-tier Architecture (Model->Repo->Service->Handler->UI)
- RESTful API principles
- SEO, Performance, Accesibility best practices
- Secure password hashing
- SQL injection prevention
- XSS protection
- Input validation (client & server side)

---

## Tangkapan Layar Tampilan Aplikasi

<table>
  <tr>
    <td align="center">
      <img src="./assets/pages/login.png" alt="pages report for Login Page" width="700"><br>
      <sub>Login Page</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/register1.png" alt="pages report for Register Page" width="700"><br>
      <sub>Register Page</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/register2.png" alt="pages report for Register Page" width="700"><br>
      <sub>Register Page</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/pages/product-discovery.png" alt="pages report for Product Discovery page" width="700"><br>
      <sub>Product Discovery</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/product-detail.png" alt="pages report for Product Detail page" width="700"><br>
      <sub>Product Detail</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/shopping-cart.png" alt="pages report for Shopping Cart page" width="700"><br>
      <sub>Shopping Cart</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/pages/checkout.png" alt="pages report for Checkout page" width="700"><br>
      <sub>Checkout</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/order-history.png" alt="pages report for Order History page" width="700"><br>
      <sub>Order History</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/profile.png" alt="pages report for Profile page" width="700"><br>
      <sub>Profile</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/pages/seller-dashboard.png" alt="pages report for Seller Dashboard page" width="700"><br>
      <sub>Seller Dashboard</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/product-management.png" alt="pages report for Product Management page" width="700"><br>
      <sub>Product Management</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/add-product.png" alt="pages report for Add Product page" width="700"><br>
      <sub>Add Product</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/pages/edit-product.png" alt="pages report for Edit Product page" width="700"><br>
      <sub>Edit Product</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/order-management.png" alt="pages report for Order Management page" width="700"><br>
      <sub>Order Management</sub>
    </td>
    <td align="center">
      <img src="./assets/pages/store-detail.png" alt="pages report for Store Detail page" width="700"><br>
      <sub>Store Detail</sub>
    </td>
  </tr>
</table>

## Pembagian Tugas Team

### Developers

| Developer | NIM      | Contributor             |
| --------- | -------- | ----------------------- |
| **Dev 1** | 13523145 | Andri Nurdianto         |
| **Dev 2** | 13523148 | Andrew Tedjapratama     |
| **Dev 3** | 13523162 | Fachriza Ahmad Setiyono |

### Detail Pengerjaan Fitur

#### Server-Side (PHP)

| Fitur/Halaman      | Developer    |
| ------------------ | ------------ |
| Login              | Dev 1        |
| Register           | Dev 1, Dev 3 |
| Product Discovery  | Dev 3        |
| Detail Produk      | Dev 3        |
| Detail Store       | Dev 3        |
| Shopping Cart      | Dev 3        |
| Checkout           | Dev 3        |
| Order History      | Dev 3        |
| Profile            | Dev 3        |
| Dashboard          | Dev 2        |
| Product Management | Dev 2        |
| Add Product        | Dev 2, Dev 3 |
| Edit Product       | Dev 2, Dev 3 |
| Order Management   | Dev 2        |
| Auction            | Dev 3        |
| Admin              | Dev 2        |
| Chat               | Dev 1, Dev 3 |

#### Client-Side (HTML, CSS, JavaScript)

| Fitur/Halaman      | Developer    |
| ------------------ | ------------ |
| Login              | Dev 1        |
| Register           | Dev 1        |
| Product Discovery  | Dev 3        |
| Detail Produk      | Dev 1, Dev 3 |
| Detail Store       | Dev 3        |
| Shopping Cart      | Dev 1, Dev 3 |
| Checkout           | Dev 1, Dev 3 |
| Order History      | Dev 1, Dev 3 |
| Profile            | Dev 1, Dev 3 |
| Dashboard          | Dev 2        |
| Product Management | Dev 2        |
| Add Product        | Dev 2        |
| Edit Product       | Dev 2        |
| Order Management   | Dev 2        |
| Auction            | Dev 3        |
| Admin              | Dev 2        |
| Chat               | Dev 1, Dev 3 |

---

## Google Lighthouse

### Lighthouse Implementation

Untuk meningkatkan kualitas website, kami mengimplementasikan Google Lighthouse untuk mengukur performa website dan memperbaiki hal-hal yang perlu diperbaiki. Dalam peningkatan score Lighthouse dan kualitas serta performa website keseluruhan, dilakukan beberapa optimasi berikut:

1. **Performance**

   - Implementasi lazy loading untuk gambar produk
   - Minifikasi CSS dan JavaScript
   - Optimasi query database dengan indexing
   - Implementasi caching untuk static assets

2. **Best Practices**

   - Implementasi HTTPS (production)
   - Penggunaan secure headers
   - Validasi input yang ketat

3. **Accessibility**

   - Penggunaan semantic HTML
   - Implementasi proper ARIA labels
   - Contrast ratio yang memadai untuk teks

4. **SEO**
   - Meta tags yang lengkap
   - Proper heading hierarchy
   - Alt text untuk semua gambar

Result: seluruh halaman berhasil mencapai

- **`Performance`** > 90
- **`Accessibility`** > 90
- **`Best Practices`** > 90

> Semua skor diukur dengan koneksi normal dan hasil konsisten di tiap halaman utama aplikasi.

---

<table>
  <tr>
    <td align="center">
      <img src="./assets/lighthouse/login.png" alt="Lighthouse report for Login Page" width="700"><br>
      <sub>Login Page</sub>
    </td>
    <td align="center">
      <img src="./assets/lighthouse/register.png" alt="Lighthouse report for Register Page" width="700"><br>
      <sub>Register Page</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/lighthouse/product-discovery.png" alt="Lighthouse report for Product Discovery page" width="700"><br>
      <sub>Product Discovery</sub>
    </td>
    <td align="center">
      <img src="./assets/lighthouse/product-detail.png" alt="Lighthouse report for Product Detail page" width="700"><br>
      <sub>Product Detail</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/lighthouse/shopping-cart.png" alt="Lighthouse report for Shopping Cart page" width="700"><br>
      <sub>Shopping Cart</sub>
    </td>
    <td align="center">
      <img src="./assets/lighthouse/checkout.png" alt="Lighthouse report for Checkout page" width="700"><br>
      <sub>Checkout</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/lighthouse/order-history.png" alt="Lighthouse report for Order History page" width="700"><br>
      <sub>Order History</sub>
    </td>
    <td align="center">
      <img src="./assets/lighthouse/profile.png" alt="Lighthouse report for Profile page" width="700"><br>
      <sub>Profile</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/lighthouse/seller-dashboard.png" alt="Lighthouse report for Seller Dashboard page" width="700"><br>
      <sub>Seller Dashboard</sub>
    </td>
    <td align="center">
      <img src="./assets/lighthouse/product-management.png" alt="Lighthouse report for Product Management page" width="700"><br>
      <sub>Product Management</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/lighthouse/add-product.png" alt="Lighthouse report for Add Product page" width="700"><br>
      <sub>Add Product</sub>
    </td>
    <td align="center">
      <img src="./assets/lighthouse/edit-product.png" alt="Lighthouse report for Edit Product page" width="700"><br>
      <sub>Edit Product</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/lighthouse/order-management.png" alt="Lighthouse report for Order Management page" width="700"><br>
      <sub>Order Management</sub>
    </td>
    <td align="center">
      <img src="./assets/lighthouse/store-detail.png" alt="Lighthouse report for Store Detail page" width="700"><br>
      <sub>Store Detail</sub>
    </td>
  </tr>
</table>

<div align="center">
   <img width=100% src="https://capsule-render.vercel.app/api?type=waving&height=120&color=0:05a82b,100:05a95b&section=footer" />
</div>

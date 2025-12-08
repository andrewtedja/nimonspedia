# Nimonspedia - Node.js Server

Direktori ini berisi backend Node.js yang bertanggung jawab atas fitur **Real-time (WebSocket)**, **Admin API**, dan **Push Notification**. Server ini berjalan berdampingan dengan server PHP Legacy dan berbagi database yang sama.

## Arsitektur & Desain

Kami menggunakan pola **Controller-Service-Repository (CSR)** dengan pendekatan **Direct Database Access** (tidak memanggil API PHP) via **pg-promise**.

### Struktur Folder
```
src/
├── config/              # Konfigurasi DB (pg-promise) & Env
├── controllers/         # HTTP Handlers (req, res). Hanya validasi input & panggil service.
├── middlewares/         # Middlewares
├── services/            # Business Logic. Agnostik (bisa dipanggil HTTP atau Socket).
├── repositories/        # Data Access Layer. Query SQL murni via pg-promise.
├── models/              # Domain Model & Hydration System (No ORM).
├── sockets/             # WebSocket Handlers.
│   ├── handlers/        # Socket handler per fitur (chat, auction).
│   └── socketManager.js # Init Socket.io.
├── routes/              # Express Routing.
│   └── index.js         # Init Socket.io.
├── utils/               # Utility
└── app.js               # Entry Point.
```
### Key Concepts
* **Database**: Menggunakan **PostgreSQL** dengan library **pg-promise**. Query SQL ditulis manual di layer Repository.

* **No ORM**: Kita menggunakan sistem Model Hydration (`src/models/BaseModel.js`) untuk mapping data DB ke Object JavaScript dan sanitasi data (menyembunyikan sensitive field otomatis).

* **Authentication**:
    * Admin: Menggunakan JWT.
    * WebSocket: Memvalidasi Session PHP (PHPSESSID) langsung dari database/store.

* **Reusability**: Service Layer adalah pusat logika. Service bisa dipanggil oleh Controller (saat request HTTP) maupun Socket Handler (saat event real-time).

## Development Guide: Membuat Fitur Baru
Contoh: Membuat fitur Announcement (Admin bisa buat pengumuman).

1. Repository (SQL)

    Buat `src/repositories/announcementRepository.js`. Tulis query SQL di sini.
    ```js
    import db from '../config/db';

    // Return raw data
    export const create = async (data) => db.one('INSERT INTO ... RETURNING *', [data]);
    ```

2. Model (Optional tapi Recommended)

    Buat `src/models/Announcement.js` dan pastikan model `extend BaseModel`. Ini untuk merapikan data dari DB.

3. Service (Logic)

    Buat `src/services/announcementService.js`. Panggil repository.
    ```js
    import * as repo from '../repositories/announcementRepository';
    // Validasi bisnis logic disini
    export const createAnnouncement = async (data) => {
        if (!data.title) throw new Error("Title required");
        return repo.create(data);
    }
    ```
4. Tentukan Interface (HTTP vs Socket)

    Jika HTTP (REST API): Buat `controllers/announcementController.js`. Panggil service, kirim JSON response.

    Jika Real-time: Buat handler di `sockets/handlers/`.

5. Routing

    Daftarkan route di `src/routes/index.js`.

## Aturan Penting
* **JANGAN PANGGIL API PHP**: Jika butuh data user/produk, query langsung ke Database via Repository. Memanggil API PHP via HTTP akan memperlambat server.

* **JANGAN PAKAI ORM**: Gunakan pg-promise dan query SQL manual.

* **Global Error Handling**: Gunakan next(error) di controller untuk melempar error ke `middlewares/errorMiddleware.js`. Jangan kirim response error manual (`res.status(500).send(...)`) di controller.

## Cara Menjalankan
Server ini dijalankan menggunakan Docker Compose, namun mendukung Live Reloading (Nodemon) via volume mounting.

Pastikan file .env sudah ada dan sesuai dengan kredensial database di docker-compose.yml.

Jalankan Docker. Pastikan ada `--build` untuk pertama kali atau setelah memasang library baru:
```sh
docker compose up --build # untuk awal kali, agar semua deps terinstall
docker compose up
```

Server bisa diakses melalui http://localhost:8080/api/node via Nginx (Reverse Proxy)
# Nimonspedia - Client (React SPA)

Direktori ini berisi kode sumber frontend modern Nimonspedia yang dibangun menggunakan **React**, **Vite**, dan **Tailwind CSS**. Frontend ini berkomunikasi dengan dua backend sekaligus: **Legacy PHP** (untuk fitur lama) dan **Node.js** (untuk fitur real-time & admin).

## Arsitektur & Desain

Kami menggunakan **Feature-Based Architecture**. Artinya, kode tidak dikelompokkan berdasarkan *jenis file* (components, hooks, api), melainkan berdasarkan **Fitur Bisnis**.

### Struktur Folder
```
src/
├── assets/              # Compiled Assets
├── components/          # Reusable Component
│   ├── common/          # Komponen UI Shared (Button, Input, Modal)
│   └── layout/          # Komponen layout (Navbar)
├── lib/                 # Konfigurasi Library Core
│   ├── axios.js         # Instance Axios (Node vs PHP)
│   └── queryClient.js   # Konfigurasi TanStack Query
├── features/            # Inti Aplikasi (Fitur Bisnis)
│   ├── auction/         # Fitur Lelang
│   ├── chat/            # Fitur Chat
│   └── health/          # Fitur Health Check
│       ├── api/         # Definisi API call (Axios)
│       ├── components/  # Komponen spesifik fitur ini
│       └── hooks/       # Custom Hooks (React Query)
├── pages/               # Halaman yang menyatukan berbagai fitur
├── hooks/               # Global Hooks (useSocket, etc)
├── index.css            # Global CSS (Tailwind import)
├── App.jsx              # Routing definition
└── main.jsx             # Entry Point
```
### Key Technologies
* **State Management**: Menggunakan @tanstack/react-query untuk Server State (data dari API) dan useState/useContext untuk UI State lokal.
* **HTTP Client**: Menggunakan Axios yang sudah dikonfigurasi di lib/axios.js.
    * **axiosNode**: Request ke Node.js (Admin/Real-time). Otomatis attach JWT token.
    * **axiosPhp**: Request ke PHP Legacy. Otomatis include credentials (Cookie Session).
* **Styling**: Tailwind CSS. Dilarang menggunakan UI Framework berat (MUI, AntD, shadcn, dll).
* **Real-time**: Socket.io-client via useSocket hook.

## Development Guide: Membuat Fitur Baru
Ikuti langkah ini saat membuat fitur baru agar kode tetap rapi.

1. Buat Folder Fitur

    Buat folder src/features/test-feature. Di dalamnya buat subfolder: api, components, hooks.

2. Definisikan API (Data Fetching via axiosNode atau axiosPhp)

    Buat file src/features/test-feature/api/index.js. Fokus hanya pada request HTTP.
    ```js
    import { axiosNode } from '@/lib/axios';

    export const getTestStuff = async () => {
        const { data } = await axiosNode.get('/test');
        return data;
    };
    ```
3. Buat Hook (React Query)

    Buat file src/features/test-feature/hooks/useTestFeature.js. Fokus pada caching dan state loading.
    ```js
    import { useQuery } from '@tanstack/react-query';
    import { getTestStuff } from '../api';

    export const useTestFeature = () => {
        return useQuery({
            queryKey: ['test'],
            queryFn: getWishlist,
        });
    };
    ```

4. Buat UI Component jika perlu

    Buat komponen di src/features/test-feature/components/TestCard.jsx. Bisa gunakan hook yang sudah dibuat.

    ```js
    import { useTestFeature } from '../hooks/useTestFeature';

    export const TestCard = () => {
        const { data, isLoading } = useTestFeature();
        if (isLoading) return <div>Loading...</div>;
        return <div>{/* Render data */}</div>;
    };
    ```

5. Pasang di Halaman (Page)

    Buat halaman baru di src/pages/TestPage.jsx dan panggil komponen fitur tadi.

6. Daftarkan Route

    Tambahkan route baru di src/App.jsx.

## Cara Menjalankan
Frontend saat ini dijalankan dengan npm via Docker service untuk Hot-Reloading. Untuk production, akan menggunakan static file.

Jalankan Docker. Pastikan ada `--build` untuk pertama kali atau setelah memasang library baru:
```sh
docker compose up --build # untuk awal kali, agar semua deps terinstall
docker compose up
```

Buka browser di http://localhost:8080 untuk tes integrasi penuh, atau http://localhost:5173 jika hanya styling UI.
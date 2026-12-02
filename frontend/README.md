# Dokumentasi Frontend — JKI Home Church

Dokumentasi konfigurasi, struktur, dan pengembangan frontend JKI Home Church Official Website.

## Teknologi

- **React 19** — membangun antarmuka aplikasi.
- **Vite 8** — development server dan production build.
- **Tailwind CSS v4** — styling antarmuka.
- **React Router 8** — navigasi dan routing halaman.
- **ESLint 10** — pemeriksaan kualitas kode.
- **JavaScript ES Modules** — sistem module frontend.

## Struktur Folder

```text
frontend/
├── public/
│   └── images/
│       └── jki-home-logo.jpg
├── src/
│   ├── assets/
│   ├── components/
│   │   └── public/
│   │       ├── Footer.jsx
│   │       └── Navbar.jsx
│   ├── data/
│   │   ├── announcements.js
│   │   ├── devotionals.js
│   │   ├── gallery.js
│   │   └── sermons.js
│   ├── hooks/
│   │   └── usePublicContent.js
│   ├── layouts/
│   │   └── PublicLayout.jsx
│   ├── pages/
│   │   ├── AboutPage.jsx
│   │   ├── AnnouncementDetailPage.jsx
│   │   ├── AnnouncementsPage.jsx
│   │   ├── ContactPage.jsx
│   │   ├── DevotionalDetailPage.jsx
│   │   ├── DevotionalPage.jsx
│   │   ├── DocumentsPage.jsx
│   │   ├── GalleryDetailPage.jsx
│   │   ├── GalleryPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── PlaceholderPage.jsx
│   │   ├── SermonDetailPage.jsx
│   │   ├── SermonsPage.jsx
│   │   └── ServicesPage.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── endpoints.js
│   │   └── publicContentService.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Persyaratan

Pastikan Node.js dan npm sudah terpasang.

## Instalasi

Dari direktori utama repository:

```bash
cd frontend
npm install
```

## Konfigurasi Environment

Frontend menggunakan environment variable berikut:

| Variable | Keterangan | Contoh |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL backend API | `http://localhost:3000/api/v1` |

Buat file `.env` di dalam folder `frontend` berdasarkan `.env.example`:

```bash
cp .env.example .env
```

Isi konfigurasi sesuai environment backend yang digunakan.

Contoh:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Catatan:

- File `.env` digunakan untuk konfigurasi lokal dan tidak boleh dimasukkan ke Git.
- Semua variable yang menggunakan prefix `VITE_` dapat terekspos ke browser.
- Jangan menyimpan password, secret key, access token, atau kredensial privat di environment variable frontend.
- Setelah mengubah environment variable, restart development server.

## Menjalankan Aplikasi

Jalankan development server:

```bash
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal.

Pastikan backend API juga berjalan dan konfigurasi `VITE_API_BASE_URL` mengarah ke alamat backend yang benar.

## Pemeriksaan dan Production Build

Menjalankan ESLint:

```bash
npm run lint
```

Membuat production build:

```bash
npm run build
```

Menjalankan preview hasil build:

```bash
npm run preview
```

## Arsitektur Integrasi API

Frontend menggunakan service layer untuk berkomunikasi dengan backend API.

| File | Tanggung Jawab |
| --- | --- |
| `src/services/api.js` | HTTP request dan penanganan response API. |
| `src/services/endpoints.js` | Centralized endpoint definitions. |
| `src/services/publicContentService.js` | Fungsi pengambilan data konten publik. |
| `src/hooks/usePublicContent.js` | Mengelola pengambilan dan state konten publik untuk halaman yang menggunakannya. |

Base URL API dibaca melalui `VITE_API_BASE_URL`.

Integrasi konten publik yang sudah dikerjakan mencakup:

- Service Schedules
- Devotionals
- Sermons
- Announcements
- Gallery
- Church Documents

Data dari backend digunakan oleh halaman publik sesuai kebutuhan masing-masing halaman. Penanganan loading, error, dan empty state disediakan pada halaman yang relevan.

## Routing Halaman Publik

Routing dikelola melalui `App.jsx` menggunakan React Router dan `PublicLayout`.

| URL | Halaman |
| --- | --- |
| `/` | Home |
| `/about` | About |
| `/services` | Services / Jadwal Ibadah |
| `/worship` | Redirect ke Services |
| `/devotional` | Daily Devotional |
| `/devotional/:slug` | Detail Devotional |
| `/sermons` | Sermons |
| `/sermons/:slug` | Detail Sermon |
| `/gallery` | Gallery |
| `/gallery/:slug` | Detail Album |
| `/announcements` | Announcements |
| `/announcements/:slug` | Detail Announcement |
| `/documents` | Church Documents |
| `/contact` | Contact |

Route yang tidak dikenal diarahkan ke halaman fallback.

## Komponen dan Layout

- `PublicLayout.jsx` menyediakan layout utama halaman publik.
- `Navbar.jsx` menyediakan navigasi website.
- `Footer.jsx` menyediakan bagian footer website.
- Folder `pages/` berisi halaman publik dan halaman detail berdasarkan slug.
- Folder `components/` digunakan untuk komponen antarmuka yang dapat digunakan kembali.

## Desain Antarmuka

Frontend menggunakan pendekatan desain modern dan sinematik dengan karakter visual JKI Home Church:

- Dominasi warna gelap dan charcoal.
- Aksen warm white dan gold.
- Tipografi dan tata letak yang konsisten.
- Tampilan responsif untuk desktop, tablet, dan mobile.

## Status Pengembangan

### Website Publik

Implementasi utama halaman publik telah selesai dan telah diintegrasikan dengan endpoint konten publik backend.

### Admin Panel

Admin Panel belum menjadi bagian dari implementasi frontend saat ini. Pengembangan Admin Panel, integrasi CRUD, pengelolaan media, dan pengaturan sistem menjadi tahap pengembangan berikutnya.

## Catatan Pengembangan

- Dependency dikelola menggunakan npm.
- `package-lock.json` harus dipertahankan untuk konsistensi instalasi.
- Folder `node_modules/` dan hasil build `dist/` tidak disertakan dalam Git.
- Jangan memasukkan file `.env` atau kredensial privat ke repository.
- Perubahan frontend harus melewati pemeriksaan `npm run lint` dan `npm run build`.
- Endpoint dan kontrak API harus mengikuti implementasi backend yang tersedia.
- Dokumentasi ini khusus untuk aplikasi frontend di folder `frontend/`.

---

Dokumentasi ini diperbarui mengikuti implementasi website publik JKI Home Church.

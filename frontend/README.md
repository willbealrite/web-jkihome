# Dokumentasi Frontend — JKI Home Church

Dokumentasi konfigurasi, arsitektur, fitur, dan pengembangan frontend JKI Home Church Official Website.

## Teknologi

- React 19
- Vite 8
- Tailwind CSS v4
- React Router 8
- ESLint 10
- JavaScript ES Modules

## Persyaratan

Pastikan Node.js dan npm sudah terpasang.

## Instalasi

Dari direktori utama repository, masuk ke folder frontend:

    cd frontend
    npm install

## Konfigurasi Environment

Frontend menggunakan environment variable berikut:

| Variable | Keterangan | Contoh |
| --- | --- | --- |
| VITE_API_BASE_URL | Base URL backend API | `http://localhost:3000/api/v1` |

Buat file .env berdasarkan .env.example:

    cp .env.example .env

Contoh konfigurasi:

    VITE_API_BASE_URL=http://localhost:3000/api/v1

Catatan:

- File .env tidak boleh dimasukkan ke Git.
- Variable dengan prefix VITE_ dapat terekspos ke browser.
- Jangan menyimpan password, secret key, access token, atau kredensial privat di frontend.
- Restart development server setelah mengubah environment variable.

## Menjalankan Aplikasi

Jalankan development server:

    npm run dev

Buka alamat lokal yang ditampilkan Vite di terminal.

Pastikan backend API berjalan dan VITE_API_BASE_URL mengarah ke alamat backend yang benar.

## Pemeriksaan dan Production Build

Menjalankan ESLint:

    npm run lint

Membuat production build:

    npm run build

Menjalankan preview hasil build:

    npm run preview

## Arsitektur Integrasi API

Frontend menggunakan service layer untuk berkomunikasi dengan backend API.

| File | Tanggung Jawab |
| --- | --- |
| src/services/api.js | HTTP request dan penanganan response API. |
| src/services/endpoints.js | Centralized endpoint definitions. |
| src/services/publicContentService.js | Pengambilan data konten publik. |
| src/hooks/usePublicContent.js | Mengelola state dan pengambilan konten publik. |

Base URL API dibaca melalui VITE_API_BASE_URL.

Integrasi konten publik mencakup:

- Service Schedules
- Devotionals
- Sermons
- Announcements
- Gallery
- Church Documents

Data backend digunakan oleh halaman publik sesuai kebutuhan masing-masing halaman. Penanganan loading, error, dan empty state disediakan pada halaman yang relevan.

Konten yang dikelola melalui backend dapat ditampilkan secara dinamis pada website. Contohnya, gambar announcement yang diunggah melalui Admin ditampilkan pada halaman Announcements dan kartu announcement di Home Page melalui field image_url.

## Routing Halaman Publik

Routing dikelola melalui App.jsx menggunakan React Router dan PublicLayout.

| URL | Halaman |
| --- | --- |
| / | Home |
| /about | About |
| /services | Services / Jadwal Ibadah |
| /worship | Redirect ke Services |
| /devotional | Daily Devotional |
| /devotional/:slug | Detail Devotional |
| /sermons | Sermons |
| /sermons/:slug | Detail Sermon |
| /gallery | Gallery |
| /gallery/:slug | Detail Album |
| /announcements | Announcements |
| /announcements/:slug | Detail Announcement |
| /documents | Church Documents |
| /contact | Contact |

Route yang tidak dikenal diarahkan ke halaman fallback.

## Komponen dan Layout

- PublicLayout.jsx menyediakan layout utama halaman publik.
- Navbar.jsx menyediakan navigasi website.
- Footer.jsx menyediakan bagian footer website.
- Folder pages/ berisi halaman publik dan halaman detail berdasarkan slug.
- Folder components/ digunakan untuk komponen antarmuka yang dapat digunakan kembali.
- Folder assets/ menyimpan aset visual yang digunakan oleh website.

## Fitur Website Publik

### Home Page

- Menampilkan informasi utama JKI Home Church.
- Menampilkan konten khotbah dan announcement.
- Menampilkan gambar atau e-flyer announcement dari backend.
- Menyediakan tautan menuju halaman detail konten.

### About Page

- Menampilkan informasi, visi, dan misi gereja.
- Menampilkan profil Lead Pastor beserta foto dan informasi pelayanan.

### Services Page

- Menampilkan informasi jadwal ibadah dan kegiatan gereja.
- Menggunakan data jadwal yang tersedia dari backend.

### Devotional Page

- Menampilkan daftar renungan harian.
- Menyediakan halaman detail renungan berdasarkan slug.

### Sermons Page

- Menampilkan daftar khotbah.
- Menyediakan halaman detail khotbah berdasarkan slug.
- Menampilkan informasi khotbah sesuai data backend.

### Gallery Page

- Menampilkan album dan media dokumentasi gereja.
- Menyediakan halaman detail album berdasarkan slug.

### Announcements Page

- Menampilkan pengumuman gereja.
- Mendukung gambar atau e-flyer pengumuman.
- Menyediakan halaman detail pengumuman berdasarkan slug.

### Documents Page

- Menampilkan dokumen gereja yang tersedia untuk publik.

### Contact Page

- Menampilkan informasi kontak dan lokasi gereja.
- Menyediakan tombol Get Directions menuju lokasi gereja di Google Maps.

## Desain Antarmuka

Frontend menggunakan pendekatan desain modern dan sinematik dengan karakter visual JKI Home Church:

- Dominasi warna gelap dan charcoal.
- Aksen warm white dan gold.
- Tipografi dan tata letak yang konsisten.
- Tampilan responsif untuk desktop, tablet, dan mobile.
- Navigasi dan footer yang konsisten di halaman publik.
- Tombol utama menggunakan aksen gold.
- Gambar e-flyer mempertahankan proporsi visual agar konten tidak terpotong.

## Admin Panel dan Autentikasi

Fondasi Admin Panel telah dikembangkan untuk mendukung pengelolaan website.

Fondasi autentikasi mencakup:

- Pengelolaan autentikasi melalui context/provider dan custom hook.
- Access token dikelola di React state.
- Integrasi login dengan backend.
- Integrasi refresh token dan logout.
- Protected route untuk membatasi akses ke area /admin.

Catatan:

- Integrasi frontend harus mengikuti mekanisme keamanan session backend.
- Alur login, refresh session, logout, dan protected route tetap perlu diverifikasi melalui pengujian end-to-end.
- Fondasi autentikasi tidak berarti seluruh fitur Admin Panel telah selesai.

## Rencana Pengembangan — Website Management

Website Management direncanakan sebagai bagian utama Admin Panel.

Tujuannya adalah agar konten dan informasi website dapat dikelola melalui dashboard Admin tanpa harus mengubah source code frontend secara manual.

Ruang lingkup pengembangan:

| Modul | Rencana Fitur |
| --- | --- |
| Dashboard | Ringkasan informasi dan aktivitas website. |
| Theme Management | Pengelolaan tema tahunan dan bulanan. |
| Devotional Management | Pengelolaan renungan harian. |
| Speaker Management | Pengelolaan data pembicara. |
| Service Schedule Management | Pengelolaan jadwal dan kegiatan gereja. |
| Sermon Management | Pengelolaan konten khotbah. |
| Speaker Flyer Management | Pengelolaan e-flyer pembicara. |
| Gallery Management | Pengelolaan album dan media galeri. |
| Announcement Management | Pengelolaan pengumuman dan e-flyer. |
| Church Documents Management | Pengelolaan dokumen gereja. |
| Church Settings | Pengelolaan informasi dan identitas gereja. |
| Homepage Settings | Pengelolaan konten dan pengaturan halaman Home. |
| Media Management | Pengelolaan media website. |
| System Settings | Pengaturan sistem dan akun Admin. |
| Admin Activity Logs | Pencatatan aktivitas Admin. |

### Pengelolaan Akun Admin

Sistem direncanakan mendukung proses serah terima akun Admin ketika pengelola website atau kepengurusan gereja berganti.

Rencana mekanisme:

- Penerus menerima kredensial sementara dari Admin sebelumnya.
- Penerus diwajibkan mengganti password pada login pertama.
- Perubahan password normal memerlukan password saat ini.
- Password harus memenuhi aturan keamanan yang ditentukan.
- Session dan refresh token lama harus diinvalidate setelah perubahan password.
- Aktivitas perubahan akun dicatat melalui Admin Activity Logs.
- Password dan kredensial sensitif tidak boleh dicatat dalam activity logs.

Mekanisme ini merupakan ruang lingkup pengembangan, bukan pernyataan bahwa seluruh fiturnya sudah tersedia.

## Status Pengembangan

### Website Publik

Halaman utama website publik telah dikembangkan dan diintegrasikan dengan endpoint konten publik backend.

Penyempurnaan UI/UX, integrasi konten, dan pengembangan komponen tetap dilakukan mengikuti kebutuhan website.

### Admin Panel

Fondasi autentikasi dan proteksi route telah dikembangkan.

Pengembangan antarmuka Admin Panel dan modul Website Management dilakukan secara bertahap.

### Website Management

Modul pengelolaan konten dan pengaturan website direncanakan mengikuti kebutuhan operasional JKI Home Church serta endpoint backend yang tersedia.

## Catatan Pengembangan

- Dependency dikelola menggunakan npm.
- package-lock.json harus dipertahankan untuk konsistensi instalasi.
- Folder node_modules/ dan hasil build dist/ tidak disertakan dalam Git.
- Jangan memasukkan file .env atau kredensial privat ke repository.
- Perubahan frontend harus melewati pemeriksaan npm run lint dan npm run build.
- Endpoint dan kontrak API harus mengikuti implementasi backend yang tersedia.
- Fitur yang masih direncanakan harus dibedakan dari fitur yang sudah diimplementasikan.
- Dokumentasi ini khusus untuk aplikasi frontend di folder frontend/.

---

Dokumentasi ini diperbarui mengikuti perkembangan implementasi website publik, fondasi Admin Panel, dan rencana pengembangan Website Management JKI Home Church.

## Implementasi Terbaru — Desember 2026

### Content Management

Modul berikut sudah tersedia pada Admin Panel:

- **Themes:** CRUD Annual Theme dan Monthly Theme, termasuk status publikasi. Annual Theme terintegrasi dengan Homepage dan Annual Theme Bar.
- **Devotionals:** Pengelolaan renungan harian.
- **Speakers & Flyers:** Pengelolaan E-Flyer pembicara, upload, aktivasi, dan penghapusan.
- **Service Schedules:** Pengelolaan jadwal ibadah dan kegiatan gereja.
- **Sermons:** Pengelolaan konten khotbah.
- **Gallery:** Pengelolaan album, kategori, dan foto.
- **Announcements:** Pengelolaan pengumuman beserta kategori dan media.

### Modul Website Management yang Telah Selesai

Keempat modul berikut sudah diimplementasikan pada Admin Panel:

#### 1. Homepage Settings

- Pengaturan Hero Section.
- Pemilihan Featured Announcement.
- Pengaturan visibilitas section Homepage.
- Pemilihan gambar Hero dari Media Library.

#### 2. Church Settings

- Identitas dan deskripsi gereja.
- History, vision, mission, core values, dan ministries.
- Alamat, telepon, WhatsApp, email, dan Google Maps.
- Pengaturan media sosial.
- Informasi afiliasi gereja beserta logo dan website.
- Pengelolaan Service Schedules.
- Data terintegrasi dengan halaman publik yang relevan.

#### 3. Church Documents

- Upload dan pengelolaan dokumen gereja.
- Kategori Susunan Organisasi Gereja, Legalitas Gereja, dan Informasi Persembahan.
- Pengaturan judul, deskripsi, dan status publikasi.
- Edit dan hapus dokumen.

#### 4. Media Library

- Pengelolaan aset media website.
- Upload dan pencarian file.
- Pengelolaan foto dan media untuk kebutuhan website.
- Integrasi media dengan fitur Gallery dan pengaturan website.

### Implementasi Homepage dan Website Publik

- **Homepage Parallax:** Efek parallax pada Hero dan About Section saat halaman digulir.
- **Annual Theme Integration:** Tema tahunan diambil dari public theme API dan mengikuti tema berstatus Published.
- **Annual Theme Bar:** Bar tetap di bagian bawah viewport pada seluruh halaman publik.
- **Dynamic Annual Theme:** Perubahan Annual Theme melalui Admin diperbarui pada Homepage dan Annual Theme Bar setelah halaman publik dimuat ulang.
- **Speaker Flyers Integration:** E-Flyer aktif ditampilkan pada Homepage dan Services.
- **Dynamic Church Settings:** Informasi gereja digunakan pada Footer, Contact, dan About sesuai kebutuhan halaman.
- **Responsive Navbar:** Navigasi publik mendukung tampilan desktop dan mobile.
- **Contact Page:** Informasi kontak dan pesan sambutan terintegrasi dengan data gereja.

Monthly Theme tetap dikelola melalui Admin Panel. Informasi tema bulanan untuk pengunjung disampaikan melalui E-Flyer pada halaman Services, tanpa menambahkan tampilan Monthly Theme terpisah.

### Status Website Management

Website Management bukan lagi sekadar rencana pengembangan. Homepage Settings, Church Settings, Church Documents, dan Media Library sudah memiliki halaman Admin dan integrasi backend sesuai fungsi masing-masing.

Dokumentasi ini memperbarui status pada bagian roadmap sebelumnya. Fitur yang belum diimplementasikan tetap dianggap sebagai rencana pengembangan.\n

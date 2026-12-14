<!-- markdownlint-disable MD013 -->

# JKI Home Church Backend

## 1. Gambaran Proyek

JKI Home Church Backend adalah REST API yang dibangun untuk mendukung website JKI Home Church serta sistem administrasi konten melalui Admin Panel.

Backend ini menangani pengelolaan konten gereja, autentikasi administrator, jadwal pelayanan, tema bulanan, renungan harian, media, pengumuman, dokumen gereja, serta berbagai konfigurasi website.

Backend dirancang dengan pemisahan tanggung jawab antara routes, controllers, services, middleware, configuration, database, dan background jobs agar sistem mudah dipelihara dan dikembangkan.

### Fungsi Utama

- Menyediakan API untuk website publik.
- Menyediakan API untuk Admin Panel.
- Mengelola autentikasi dan session administrator.
- Mengelola konten gereja.
- Mengelola media dan upload file.
- Menyediakan background workers untuk proses otomatis.
- Menghubungkan aplikasi dengan PostgreSQL.
- Menyediakan validasi, keamanan, dan kontrol akses API.

---

## 2. Teknologi

| Teknologi | Fungsi |
| --- | --- |
| Node.js | Runtime backend |
| Express.js | Web framework |
| PostgreSQL | Database |
| pg | PostgreSQL client |
| bcrypt | Password hashing |
| JWT | Authentication tokens |
| Cookie Parser | Cookie handling |
| Helmet | HTTP security headers |
| CORS | Cross-origin access control |
| express-rate-limit | Rate limiting |
| Cloudinary | Media storage |
| dotenv | Environment configuration |

---

## 3. Arsitektur Backend

Backend menggunakan struktur modular dengan pemisahan tanggung jawab.

    Client / Website / Admin Panel
                |
                v
            Express App
                |
                v
              Routes
                |
                v
           Controllers
                |
                v
             Services
                |
                v
            PostgreSQL

Middleware digunakan untuk menangani autentikasi, validasi request, CSRF protection, upload handling, dan error handling.

Background jobs digunakan untuk proses otomatis yang berjalan di luar request-response cycle.

### Layer Responsibilities

#### Routes

Menentukan endpoint API, HTTP methods, middleware, dan controller yang menangani request.

#### Controllers

Menangani request dan response HTTP serta menghubungkan request dengan service.

#### Services

Menangani business logic, database operations, dan proses internal aplikasi.

#### Middleware

Menangani authentication, validation, security, request processing, dan error handling.

#### Configuration

Menangani konfigurasi aplikasi, database, authentication, dan layanan eksternal.

#### Jobs

Menjalankan proses background secara otomatis.

---

## 4. Struktur Backend

Struktur backend utama:

    backend/
    ├── src/
    │   ├── app.js
    │   ├── config/
    │   │   ├── auth.js
    │   │   ├── cloudinary.js
    │   │   ├── database.js
    │   │   └── env.js
    │   ├── controllers/
    │   ├── jobs/
    │   │   └── theme-publisher.job.js
    │   ├── middleware/
    │   ├── routes/
    │   ├── services/
    │   └── utils/
    ├── sql/
    │   ├── migrations/
    │   └── seeds/
    ├── scripts/
    │   ├── create-admin.js
    │   └── test-db.js
    ├── server.js
    ├── package.json
    ├── API_DOCUMENTATION.md
    └── API_ENDPOINT_CHECKLIST.md

### Directory Responsibilities

| Directory / File | Fungsi |
| --- | --- |
| `src/app.js` | Express application setup, middleware dan route registration |
| `src/config/` | Konfigurasi aplikasi dan layanan |
| `src/controllers/` | HTTP request dan response handlers |
| `src/jobs/` | Background jobs |
| `src/middleware/` | Authentication, validation, security dan error handling |
| `src/routes/` | API route definitions |
| `src/services/` | Business logic dan database operations |
| `src/utils/` | Directory untuk shared utilities |
| `sql/migrations/` | Database migrations |
| `sql/seeds/` | Directory untuk seed data |
| `scripts/` | Utility scripts |
| `server.js` | Server entry point |

---

## 5. Environment Configuration

Backend menggunakan environment variables untuk konfigurasi runtime, database, authentication, dan layanan eksternal.

Environment variables dimuat melalui `dotenv` dari file `.env` di directory backend.

### Required Environment Variables

| Variable | Fungsi |
| --- | --- |
| `NODE_ENV` | Environment aplikasi |
| `PORT` | Port HTTP server |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_ACCESS_SECRET` | Access token signing secret |
| `JWT_REFRESH_SECRET` | Refresh token signing secret |
| `CLIENT_ORIGIN` | Origin frontend yang diizinkan |

### Optional Environment Variables

| Variable | Fungsi |
| --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud identifier |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Cloudinary configuration bersifat optional untuk startup backend secara keseluruhan. Namun, operasi yang membutuhkan Cloudinary memerlukan konfigurasi Cloudinary yang sesuai.

### Environment Validation

Configuration validation mencakup:

- Validasi `NODE_ENV`.
- Validasi numeric port.
- Validasi database configuration.
- Validasi JWT secrets.
- JWT secrets harus memiliki panjang minimal 32 karakter.
- Access dan refresh secrets harus berbeda.
- Validasi `CLIENT_ORIGIN`.
- `CLIENT_ORIGIN` harus berupa HTTP atau HTTPS origin yang valid tanpa path.

Environment configuration harus disimpan secara lokal atau melalui environment deployment.

Jangan memasukkan file `.env`, password, API secrets, JWT secrets, maupun credential database ke repository.

---

## 6. Database & Migration Inventory

Backend menggunakan PostgreSQL sebagai database utama.

Database schema dikelola melalui SQL migrations yang tersimpan di:

`backend/sql/migrations/`

### Migration Inventory

| Migration | Description |
| --- | --- |
| `001_foundation.sql` | Foundation database |
| `002_admins.sql` | Administrator table |
| `003_admin_sessions_and_refresh_tokens.sql` | Admin sessions dan refresh tokens |
| `004_media.sql` | Media management |
| `005_themes_and_devotionals.sql` | Themes dan devotionals |
| `006_speakers.sql` | Speakers |
| `007_service_schedules.sql` | Service schedules foundation |
| `008_sermons.sql` | Sermons |
| `009_gallery.sql` | Gallery |
| `010_announcements.sql` | Announcements |
| `011_homepage_settings.sql` | Homepage settings |
| `012_church_settings.sql` | Church settings |
| `013_church_documents.sql` | Church documents |
| `014_admin_activity_logs.sql` | Admin activity logs |
| `015_scheduler_and_gallery_indexes.sql` | Scheduler dan gallery indexes |
| `016_unique_devotional_date.sql` | Unique devotional date constraint |
| `017_speaker_flyers.sql` | Speaker flyers |
| `018_media_deletion_lifecycle.sql` | Media deletion lifecycle |
| `019_service_schedule_items.sql` | Service schedule items |
| `020_announcement_categories.sql` | Announcement categories |

### Migration Policy

Database changes harus dikelola melalui migration files.

Migration yang sudah diterapkan tidak boleh diubah secara langsung untuk memperbaiki schema yang sudah berjalan.

Apabila terdapat perubahan schema, buat migration baru dengan nomor berikutnya.

Migration files digunakan untuk menjaga konsistensi database structure antara development dan deployment environments.

---

## 7. Implemented Backend Modules

Backend memiliki modul-modul berikut yang telah memiliki implementasi source.

### 7.1 Admin Authentication

Mengelola autentikasi administrator dan session lifecycle.

Fitur meliputi:

- Admin login.
- Access token.
- Refresh token.
- Session management.
- Logout.
- Password-related authentication services.
- Authentication middleware.
- Protected admin routes.

Authentication menggunakan JWT serta mekanisme refresh token dan session management.

### 7.2 Theme Management

Mengelola tema tahunan dan tema bulanan gereja.

Fitur meliputi:

- Public theme retrieval.
- Admin theme management.
- Theme publication scheduling.
- Theme publishing background job.

### 7.3 Devotional Management

Mengelola renungan harian.

Fitur meliputi:

- Public devotional retrieval.
- Admin devotional management.
- Devotional validation.
- Date-based devotional management.

### 7.4 Admin Dashboard

Menyediakan backend support untuk Admin Dashboard.

Modul ini menghubungkan dashboard dengan data dan service yang dibutuhkan untuk administrasi website.

### 7.5 Media Management

Mengelola media yang digunakan oleh website dan Admin Panel.

Fitur meliputi:

- Media upload.
- Media listing.
- Media management.
- Cloudinary integration.
- Media deletion lifecycle.
- Background deletion processing.

### 7.6 Speaker Flyers

Mengelola e-flyer pembicara yang digunakan untuk informasi pelayanan dan jadwal pembicara.

### 7.7 Service Schedule

Mengelola informasi jadwal pelayanan gereja melalui Admin Panel.

Modul ini mendukung pengelolaan informasi jadwal pelayanan berbasis CRUD.

### 7.8 Announcements

Mengelola pengumuman gereja.

Fitur meliputi:

- Public announcements.
- Admin announcement management.
- Announcement validation.
- Announcement categories.

### 7.9 Homepage Settings

Mengelola konfigurasi dan konten yang berkaitan dengan homepage website.

### 7.10 Church Documents

Mengelola dokumen gereja yang dapat ditampilkan melalui website.

Fitur meliputi:

- Public document access.
- Admin document management.
- Document upload handling.
- Document validation.
- Document-related middleware.

### 7.11 Sermons

Modul Sermons telah memiliki implementasi source backend, termasuk route, controller, service, dan integration pada aplikasi.

Modul ini menyediakan backend foundation untuk pengelolaan sermon content.

### 7.12 Gallery

Modul Gallery telah memiliki implementasi source backend, termasuk route, controller, service, dan integration pada aplikasi.

Modul ini menyediakan backend foundation untuk pengelolaan gallery content dan mendukung integrasi dengan media management.

### 7.13 Church Settings

Modul Church Settings telah memiliki implementasi source backend, termasuk route, controller, service, validation, dan integration pada aplikasi.

Modul ini menyediakan backend foundation untuk pengelolaan konfigurasi gereja.

### 7.14 Admin Activity Logs

Backend memiliki activity logging infrastructure melalui migration dan implementasi service yang berkaitan dengan pencatatan aktivitas administrator.

Implementasi query API untuk membaca dan mengelola activity logs belum diverifikasi secara menyeluruh.

---

## 8. API Documentation

Dokumentasi API backend dipisahkan dari README agar endpoint details dapat dipelihara secara independen.

### API Documentation

`backend/API_DOCUMENTATION.md`

Dokumen ini berisi referensi API backend, termasuk endpoint, request, response, authentication, dan informasi teknis yang relevan berdasarkan implementasi.

### API Endpoint Checklist

`backend/API_ENDPOINT_CHECKLIST.md`

Dokumen ini digunakan untuk tracking dan review implementasi endpoint backend.

Checklist membantu membedakan endpoint yang telah diimplementasikan, yang telah diverifikasi, serta bagian yang masih memerlukan pemeriksaan.

---

## 9. Scheduler & Background Workers

Backend memiliki background processes yang dijalankan oleh server.

### Theme Publisher Job

File:

`backend/src/jobs/theme-publisher.job.js`

Theme publisher digunakan untuk menangani proses publikasi tema secara otomatis sesuai mekanisme scheduling yang diimplementasikan.

Job diinisialisasi setelah server berhasil melakukan startup.

### Media Deletion Worker

Media deletion worker digunakan untuk menangani proses media deletion lifecycle.

Worker diinisialisasi pada startup server dan dihentikan ketika proses graceful shutdown dilakukan.

Background processing digunakan untuk menghindari ketergantungan terhadap proses deletion yang harus selalu diselesaikan secara langsung dalam HTTP request.

### Worker Lifecycle

Startup:

1. Database connectivity check.
2. HTTP server initialization.
3. Theme publisher initialization.
4. Media deletion worker initialization.

Shutdown:

1. Stop theme publisher.
2. Stop media deletion worker.
3. Close HTTP server.
4. Close database pool.

---

## 10. Development & Testing

### Install Dependencies

Jalankan dari directory backend:

    npm install

### Run Development Server

    npm run dev

### Run Production Server

    npm start

### Test Database Connection

    npm run test-db

Database test script melakukan pemeriksaan database connection dan query dasar untuk memastikan database dapat diakses.

### Create Administrator

    npm run admin:create

Admin creation script menyediakan proses pembuatan administrator melalui terminal.

Security controls yang diterapkan pada proses ini meliputi:

- Password hashing menggunakan bcrypt.
- bcrypt rounds 12.
- Minimum password length 12 characters.
- Maximum password size 72 UTF-8 bytes.
- Password confirmation.
- Email validation.
- Transaction-based insertion.
- Exclusive database lock.
- Pembatasan administrator berdasarkan mekanisme yang diimplementasikan.

Script menolak pembuatan administrator baru apabila administrator telah tersedia sesuai aturan sistem.

### Testing Status

Testing dan validation backend dilakukan melalui development workflow, database checks, endpoint testing, serta review implementasi source.

Status endpoint dan hasil verifikasi harus merujuk kepada API documentation dan endpoint checklist.

Keberadaan implementasi source tidak secara otomatis berarti seluruh endpoint telah melalui pengujian end-to-end.

---

## 11. Security & Reliability

Backend menerapkan beberapa mekanisme security dan reliability.

### HTTP Security

- Helmet.
- CORS configuration.
- Restricted allowed origins.
- Credentials-enabled CORS.
- Request parsing limits.

### Authentication

- JWT-based authentication.
- Access token.
- Refresh token.
- Session management.
- Protected admin routes.

### Cookie Security

Refresh cookie menggunakan konfigurasi security yang mencakup:

- HttpOnly.
- Secure.
- SameSite Strict.
- Restricted cookie path.

### CSRF Protection

Backend menggunakan CSRF protection middleware untuk menangani proteksi request sesuai mekanisme yang diimplementasikan.

### Request Validation

Validation middleware digunakan untuk menangani validasi request pada modul-modul yang relevan.

### Rate Limiting

Backend menggunakan express-rate-limit sebagai bagian dari security infrastructure.

### Password Security

Password administrator disimpan melalui bcrypt hashing dan tidak disimpan sebagai plain text.

### Database Reliability

- PostgreSQL connection pooling.
- Connection timeout.
- Idle timeout.
- Database connectivity checks.
- Graceful shutdown.

### Error Handling

Backend memiliki centralized error handling middleware serta not-found middleware untuk menangani error dan request yang tidak ditemukan.

---

## 12. Backend Development Roadmap

Pengembangan backend dapat dilanjutkan melalui beberapa tahap.

### Verification

- Melakukan verifikasi endpoint secara menyeluruh.
- Memastikan API documentation sesuai dengan source.
- Melengkapi API endpoint checklist.
- Melakukan integration testing.

### Module Review

- Review implementasi Sermons.
- Review implementasi Gallery.
- Review implementasi Church Settings.
- Review activity logs query capabilities.

### Reliability

- Melakukan pengujian background workers.
- Memastikan graceful shutdown.
- Memastikan media deletion lifecycle berjalan sesuai kebutuhan.
- Memastikan deployment configuration sesuai environment.

### Maintenance

- Menjaga migration consistency.
- Memelihara dokumentasi.
- Memperbarui endpoint checklist.
- Melakukan security review secara berkala.

Roadmap dapat berubah sesuai kebutuhan pengembangan website dan Admin Panel.

---

## 13. Project Status Summary

JKI Home Church Backend telah memiliki foundation backend yang mencakup application architecture, database migrations, authentication, content management, media handling, administration modules, background jobs, dan security middleware.

Implemented source modules mencakup:

- Admin Authentication.
- Admin Dashboard.
- Themes.
- Devotionals.
- Media.
- Speaker Flyers.
- Service Schedules.
- Announcements.
- Homepage Settings.
- Church Documents.
- Sermons.
- Gallery.
- Church Settings.
- Activity Logging Infrastructure.

Status verifikasi endpoint dan testing tetap mengacu kepada dokumentasi API serta endpoint checklist.

### Backend Documentation

- [API Documentation](./API_DOCUMENTATION.md)
- [API Endpoint Checklist](./API_ENDPOINT_CHECKLIST.md)

### Historical Development Checkpoint

`633fa2f`

Checkpoint ini merupakan historical development reference terkait tahap pengembangan Church Documents, bukan penanda commit terbaru.

---

JKI Home Church Backend — Backend API for JKI Home Church Website and Administration System.

---

## 14. Implementasi Terbaru — Desember 2026

Bagian ini mencatat perkembangan backend setelah dokumentasi terakhir diperbarui pada 1 Desember 2026.

### Church Settings Integration

- Church Settings API telah diimplementasikan untuk pengelolaan konfigurasi gereja.
- Mendukung pengelolaan identitas, profil, informasi kontak, media sosial, dan informasi afiliasi gereja.
- Data tersedia melalui integrasi API publik dan Admin Panel.
- Validasi request dan pemisahan routes, controllers, serta services diterapkan sesuai arsitektur backend.

### Public Website and Content API Integration

- Integrasi API publik untuk kebutuhan website JKI Home Church.
- Menghubungkan data konten dan konfigurasi backend dengan halaman publik.
- Mendukung pengambilan data Church Settings dan konten website melalui public API.

### Admin Gallery Management

- Pengelolaan album Gallery melalui Admin Panel.
- Pengelolaan foto dalam album.
- Integrasi dengan Media Management.
- Mendukung kebutuhan pengelolaan dokumentasi foto gereja.

### Documentation and Verification Notes

Perkembangan implementasi di atas melengkapi modul Church Settings, Public Content API, dan Gallery yang telah tercantum pada bagian sebelumnya.

Status implementasi source tidak otomatis menyatakan seluruh endpoint telah lulus pengujian end-to-end. Verifikasi endpoint tetap mengacu pada API Documentation dan API Endpoint Checklist.

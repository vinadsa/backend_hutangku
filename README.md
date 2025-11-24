# Hutangku Backend API

Backend sederhana berbasis Express + PostgreSQL dengan arsitektur MVC ringan untuk mengelola autentikasi pengguna dan data hutang.

## Menjalankan Proyek

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Konfigurasi lingkungan** – salin `.env.example` menjadi `.env` lalu sesuaikan kredensial database/JWT.
3. **Siapkan database**
   ```bash
   npm run db:setup
   ```
4. **Jalankan server**
   ```bash
   npm run dev
   ```

## Arsitektur Singkat

```
src/
├── controllers/    # Logika request (auth & loans)
├── middleware/     # Middleware JWT
├── migrations/     # Schema & seeder
├── models/         # Query ke PostgreSQL
├── routes/         # Definisi endpoint Express
└── db.js           # Pool koneksi PostgreSQL
```

## Daftar API
Semua endpoint JSON, server hanya menyediakan API.

| Endpoint | Method | Deskripsi |
| --- | --- | --- |
| `/api/auth/register` | POST | Registrasi user baru (name, email, password, phone_number). |
| `/api/auth/login` | POST | Login dan menerima data user saja (tanpa JWT). |
| `/api/loans/as-lender` | GET | **Protected (X-User-Id)**. Daftar hutang yang dibuat user (orang lain berhutang pada kita). |
| `/api/loans/as-borrower` | GET | **Protected (X-User-Id)**. Daftar hutang yang user miliki ke orang lain. |
| `/api/loans/:loanId` | GET | **Protected (X-User-Id)**. Detail hutang tertentu jika user terlibat. |
| `/api/loans/:loanId/status` | PATCH | **Protected (X-User-Id)**. Ubah status hutang (`Pending`, `Paid`, `Overdue`) – hanya pemberi hutang yang boleh.

### Contoh Payload
- **Register**
  ```json
  {
    "name": "Andri",
    "email": "andri@hutangku.id",
    "password": "Secret123!",
    "phone_number": "0812xxxx"
  }
  ```
- **Login**
  ```json
  {
    "email": "andri@hutangku.id",
    "password": "Secret123!"
  }
  ```
- **Set Status Hutang**
  ```json
  {
    "status": "Paid"
  }
  ```

### Autentikasi
Untuk kebutuhan proof-of-concept, cukup kirimkan header `X-User-Id` berisi `id` user (dari hasil register/login). Middleware akan memuat user tersebut dari database tanpa JWT.

## Seeder Default
Menjalankan `npm run db:seed` menambahkan 4 user demo (password `Secret123!`) serta beberapa hutang contoh sehingga API bisa langsung dicoba.

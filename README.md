<div align="center">

<img src="./docs/assets/banner.svg" alt="Bakul Souvenir Ponorogo Banner" width="100%" />

<br />
<br />

<p>
  <img src="https://img.shields.io/badge/Next.js-16.4.3-092328?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16.4.3" />
  <img src="https://img.shields.io/badge/React-19.3-1A4241?style=flat-square&logo=react&logoColor=8BBB92" alt="React 19.3" />
  <img src="https://img.shields.io/badge/TypeScript-5-12544F?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-1A4241?style=flat-square&logo=tailwindcss&logoColor=8BBB92" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Prisma-7.10.1-092328?style=flat-square&logo=prisma&logoColor=white" alt="Prisma 7.10.1" />
  <img src="https://img.shields.io/badge/MySQL-8-12544F?style=flat-square&logo=mysql&logoColor=white" alt="MySQL 8" />
  <img src="https://img.shields.io/badge/Zod-4-1A4241?style=flat-square&logo=zod&logoColor=8BBB92" alt="Zod 4" />
  <img src="https://img.shields.io/badge/Midtrans-Snap-2A835F?style=flat-square&logo=contactlesspayment&logoColor=white" alt="Midtrans Snap" />
</p>

<p>
  <strong>Platform katalog produk, transaksi pembayaran Midtrans, live chat pelanggan, dan panel admin dalam satu aplikasi Next.js terpadu berbasis pemisahan hostname.</strong>
</p>

<p>
  <a href="#ringkasan">Ringkasan</a> ·
  <a href="#identitas-visual--logo">Logo</a> ·
  <a href="#fitur-utama">Fitur</a> ·
  <a href="#arsitektur">Arsitektur</a> ·
  <a href="#stack-teknologi">Stack</a> ·
  <a href="#memulai">Memulai</a> ·
  <a href="#peta-rute">Rute</a> ·
  <a href="#skema-database">Database</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#panduan-kontribusi">Kontribusi</a>
</p>

</div>

---

<h2 id="ringkasan"><img src="./docs/assets/icons/overview.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Ringkasan</h2>

**Bakul Souvenir** adalah aplikasi web *full-stack* untuk bisnis souvenir custom di Ponorogo yang menggabungkan pengalaman belanja pelanggan dan sistem manajemen toko dalam satu deployment, satu basis kode, dan satu database MySQL.

Dua area utama dipisahkan secara otomatis pada tingkat hostname melalui `src/proxy.ts`:

| Area | Host Production | Host Lokal | Tanggung Jawab |
| :--- | :--- | :--- | :--- |
| **Katalog Publik** | `bakulsouvenir.com` | `http://localhost:3000` | Landing page, katalog produk, detail, keranjang, checkout Midtrans, riwayat pesanan, dan live chat pelanggan. |
| **Panel Admin** | `admin.bakulsouvenir.com` | `http://admin.localhost:3000/admin` | CRUD produk & gambar, group/opsi filter dinamis, manajemen pesanan, CMS beranda, dan inbox live chat admin. |

Domain `www.bakulsouvenir.com` selalu dialihkan secara permanen (`308`) ke domain utama melalui internal rewrite ke `/api/internal/redirect`.

---

<h2 id="identitas-visual--logo"><img src="./docs/assets/icons/palette.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Identitas Visual & Logo</h2>

Aset logo resmi tersimpan pada direktori `public/` dan dapat digunakan ulang untuk metadata, header, invoice, maupun materi dokumentasi:

<div align="center">

| Crest Emblem | Wordmark Utama | Monogram Kompak |
| :---: | :---: | :---: |
| <img src="./public/bakul-souvenir-crest.png" alt="Bakul Souvenir Crest" width="140" /> | <img src="./public/bakul-souvenir-logo.png" alt="Bakul Souvenir Logo" width="140" /> | <img src="./public/bakul-souvenir-bs-logo.png" alt="Bakul Souvenir BS Monogram" width="128" /> |
| `public/bakul-souvenir-crest.png` | `public/bakul-souvenir-logo.png` | `public/bakul-souvenir-bs-logo.png` |
| `1024 x 1035` · Lambang perisai & identitas resmi | `1080 x 1080` · Logo tipografi & tagline | `298 x 315` · Ikon kompak BS |

</div>

**Palet Warna Merek** *(selaras dengan `DESIGN.md`)*:

<p>
  <img src="https://img.shields.io/badge/Dark_Navy_Teal-%23092328-092328?style=flat-square" alt="#092328" />
  <img src="https://img.shields.io/badge/Header_Teal-%231A4241-1A4241?style=flat-square" alt="#1A4241" />
  <img src="https://img.shields.io/badge/Deep_Teal-%2312544F-12544F?style=flat-square" alt="#12544F" />
  <img src="https://img.shields.io/badge/Emerald-%232A835F-2A835F?style=flat-square" alt="#2A835F" />
  <img src="https://img.shields.io/badge/Soft_Sage-%238BBB92-8BBB92?style=flat-square&logoColor=092328" alt="#8BBB92" />
  <img src="https://img.shields.io/badge/Warm_Beige-%23D8D2C6-D8D2C6?style=flat-square" alt="#D8D2C6" />
  <img src="https://img.shields.io/badge/Off_White-%23ECE5DD-ECE5DD?style=flat-square" alt="#ECE5DD" />
</p>

---

<h2 id="fitur-utama"><img src="./docs/assets/icons/features.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Fitur Utama</h2>

<table>
  <tr>
    <td width="50%" valign="top">
      <h4><img src="./docs/assets/icons/store.svg" width="18" height="18" align="absmiddle" alt="" /> &nbsp;Katalog & Beranda Publik</h4>
      <ul>
        <li>Landing page dinamis yang dikelola dari panel admin (tentang kami, produk unggulan, dokumentasi, kontak, dan lokasi peta).</li>
        <li>Daftar produk <code>/produk</code> dengan pencarian, filter multi-select &amp; single-select, pengurutan, dan pagination.</li>
        <li>Halaman detail <code>/produk/[slug]</code> dengan dukungan HTTP <code>404</code> nyata untuk produk <code>DRAFT</code>, <code>ARCHIVED</code>, atau slug tidak tersedia.</li>
        <li>Caching katalog dengan Next.js <code>use cache</code> + tag <code>catalog:products</code> dan <code>catalog:filters</code> yang diperbarui seketika via <code>updateTag()</code>.</li>
        <li>SEO canonical URL dan structured data JSON-LD berbasis <code>SITE_URL</code>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4><img src="./docs/assets/icons/cart.svg" width="18" height="18" align="absmiddle" alt="" /> &nbsp;Akun Pelanggan, Keranjang & Checkout</h4>
      <ul>
        <li>Registrasi dan login khusus pelanggan (<code>CUSTOMER</code>) di <code>/register</code> dan <code>/login</code>, terpisah dari login admin.</li>
        <li>Keranjang belanja persisten berbasis database (<code>CartItem</code>) dengan dukungan kuantitas dan catatan custom per produk.</li>
        <li>Halaman <code>/checkout</code> multi-item lengkap dengan data pembeli dan alamat pengiriman.</li>
        <li>Halaman riwayat pesanan pelanggan di <code>/pesanan</code> serta konfirmasi pesanan publik bertoken aman di <code>/pesanan/[orderId]?token=...</code> (<code>noindex</code>).</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4><img src="./docs/assets/icons/payment.svg" width="18" height="18" align="absmiddle" alt="" /> &nbsp;Pembayaran Midtrans & Webhook</h4>
      <ul>
        <li>Integrasi <strong>Midtrans Snap</strong> (<code>midtrans-client</code> + <code>snap.js</code>) dengan fallback <code>redirect_url</code>.</li>
        <li>Total tagihan, subtotal, dan diskon kuantitas dihitung ulang secara <strong>server-side</strong> dari harga integer Rupiah di database.</li>
        <li>Status <code>PAID</code> hanya ditetapkan melalui webhook terverifikasi <code>POST /api/midtrans/notification</code> dengan validasi <code>signature_key</code> SHA-512.</li>
        <li>Audit dan idempotensi penuh melalui model <code>PaymentEvent</code> (<code>eventKey</code> unik) serta proteksi anti-downgrade status lunas.</li>
        <li>Kontak WhatsApp tetap tersedia untuk konsultasi cepat, bukan sebagai jalur pembayaran.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4><img src="./docs/assets/icons/admin.svg" width="18" height="18" align="absmiddle" alt="" /> &nbsp;Panel Admin & Live Chat</h4>
      <ul>
        <li>Autentikasi database-session khusus <code>ADMIN</code> dengan proteksi <code>requireAdmin()</code> di layout dan setiap Server Action.</li>
        <li>CRUD produk lengkap: nama, slug, deskripsi, harga Rupiah, stok, status, multi-gambar upload, dan relasi filter.</li>
        <li>CRUD group filter dan opsi filter secara dinamis (group sistem <code>tag</code> terkunci <code>MULTI_SELECT</code> dan tidak dapat dihapus).</li>
        <li>CMS beranda di <code>/admin/beranda</code> untuk pengaturan situs, produk unggulan, dan dokumentasi portofolio.</li>
        <li>Live chat dua arah (<code>/chat</code> &harr; <code>/admin/chat</code>) dengan konteks produk terkait dan endpoint pesan <code>GET /api/chat/messages</code>.</li>
      </ul>
    </td>
  </tr>
</table>

### Skema Diskon Kuantitas *(Server-Authoritative)*

Didefinisikan terpusat pada `src/features/payment/pricing.ts` sehingga pratinjau UI dan kalkulasi tagihan Midtrans selalu identik:

| Minimum Kuantitas | Diskon | Label UI |
| ---: | ---: | :--- |
| `50 pcs` | `5%` | Hemat 5% |
| `100 pcs` | `10%` | Hemat 10% |
| `500+ pcs` | `15%` | Hemat 15% |

---

<h2 id="arsitektur"><img src="./docs/assets/icons/architecture.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Arsitektur Multi-Host</h2>

Pemisahan trafik berdasarkan `Host` / `x-forwarded-host` dijalankan di `src/proxy.ts`. Autentikasi session tetap dilakukan di DAL (`requireAdmin()` / `getCurrentUser()`) dan masing-masing Server Action, bukan di proxy.

```mermaid
flowchart LR
    U[Pengunjung / Pelanggan] -->|bakulsouvenir.com| P["src/proxy.ts"]
    W[Trafik www] -->|www.bakulsouvenir.com| P
    A[Administrator] -->|admin.bakulsouvenir.com| P

    P -->|"rewrite internal -> 308"| R["/api/internal/redirect"]
    P -->|Host publik| PUB["(public) App Router<br/>/, /produk, /keranjang, /checkout,<br/>/pesanan, /chat, /login, /register"]
    P -->|Host admin| ADM["(admin) & (auth)<br/>/admin/login, /admin/produk, /admin/filter,<br/>/admin/pesanan, /admin/beranda, /admin/chat"]

    PUB --> SA[Server Actions & DAL]
    ADM --> SA
    MID[Midtrans Gateway] -->|"POST webhook (SHA-512)"| WH["/api/midtrans/notification"]

    SA --> DB[("MySQL 8<br/>via Prisma 7 + MariaDB Adapter")]
    WH --> DB
    SA --> MID
```

---

<h2 id="stack-teknologi"><img src="./docs/assets/icons/stack.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Stack Teknologi</h2>

| Lapisan | Teknologi | Peran |
| :--- | :--- | :--- |
| **Framework** | ![Next.js](https://img.shields.io/badge/Next.js-16.4.3-092328?style=flat-square&logo=nextdotjs&logoColor=white) | App Router, Cache Components, Partial Prefetching, React Compiler, Turbopack |
| **UI & Styling** | ![React](https://img.shields.io/badge/React-19.3-1A4241?style=flat-square&logo=react&logoColor=8BBB92) ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-12544F?style=flat-square&logo=tailwindcss&logoColor=white) | Komponen antarmuka modern, CSS utility-first v4 |
| **Design System** | ![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Radix-092328?style=flat-square&logo=shadcnui&logoColor=white) ![Radix](https://img.shields.io/badge/Radix_UI-Primitives-1A4241?style=flat-square&logo=radixui&logoColor=white) ![Lucide](https://img.shields.io/badge/Lucide-Icons-12544F?style=flat-square&logo=lucide&logoColor=white) | Preset `nova`, aksesibilitas ARIA, ikon vektor konsisten, font Geist & DM Serif Display |
| **Bahasa** | ![TypeScript](https://img.shields.io/badge/TypeScript-5-1A4241?style=flat-square&logo=typescript&logoColor=white) | Mode *strict*, type-safety menyeluruh dari database ke UI |
| **Validasi & Form** | ![Zod](https://img.shields.io/badge/Zod-4-12544F?style=flat-square&logo=zod&logoColor=white) | Validasi schema di server bersama Server Actions + `useActionState` |
| **Database & ORM** | ![MySQL](https://img.shields.io/badge/MySQL-8-092328?style=flat-square&logo=mysql&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-7.10.1-1A4241?style=flat-square&logo=prisma&logoColor=white) ![MariaDB](https://img.shields.io/badge/mariadb_driver-3.5-12544F?style=flat-square&logo=mariadb&logoColor=white) | Skema relasional, migrasi terkelola, `@prisma/adapter-mariadb` |
| **Autentikasi** | ![bcryptjs](https://img.shields.io/badge/bcryptjs-cost_12-092328?style=flat-square) | Database-session dengan token SHA-256 & cookie `HttpOnly` host-only |
| **Pembayaran** | ![Midtrans](https://img.shields.io/badge/Midtrans-Snap_API-2A835F?style=flat-square&logo=contactlesspayment&logoColor=white) | `midtrans-client`, `snap.js`, verifikasi webhook SHA-512 |
| **Kualitas Kode** | ![ESLint](https://img.shields.io/badge/ESLint-9-1A4241?style=flat-square&logo=eslint&logoColor=white) | `eslint-config-next`, `tsc --noEmit`, `tsx` |

---

<h2 id="memulai"><img src="./docs/assets/icons/terminal.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Memulai (Pengembangan Lokal)</h2>

### Prasyarat

- ![Node.js](https://img.shields.io/badge/Node.js-20.9%2B_(disarankan_24)-1A4241?style=flat-square&logo=nodedotjs&logoColor=white)
- ![MySQL](https://img.shields.io/badge/MySQL-8.x-12544F?style=flat-square&logo=mysql&logoColor=white) aktif dan dapat diakses
- ![npm](https://img.shields.io/badge/npm-Terpasang-092328?style=flat-square&logo=npm&logoColor=white)

### 1. Instalasi Dependency

```bash
npm install
```

### 2. Konfigurasi Environment

Salin template `.env.example` menjadi `.env`:

```powershell
# PowerShell (Windows)
Copy-Item .env.example .env
```

```bash
# Bash (Linux / macOS / Git Bash)
cp .env.example .env
```

Sesuaikan nilai di `.env` (jangan pernah commit `.env`):

| Variabel | Contoh Nilai Lokal | Keterangan |
| :--- | :--- | :--- |
| `DATABASE_URL` | `mysql://user:pass@127.0.0.1:3306/bakul_souvenir_ppl` | Connection string MySQL 8 |
| `SEED_ADMIN_EMAIL` | `admin@bakulsouvenir.local` | Email akun admin awal |
| `SEED_ADMIN_PASSWORD` | *(8-72 karakter)* | Password admin awal (digunakan saat seed pertama) |
| `SEED_ADMIN_NAME` | `Administrator` | Nama tampilan admin awal |
| `ADMIN_HOST` | `admin.localhost` | Hostname panel admin *(tanpa protokol & port)* |
| `PUBLIC_HOST` | `localhost` | Hostname katalog publik *(tanpa protokol & port)* |
| `ADMIN_URL` | `http://admin.localhost:3000` | Origin lengkap panel admin |
| `SITE_URL` | `http://localhost:3000` | Origin lengkap katalog publik |
| `MIDTRANS_SERVER_KEY` | `""` | Server key Midtrans *(server-only)* |
| `MIDTRANS_CLIENT_KEY` | `""` | Client key Midtrans *(server)* |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | `""` | Client key Midtrans untuk `snap.js` |
| `MIDTRANS_IS_PRODUCTION` | `"false"` | `"true"` hanya pada production |
| `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION` | `"false"` | Harus selaras dengan `MIDTRANS_IS_PRODUCTION` |

### 3. Persiapan Database & Seed

Buat database MySQL (sekali saja):

```sql
CREATE DATABASE bakul_souvenir_ppl
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Terapkan migrasi, generate Prisma Client, lalu jalankan seed:

```bash
npm run db:deploy
npm run db:seed
```

Seed bersifat *idempotent* dan membuat: **1 akun admin**, **1 group filter sistem (`tag` dengan 5 opsi)**, **5 produk contoh aktif**, **pengaturan situs default**, **dokumentasi beranda default**, serta **4 produk unggulan**. Seed tidak menimpa password admin yang sudah ada.

### 4. Jalankan Server Development

```bash
npm run dev
```

| Area | URL Lokal |
| :--- | :--- |
| Katalog Publik | [http://localhost:3000](http://localhost:3000) |
| Login Pelanggan | [http://localhost:3000/login](http://localhost:3000/login) |
| Panel Admin | [http://admin.localhost:3000/admin/login](http://admin.localhost:3000/admin/login) |

> **Catatan Host Lokal:** Browser modern umumnya meresolusi `*.localhost` ke `127.0.0.1`. Jika tidak didukung pada sistem tertentu, gunakan `admin.lvh.me:3000` dan sesuaikan `ADMIN_HOST` serta `ADMIN_URL`.

### Daftar Script npm

| Script | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan development server Next.js |
| `npm run build` | Menjalankan `prisma generate` (`prebuild`) lalu build production |
| `npm run start` | Menjalankan server hasil build production |
| `npm run lint` | Pemeriksaan ESLint |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run db:generate` | Generate Prisma Client ke `src/generated/prisma` |
| `npm run db:migrate` | `prisma migrate dev` + generate *(pengembangan)* |
| `npm run db:deploy` | Menerapkan migrasi existing + generate |
| `npm run db:seed` | Menjalankan `prisma/seed.ts` |
| `npm run db:studio` | Membuka Prisma Studio |
| `npm run db:reset` | Reset database, migrasi ulang, dan seed *(destruktif)* |

> Prisma Client hasil generate berada di `src/generated/prisma` (tidak di-commit). Jalankan `npm run db:generate` setelah clone, install, atau mengubah `prisma/schema.prisma`.

---

<h2 id="struktur-direktori"><img src="./docs/assets/icons/folder.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Struktur Direktori</h2>

```text
bakul-souvenir-png-ppl/
├── docs/assets/                  Aset banner, footer, dan ikon SVG dokumentasi
├── prisma/
│   ├── schema.prisma             Skema database MySQL (16 model, 6 enum)
│   ├── seed.ts                   Seed admin, filter sistem, produk, dan beranda
│   └── migrations/               Riwayat migrasi database
├── public/                       Logo resmi (crest, wordmark, monogram) & aset statis
└── src/
    ├── proxy.ts                  Host-based routing, redirect www/admin, cek 404 produk
    ├── app/
    │   ├── (public)/             Beranda, /produk, /keranjang, /checkout, /pesanan, /chat, /login, /register
    │   ├── (admin)/admin/        Shell & halaman admin (produk, filter, pesanan, beranda, chat)
    │   ├── (auth)/admin/login/   Login admin terpisah dari layout terproteksi
    │   ├── api/
    │   │   ├── chat/messages/    GET daftar pesan percakapan terautentikasi
    │   │   ├── internal/redirect/ Redirect permanen 308 untuk domain www
    │   │   └── midtrans/notification/ Webhook HTTP Midtrans (verifikasi SHA-512)
    │   └── uploads/[...path]/    Penyajian file gambar yang diunggah
    ├── components/
    │   ├── admin/                Shell, tabel, form, dialog, pagination admin
    │   ├── auth/                 Form login & register
    │   ├── catalog/              Filter, kartu produk, keranjang, checkout, skeleton
    │   ├── chat/                 Antarmuka chat pelanggan & balasan admin
    │   ├── public/               Header, footer, kontak/lokasi, menu akun publik
    │   └── ui/                   Komponen shadcn/ui berbasis Radix
    ├── features/
    │   ├── auth/                 Password bcrypt, session DB, DAL, rate limit, actions
    │   ├── cart/                 Server Actions keranjang pelanggan
    │   ├── catalog/              Tipe, repository publik/admin, cache tag, validasi, actions
    │   ├── chat/                 Server Actions percakapan & pesan
    │   ├── payment/              Midtrans client, pricing, order, webhook, validasi
    │   └── site/                 Pengaturan situs, produk unggulan, dokumentasi beranda
    ├── lib/                      Singleton Prisma, helper URL, format Rupiah, Snap, upload
    └── types/                    Deklarasi tipe untuk Midtrans client & Snap
```

---

<h2 id="peta-rute"><img src="./docs/assets/icons/routes.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Peta Rute</h2>

| Host | Rute | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| Publik | `/` | Publik | Landing page katalog dan portofolio |
| Publik | `/produk` | Publik | Daftar produk `ACTIVE` dengan cari, filter, urutkan, pagination |
| Publik | `/produk/[slug]` | Publik | Detail produk aktif; selain `ACTIVE` mengembalikan HTTP `404` |
| Publik | `/login` · `/register` | Publik | Masuk dan daftar akun pelanggan (`CUSTOMER`) |
| Publik | `/keranjang` | Pelanggan | Kelola item keranjang & catatan custom |
| Publik | `/checkout` | Pelanggan | Form pengiriman & pembuatan transaksi Midtrans Snap |
| Publik | `/pesanan` | Pelanggan | Riwayat pesanan milik pelanggan |
| Publik | `/pesanan/[orderId]` | Token | Konfirmasi & status pesanan via `?token=...` (`noindex`) |
| Publik | `/chat` | Pelanggan | Live chat konsultasi produk dengan admin |
| Publik | `/admin/*` | Redirect | Dialihkan permanen ke host admin |
| Admin | `/` | Redirect | Dialihkan ke `/admin` |
| Admin | `/admin` | Admin | Dialihkan ke `/admin/produk` |
| Admin | `/admin/login` | Publik | Halaman login khusus pengelola toko |
| Admin | `/admin/produk` | Admin | Daftar, cari, filter, urutkan, pagination produk |
| Admin | `/admin/produk/new` | Admin | Tambah produk baru |
| Admin | `/admin/produk/[id]/edit` | Admin | Edit produk, kelola gambar, dan hapus |
| Admin | `/admin/filter` | Admin | CRUD group filter |
| Admin | `/admin/filter/[groupId]` | Admin | CRUD opsi dalam group filter |
| Admin | `/admin/pesanan` | Admin | Daftar seluruh pesanan Midtrans |
| Admin | `/admin/pesanan/[id]` | Admin | Detail pesanan & riwayat notifikasi pembayaran |
| Admin | `/admin/beranda` | Admin | Pengaturan situs, kontak, lokasi, dan Tentang Kami |
| Admin | `/admin/beranda/produk-unggulan` | Admin | Kurasi produk unggulan beranda |
| Admin | `/admin/beranda/dokumentasi` | Admin | Kurasi dokumentasi & portofolio beranda |
| Admin | `/admin/chat` · `/admin/chat/[id]` | Admin | Inbox dan ruang balas live chat pelanggan |
| API | `POST /api/midtrans/notification` | Midtrans | Webhook pembayaran terverifikasi SHA-512 *(tanpa cache)* |
| API | `GET /api/chat/messages` | Auth | Mengambil daftar pesan percakapan |
| API | `GET /uploads/[...path]` | Publik | Menyajikan file unggahan gambar |
| Internal | `/api/internal/redirect` | Internal | Route target redirect `www` (origin dibatasi `SITE_URL`) |

---

<h2 id="skema-database"><img src="./docs/assets/icons/database.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Skema Database</h2>

Seluruh harga dan nominal disimpan sebagai bilangan bulat (`Int`) Rupiah tanpa desimal.

| Domain | Model | Deskripsi Singkat |
| :--- | :--- | :--- |
| **Katalog** | `Product` | Data utama produk (`slug` unik, `price`, `stock`, `status`: `DRAFT` / `ACTIVE` / `ARCHIVED`). |
| | `ProductImage` | Galeri gambar produk dengan penanda `isPrimary` dan urutan `sortOrder`. |
| | `FilterGroup` | Grup filter dinamis (`key` unik, `type`: `MULTI_SELECT` / `SINGLE_SELECT`, `isSystem`). |
| | `FilterOption` | Opsi per grup (unik `[groupId, slug]`, `isActive`, `sortOrder`). |
| | `ProductFilterValue` | Relasi *many-to-many* produk ke opsi filter (`onDelete: Cascade`). |
| **Akun & Keranjang** | `User` | Akun dengan `role` (`CUSTOMER` / `ADMIN`), `passwordHash` bcrypt, status aktif. |
| | `Session` | Token hash SHA-256 (`tokenHash` unik), masa aktif, IP, dan user agent. |
| | `CartItem` | Item keranjang unik per `[userId, productId]` beserta kuantitas & catatan custom. |
| **Pembayaran** | `Order` | Pesanan Midtrans (`orderNumber` unik, `accessToken` unik, snapshot produk, `grossAmount`, `snapToken`, alamat). |
| | `OrderItem` | Baris item per pesanan untuk mendukung checkout multi-produk. |
| | `PaymentEvent` | Log audit & idempotensi webhook (`eventKey` unik SHA-256, `signatureVerified`, `rawPayload`). |
| **CMS Beranda** | `SiteSetting` | Kontak WhatsApp, Instagram, email, alamat, jam buka, koordinat peta, dan Tentang Kami. |
| | `HomepageFeaturedProduct` | Daftar produk unggulan beranda beserta urutan tampil. |
| | `HomepageDocument` | Kartu dokumentasi / portofolio proyek di beranda. |
| **Live Chat** | `ChatConversation` | Percakapan pelanggan–admin (`OPEN` / `CLOSED`) dengan referensi opsional ke `Product`. |
| | `ChatMessage` | Pesan chat (`CUSTOMER` / `ADMIN`), lampiran opsional, dan penanda `readAt`. |

> **Status `Order`:** `PENDING` · `PAID` · `CHALLENGE` · `CANCELLED` · `EXPIRED` · `FAILED` · `REFUNDED` · `PARTIALLY_REFUNDED` · `CHARGEBACK`.

Group filter dengan `key = "tag"` merupakan filter sistem: tidak boleh dihapus dan tipenya dikunci ke `MULTI_SELECT`. Menghapus produk, grup, atau opsi filter akan menghapus relasi `ProductFilterValue` secara *cascade*.

---

<h2 id="keamanan-cache"><img src="./docs/assets/icons/shield.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Keamanan & Arsitektur Cache</h2>

<table>
  <tr>
    <td width="50%" valign="top">
      <h4><img src="./docs/assets/icons/shield.svg" width="16" height="16" align="absmiddle" alt="" /> &nbsp;Autentikasi & Proteksi</h4>
      <ul>
        <li>Password di-hash menggunakan <strong>bcryptjs (cost 12)</strong>.</li>
        <li>Session memakai token acak 32 byte; cookie <code>bakul_session</code> bersifat <code>HttpOnly</code>, <code>SameSite=Lax</code>, <code>Secure</code> di production, berlaku 7 hari, dan <strong>host-only</strong> (tanpa atribut <code>domain=.bakulsouvenir.com</code>).</li>
        <li>Database hanya menyimpan hash <strong>SHA-256</strong> dari token mentah.</li>
        <li>Semua halaman admin dan Server Action wajib memanggil <code>requireAdmin()</code>.</li>
        <li>Rate limit login: 5 percobaan per 15 menit per kombinasi email + IP (<em>in-memory</em>; disarankan pindah ke Redis/DB untuk deployment multi-instance).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4><img src="./docs/assets/icons/cache.svg" width="16" height="16" align="absmiddle" alt="" /> &nbsp;Cache Components</h4>
      <ul>
        <li>Layout dan halaman data admin serta pesanan menggunakan <code>export const instant = false</code> dan memanggil <code>await connection()</code> sebelum query database.</li>
        <li>Query katalog publik memakai <code>use cache</code> + <code>cacheLife("hours")</code> + <code>cacheTag()</code> (<code>catalog:products</code> &amp; <code>catalog:filters</code>).</li>
        <li>Setiap mutasi produk/filter dari admin memanggil <code>updateTag()</code> sehingga katalog publik ikut terbarui tanpa menunggu TTL.</li>
        <li>Webhook pembayaran dan halaman pesanan tidak pernah di-cache.</li>
      </ul>
    </td>
  </tr>
</table>

---

<h2 id="verifikasi"><img src="./docs/assets/icons/check.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Verifikasi Kualitas</h2>

Jalankan pemeriksaan wajib sebelum membuat Pull Request:

```bash
npm run typecheck
npm run lint
npm run build
```

<details>
<summary><strong>Checklist Uji Fungsional (Katalog, Admin, Host Routing &amp; Pembayaran)</strong></summary>

<br />

- **Katalog Publik**
  - `/produk` hanya menampilkan produk `ACTIVE` dan filter/opsi aktif.
  - Pencarian, filter multi-select, pengurutan, dan pagination mempertahankan parameter query aktif.
  - Detail produk aktif mengembalikan `200`; `DRAFT`, `ARCHIVED`, atau tidak ditemukan mengembalikan `404`.
  - Canonical dan JSON-LD memakai origin `SITE_URL`.
  - Edit produk dari admin langsung mengubah daftar &amp; detail publik tanpa menunggu TTL (`updateTag()`).
- **Auth &amp; Admin**
  - Akses rute admin tanpa login diarahkan ke `/admin/login`.
  - Login admin, CRUD produk, upload gambar, CRUD group/opsi filter, dan pengelolaan pesanan berjalan lancar.
  - Cookie session admin tetap *host-only* dan tidak terkirim ke host publik.
- **Host Routing**
  - `http://localhost:3000/admin` redirect ke host admin.
  - `http://admin.localhost:3000/` dan path non-admin redirect ke `/admin`.
  - `http://www.localhost:3000/produk?q=tote` mengembalikan `308` ke `http://localhost:3000/produk?q=tote` tanpa loop.
- **Midtrans**
  - Total tagihan dan diskon kuantitas sesuai kalkulasi server-side.
  - Notifikasi dengan signature tidak valid ditolak dan webhook berulang bersifat idempoten.

</details>

---

<h2 id="deployment"><img src="./docs/assets/icons/deploy.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Panduan Deployment</h2>

1. Atur environment production (termasuk kunci Midtrans production):

   ```dotenv
   ADMIN_HOST="admin.bakulsouvenir.com"
   PUBLIC_HOST="bakulsouvenir.com"
   ADMIN_URL="https://admin.bakulsouvenir.com"
   SITE_URL="https://bakulsouvenir.com"
   MIDTRANS_IS_PRODUCTION="true"
   NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION="true"
   ```

2. Arahkan DNS `bakulsouvenir.com`, `www`, dan `admin` ke deployment yang sama.
3. Pastikan reverse proxy meneruskan header `Host` atau `x-forwarded-host`.
4. Aktifkan HTTPS dengan sertifikat SSL wildcard atau terpisah untuk domain utama dan subdomain admin (dibutuhkan oleh cookie `Secure`).
5. Jalankan migrasi dan build:

   ```bash
   npm run db:deploy
   npm run build
   npm run start
   ```

6. Daftarkan endpoint webhook Midtrans: `https://bakulsouvenir.com/api/midtrans/notification`.

---

<h2 id="panduan-kontribusi"><img src="./docs/assets/icons/git.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Panduan Kontribusi (Git Workflow)</h2>

Setiap pengembangan fitur atau perbaikan bug **wajib** dilakukan pada branch terpisah dan digabungkan melalui Pull Request ke `main`.

```mermaid
gitGraph
    commit id: "main"
    branch feature/nama-fitur
    checkout feature/nama-fitur
    commit id: "feat: implementasi"
    commit id: "test: verifikasi build"
    checkout main
    merge feature/nama-fitur id: "PR merge"
```

| Tahap | Perintah | Keterangan |
| :--- | :--- | :--- |
| **1. Cek status** | `git status` · `git branch` | Pastikan posisi branch dan perubahan lokal diketahui. |
| **2. Sinkronisasi** | `git checkout main && git pull --ff-only origin main` | Ambil kode terbaru tanpa merge commit tambahan. *(Gunakan `;` pada PowerShell 5.1.)* |
| **3. Branch baru** | `git checkout -b feature/nama-fitur` | Prefix standar: `feature/`, `fix/`, `refactor/`, `docs/`. |
| **4. Verifikasi** | `npm run typecheck`, `npm run lint`, `npm run build` | Pastikan tidak ada galat tipe, lint, maupun build. |
| **5. Commit & Push** | `git add .` · `git commit -m "feat: ..."` · `git push -u origin feature/nama-fitur` | Pastikan `.env` tidak ikut ter-stage. |
| **6. Pull Request** | GitHub: `base: main` &larr; `compare: feature/nama-fitur` | Jelaskan ringkasan perubahan, periksa *Files changed*, minta review. |

<details>
<summary><strong>Aturan Utama &amp; Penanganan Perubahan Lokal Sebelum Pull</strong></summary>

<br />

- Jika perubahan lokal belum siap di-commit, amankan terlebih dahulu dengan `git stash push -u -m "backup perubahan lokal"`.
- Jika perubahan terlanjur di-commit di `main` lokal, pindahkan ke branch baru dengan `git switch -c feature/nama-fitur`.
- Jangan mengembangkan fitur langsung di `main`.
- Jangan menjalankan `git push --force` ke `main`.
- Jangan menjalankan `git reset --hard` sebelum perubahan diamankan.
- Setelah PR di-merge, setiap anggota wajib memperbarui lokal dengan `git checkout main` lalu `git pull origin main`.

</details>

---

<h2 id="referensi"><img src="./docs/assets/icons/book.svg" width="22" height="22" align="absmiddle" alt="" /> &nbsp;Referensi Proyek</h2>

- [`AGENTS.md`](./AGENTS.md) — Konvensi arsitektur, aturan katalog, auth, pembayaran, dan panduan verifikasi.
- [`DESIGN.md`](./DESIGN.md) — Arah visual, tipografi, palet warna, dan spesifikasi tata letak editorial.
- [`prisma/schema.prisma`](./prisma/schema.prisma) — Definisi lengkap model data dan relasi MySQL.
- [`.env.example`](./.env.example) — Template variabel environment.

<br />

<img src="./docs/assets/footer.svg" alt="Bakul Souvenir Ponorogo Footer" width="100%" />

# Skema Database - Bakul Souvenir

Dokumen ini menjelaskan skema database **aktual** yang dipakai aplikasi, berdasarkan
`prisma/schema.prisma` (Prisma 7, MySQL 8, adapter MariaDB).

- Sumber kebenaran: `prisma/schema.prisma`
- Diagram DBML: `docs/database-schema.dbml`
- Database: MySQL 8 (InnoDB)
- Charset: `utf8mb4`
- Collation: `utf8mb4_unicode_ci`
- Semua ID model utama bertipe `VARCHAR(191)` (CUID), kecuali `site_settings.id` (`VARCHAR(20)`, singleton).
- Semua timestamp bertipe `DATETIME(3)`.
- `NULL` berarti kolom boleh kosong; kolom tanpa keterangan `NULL` bersifat `NOT NULL`.

## Ringkasan model

| Domain | Tabel | Fungsi |
| --- | --- | --- |
| Katalog | `products`, `product_images`, `filter_groups`, `filter_options`, `product_filter_values` | Produk, gambar, dan filter dinamis |
| Auth | `users`, `sessions` | Admin login (database session) |
| Pesanan | `orders`, `payment_events` | Pesanan Midtrans (1 produk/pesanan) + audit webhook |
| Situs/Homepage | `site_settings`, `homepage_featured_products`, `homepage_documents` | Konten CMS homepage & pengaturan situs |

## Enum

### ProductStatus

| Nilai | Keterangan |
| --- | --- |
| `DRAFT` | Default, belum dipublikasikan |
| `ACTIVE` | Tampil di katalog publik |
| `ARCHIVED` | Diarsipkan, tidak tampil publik |

### FilterType

| Nilai | Keterangan |
| --- | --- |
| `MULTI_SELECT` | Default, boleh pilih banyak opsi dalam satu group |
| `SINGLE_SELECT` | Hanya boleh satu opsi per group (divalidasi di Server Action) |

### OrderStatus

| Nilai | Keterangan |
| --- | --- |
| `PENDING` | Default, menunggu pembayaran |
| `PAID` | Pembayaran sukses/lunas |
| `CHALLENGE` | Perlu review (fraud challenge) |
| `CANCELLED` | Dibatalkan |
| `EXPIRED` | Kedaluwarsa |
| `FAILED` | Gagal/ditolak |
| `REFUNDED` | Dana dikembalikan penuh |
| `PARTIALLY_REFUNDED` | Dana dikembalikan sebagian |
| `CHARGEBACK` | Chargeback |

> Status order mengikuti status transaksi Midtrans yang dipetakan di webhook. Status final `PAID` tidak boleh diturunkan oleh event berikutnya.

## Tabel

### products

Tabel produk katalog.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| name | VARCHAR(150) | NO | - | Nama produk |
| slug | VARCHAR(180) | NO | - | Unique, slug URL publik |
| description | TEXT | NO | - | Deskripsi produk |
| price | INT | NO | - | Harga Rupiah bulat (tanpa desimal) |
| status | ENUM('DRAFT','ACTIVE','ARCHIVED') | NO | DRAFT | Status publikasi |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Index:
- `products_slug_key` UNIQUE (`slug`)
- `products_status_idx` (`status`)
- `products_createdAt_idx` (`createdAt`)
- `products_updatedAt_idx` (`updatedAt`)

### product_images

Tabel gambar produk.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| productId | VARCHAR(191) | NO | - | FK ke `products.id` |
| url | VARCHAR(255) | NO | - | URL gambar |
| alt | VARCHAR(200) | YES | NULL | Teks alternatif |
| isPrimary | BOOLEAN | NO | false | Penanda gambar utama |
| sortOrder | INT | NO | 0 | Urutan tampil |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |

Index:
- `product_images_productId_sortOrder_idx` (`productId`, `sortOrder`)
- `product_images_productId_isPrimary_idx` (`productId`, `isPrimary`)

Foreign key:
- `product_images_productId_fkey`: `productId` -> `products(id)` ON DELETE CASCADE ON UPDATE CASCADE

Catatan: aplikasi bertanggung jawab menjaga konsistensi gambar utama per produk.

### filter_groups

Tabel group filter dinamis.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| key | VARCHAR(50) | NO | - | Unique, identitas filter publik; tidak berubah setelah dibuat |
| label | VARCHAR(100) | NO | - | Label tampilan |
| type | ENUM('MULTI_SELECT','SINGLE_SELECT') | NO | MULTI_SELECT | Tipe pilihan |
| isSystem | BOOLEAN | NO | false | Group sistem tidak boleh dihapus |
| isActive | BOOLEAN | NO | true | Status aktif |
| sortOrder | INT | NO | 0 | Urutan tampil |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Index:
- `filter_groups_key_key` UNIQUE (`key`)
- `filter_groups_isActive_sortOrder_idx` (`isActive`, `sortOrder`)

Catatan: group dengan `key = "tag"` adalah filter sistem bawaan untuk tag produk.

### filter_options

Tabel opsi di dalam group filter.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| groupId | VARCHAR(191) | NO | - | FK ke `filter_groups.id` |
| label | VARCHAR(100) | NO | - | Label tampilan |
| slug | VARCHAR(120) | NO | - | Slug opsi (unik per group) |
| isActive | BOOLEAN | NO | true | Status aktif |
| sortOrder | INT | NO | 0 | Urutan tampil |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Index:
- `filter_options_groupId_slug_key` UNIQUE (`groupId`, `slug`)
- `filter_options_groupId_isActive_sortOrder_idx` (`groupId`, `isActive`, `sortOrder`)

Foreign key:
- `filter_options_groupId_fkey`: `groupId` -> `filter_groups(id)` ON DELETE CASCADE ON UPDATE CASCADE

### product_filter_values

Tabel join many-to-many antara produk dan opsi filter.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| productId | VARCHAR(191) | NO | - | FK ke `products.id` |
| optionId | VARCHAR(191) | NO | - | FK ke `filter_options.id` |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |

Primary key: (`productId`, `optionId`)

Index:
- `product_filter_values_optionId_idx` (`optionId`)

Foreign key:
- `product_filter_values_productId_fkey`: `productId` -> `products(id)` ON DELETE CASCADE ON UPDATE CASCADE
- `product_filter_values_optionId_fkey`: `optionId` -> `filter_options(id)` ON DELETE CASCADE ON UPDATE CASCADE

Catatan: PK komposit sudah mencakup pencarian berdasarkan `productId`; index tambahan pada `optionId` mendukung lookup/filter balik dari sisi opsi.

### users

Tabel akun admin.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| email | VARCHAR(191) | NO | - | Unique |
| name | VARCHAR(100) | NO | - | Nama pengguna |
| passwordHash | VARCHAR(255) | NO | - | Hash password (bcrypt) |
| isActive | BOOLEAN | NO | true | Status aktif |
| lastLoginAt | DATETIME(3) | YES | NULL | Waktu login terakhir |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Index:
- `users_email_key` UNIQUE (`email`)

Catatan: tidak ada registrasi publik. User admin dibuat lewat seed/operasi DB manual.

### sessions

Tabel session database untuk auth admin.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| tokenHash | CHAR(64) | NO | - | Unique, SHA-256 hash token session |
| userId | VARCHAR(191) | NO | - | FK ke `users.id` |
| expiresAt | DATETIME(3) | NO | - | Waktu kedaluwarsa |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| lastUsedAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu terakhir dipakai |
| ipAddress | VARCHAR(45) | YES | NULL | IP klien (opsional) |
| userAgent | VARCHAR(255) | YES | NULL | User agent (opsional) |

Index:
- `sessions_tokenHash_key` UNIQUE (`tokenHash`)
- `sessions_userId_idx` (`userId`)
- `sessions_expiresAt_idx` (`expiresAt`)

Foreign key:
- `sessions_userId_fkey`: `userId` -> `users(id)` ON DELETE CASCADE ON UPDATE CASCADE

Catatan: cookie menyimpan token mentah; DB hanya menyimpan hash.

### orders

Tabel pesanan Midtrans. Satu produk per pesanan (tanpa cart).

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| orderNumber | VARCHAR(50) | NO | - | Unique, `order_id` ke Midtrans |
| accessToken | VARCHAR(64) | NO | - | Unique, token akses halaman konfirmasi |
| status | ENUM(OrderStatus) | NO | PENDING | Status pesanan |
| currency | VARCHAR(3) | NO | 'IDR' | Mata uang |
| productId | VARCHAR(191) | YES | NULL | FK ke `products.id` (opsional) |
| productName | VARCHAR(150) | NO | - | Snapshot nama produk |
| productSlug | VARCHAR(180) | YES | NULL | Snapshot slug produk |
| unitPrice | INT | NO | - | Snapshot harga satuan (Rupiah) |
| quantity | INT | NO | - | Jumlah |
| subtotal | INT | NO | - | Subtotal (Rupiah) |
| discountAmount | INT | NO | 0 | Diskon (Rupiah) |
| grossAmount | INT | NO | - | Total tagihan ke Midtrans (Rupiah) |
| customText | TEXT | YES | NULL | Catatan/custom text pembeli |
| customerName | VARCHAR(150) | NO | - | Nama pembeli |
| customerEmail | VARCHAR(191) | NO | - | Email pembeli |
| customerPhone | VARCHAR(30) | NO | - | Telepon pembeli |
| snapToken | VARCHAR(255) | YES | NULL | Token Snap Midtrans |
| redirectUrl | VARCHAR(500) | YES | NULL | Redirect URL Midtrans |
| midtransTransactionId | VARCHAR(100) | YES | NULL | ID transaksi Midtrans |
| midtransPaymentType | VARCHAR(50) | YES | NULL | Tipe pembayaran Midtrans |
| midtransFraudStatus | VARCHAR(30) | YES | NULL | Fraud status Midtrans |
| midtransStatus | VARCHAR(50) | YES | NULL | Status transaksi Midtrans terakhir |
| paidAt | DATETIME(3) | YES | NULL | Waktu dibayar |
| expiredAt | DATETIME(3) | YES | NULL | Waktu kedaluwarsa |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Index:
- `orders_orderNumber_key` UNIQUE (`orderNumber`)
- `orders_accessToken_key` UNIQUE (`accessToken`)
- `orders_status_idx` (`status`)
- `orders_createdAt_idx` (`createdAt`)

Foreign key:
- `orders_productId_fkey`: `productId` -> `products(id)` ON DELETE SET NULL ON UPDATE CASCADE

Catatan: data produk/harga disimpan sebagai snapshot agar riwayat order tetap valid meskipun produk berubah atau dihapus.

### payment_events

Tabel audit dan idempotensi notifikasi webhook Midtrans.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| orderId | VARCHAR(191) | YES | NULL | FK ke `orders.id` (opsional) |
| orderNumber | VARCHAR(50) | NO | - | `order_id` dari payload |
| eventKey | VARCHAR(64) | NO | - | Unique, SHA-256 raw body notifikasi |
| midtransTransactionId | VARCHAR(100) | YES | NULL | ID transaksi Midtrans |
| transactionStatus | VARCHAR(50) | NO | - | Status transaksi dari payload |
| fraudStatus | VARCHAR(30) | YES | NULL | Fraud status |
| statusCode | VARCHAR(10) | YES | NULL | Kode status HTTP Midtrans |
| grossAmount | VARCHAR(30) | YES | NULL | Nominal mentah dari payload (string) |
| signatureVerified | BOOLEAN | NO | false | Hasil verifikasi signature |
| rawPayload | JSON | NO | - | Payload notifikasi mentah |
| receivedAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu diterima |
| processedAt | DATETIME(3) | YES | NULL | Waktu diproses |

Index:
- `payment_events_eventKey_key` UNIQUE (`eventKey`)
- `payment_events_orderNumber_idx` (`orderNumber`)

Foreign key:
- `payment_events_orderId_fkey`: `orderId` -> `orders(id)` ON DELETE SET NULL ON UPDATE CASCADE

Catatan: `eventKey` mencegah pemrosesan ganda (idempotent). Event tetap berguna untuk audit walau order tidak ditemukan.

### site_settings

Tabel singleton pengaturan situs.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(20) | NO | 'default' | Primary key (singleton) |
| whatsappNumber | VARCHAR(20) | NO | - | Nomor WhatsApp |
| instagramUsername | VARCHAR(100) | NO | - | Username Instagram |
| instagramUrl | VARCHAR(255) | NO | - | URL Instagram |
| email | VARCHAR(191) | YES | NULL | Email kontak |
| address | TEXT | NO | - | Alamat |
| openingHours | TEXT | NO | - | Jam operasional |
| mapLatitude | DECIMAL(10,7) | NO | - | Latitude peta |
| mapLongitude | DECIMAL(10,7) | NO | - | Longitude peta |
| mapUrl | VARCHAR(500) | NO | - | URL peta |
| aboutTitle | VARCHAR(200) | NO | - | Judul about |
| aboutDescription | TEXT | NO | - | Deskripsi about |
| aboutImageUrl | VARCHAR(255) | YES | NULL | URL gambar about |
| aboutSince | VARCHAR(50) | YES | NULL | Tahun/label "sejak" |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Catatan: hanya baris `id = "default"` yang dipakai aplikasi.

### homepage_featured_products

Tabel produk unggulan homepage.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| productId | VARCHAR(191) | NO | - | FK ke `products.id`, unique |
| sortOrder | INT | NO | 0 | Urutan tampil |
| isActive | BOOLEAN | NO | true | Status aktif |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Index:
- `homepage_featured_products_productId_key` UNIQUE (`productId`)
- `homepage_featured_products_isActive_sortOrder_idx` (`isActive`, `sortOrder`)

Foreign key:
- `homepage_featured_products_productId_fkey`: `productId` -> `products(id)` ON DELETE CASCADE ON UPDATE CASCADE

### homepage_documents

Tabel dokumentasi/testimoni proyek di homepage.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| id | VARCHAR(191) | NO | CUID | Primary key |
| title | VARCHAR(150) | NO | - | Judul dokumentasi |
| tag | VARCHAR(100) | NO | - | Label/tag singkat |
| quote | TEXT | NO | - | Kutipan/testimoni |
| imageUrl | VARCHAR(255) | NO | - | URL gambar |
| sortOrder | INT | NO | 0 | Urutan tampil |
| isActive | BOOLEAN | NO | true | Status aktif |
| createdAt | DATETIME(3) | NO | CURRENT_TIMESTAMP(3) | Waktu dibuat |
| updatedAt | DATETIME(3) | NO | - | Waktu diperbarui otomatis |

Index:
- `homepage_documents_isActive_sortOrder_idx` (`isActive`, `sortOrder`)

## Relasi

- `Product` 1..* `ProductImage` (`ON DELETE CASCADE`)
- `FilterGroup` 1..* `FilterOption` (`ON DELETE CASCADE`)
- `Product` *..* `FilterOption` melalui `ProductFilterValue` (`ON DELETE CASCADE` di kedua sisi)
- `User` 1..* `Session` (`ON DELETE CASCADE`)
- `Product` 1..* `Order` (`ON DELETE SET NULL`) — order menyimpan snapshot produk
- `Order` 1..* `PaymentEvent` (`ON DELETE SET NULL`) — event menyimpan `orderNumber` untuk audit
- `Product` 1..* `HomepageFeaturedProduct` (`ON DELETE CASCADE`, dan `productId` unique)

## Analisis desain

### Kekuatan desain saat ini

- **Sesuai domain nyata**: skema mengikuti fitur yang benar-benar ada (katalog, filter dinamis, auth admin, order Midtrans single-product, CMS homepage) sehingga sederhana dan mudah dipelihara.
- **Integritas histori order terjaga**: `orders` menyimpan snapshot (`productName`, `productSlug`, `unitPrice`, `quantity`, `subtotal`, `discountAmount`, `grossAmount`) dan memakai `productId` nullable dengan `SET NULL`, sehingga riwayat tetap valid saat produk berubah/dihapus.
- **Idempotensi webhook Midtrans**: `payment_events.eventKey` unik (hash raw body) + `rawPayload` JSON memberi audit trail dan mencegah pemrosesan ganda.
- **Keamanan session**: token mentah tidak disimpan; hanya hash SHA-256 (`sessions.tokenHash`) yang disimpan.
- **Filter fleksibel**: model `FilterGroup`/`FilterOption`/`ProductFilterValue` mendukung group dinamis (termasuk group sistem `tag`) dengan constraint unik yang tepat (`groupId+slug`, PK komposit join table).
- **Harga konsisten**: seluruh nominal uang memakai `Int` Rupiah (tanpa floating point).
- **Index query utama tersedia**: status/waktu produk, active+sortOrder untuk filter/homepage, lookup session token/user/expiry, order status/createdAt, payment event by orderNumber/eventKey.

### Trade-off / batasan yang perlu disadari

- **Tanpa constraint CHECK DB**: validasi seperti `price >= 0`, `quantity > 0`, `grossAmount = subtotal - discountAmount`, dan "hanya 1 gambar primary per produk" dijaga di aplikasi, bukan constraint database.
- **Denormalisasi yang disengaja**: snapshot order dan `payment_events.orderNumber` menduplikasi data untuk ketahanan histori/audit; ini benar untuk use case ini, tetapi harus tetap konsisten lewat kode (server-authoritative).
- **Single-product order**: model `orders` belum mendukung cart/multi-item. Jika nanti butuh keranjang, perlu tabel `order_items` dan penyesuaian alur pembayaran.
- **Singleton `site_settings` konvensional**: keunikan baris dijaga oleh PK tetap (`default`), bukan constraint "hanya 1 baris" khusus.
- **`PaymentEvent.rawPayload` dapat membesar**: baik untuk audit, tetapi perlu kebijakan retensi/arsip jika volume notifikasi tinggi.
- **Tidak ada soft-delete generik**: penghapusan memakai hard delete + cascade/set-null sesuai relasi; untuk data bisnis penting (order/payment event) histori dipertahankan dengan snapshot/set-null.

### Kesesuaian dengan implementasi

- Katalog publik membatasi query ke produk `ACTIVE` dan filter/opsi aktif.
- Halaman admin terlindungi `requireAdmin()`; session dicabut dengan menghapus row session.
- Order dibuat server-side, harga dihitung ulang dari DB, dan status final diputuskan webhook Midtrans (`/api/midtrans/notification`) secara idempoten.
- Homepage/CMS memakai tabel `site_settings`, `homepage_featured_products`, dan `homepage_documents`.

## ERD (Mermaid)

```mermaid
erDiagram
    users ||--o{ sessions : "has"
    filter_groups ||--o{ filter_options : "has"
    products ||--o{ product_images : "has"
    products ||--o{ product_filter_values : "has"
    filter_options ||--o{ product_filter_values : "used by"
    products ||--o{ orders : "snapshot source (optional)"
    orders ||--o{ payment_events : "has"
    products ||--o{ homepage_featured_products : "featured as"

    users {
        varchar id PK
        varchar email UK
        varchar name
        varchar passwordHash
        boolean isActive
        datetime lastLoginAt
        datetime createdAt
        datetime updatedAt
    }

    sessions {
        varchar id PK
        char tokenHash UK
        varchar userId FK
        datetime expiresAt
        datetime createdAt
        datetime lastUsedAt
        varchar ipAddress
        varchar userAgent
    }

    filter_groups {
        varchar id PK
        varchar key UK
        varchar label
        enum type
        boolean isSystem
        boolean isActive
        int sortOrder
        datetime createdAt
        datetime updatedAt
    }

    filter_options {
        varchar id PK
        varchar groupId FK
        varchar label
        varchar slug
        boolean isActive
        int sortOrder
        datetime createdAt
        datetime updatedAt
    }

    product_filter_values {
        varchar productId PK,FK
        varchar optionId PK,FK
        datetime createdAt
    }

    products {
        varchar id PK
        varchar name
        varchar slug UK
        text description
        int price
        enum status
        datetime createdAt
        datetime updatedAt
    }

    product_images {
        varchar id PK
        varchar productId FK
        varchar url
        varchar alt
        boolean isPrimary
        int sortOrder
        datetime createdAt
    }

    orders {
        varchar id PK
        varchar orderNumber UK
        varchar accessToken UK
        enum status
        varchar currency
        varchar productId FK
        varchar productName
        varchar productSlug
        int unitPrice
        int quantity
        int subtotal
        int discountAmount
        int grossAmount
        text customText
        varchar customerName
        varchar customerEmail
        varchar customerPhone
        varchar snapToken
        varchar redirectUrl
        varchar midtransTransactionId
        varchar midtransPaymentType
        varchar midtransFraudStatus
        varchar midtransStatus
        datetime paidAt
        datetime expiredAt
        datetime createdAt
        datetime updatedAt
    }

    payment_events {
        varchar id PK
        varchar orderId FK
        varchar orderNumber
        varchar eventKey UK
        varchar midtransTransactionId
        varchar transactionStatus
        varchar fraudStatus
        varchar statusCode
        varchar grossAmount
        boolean signatureVerified
        json rawPayload
        datetime receivedAt
        datetime processedAt
    }

    site_settings {
        varchar id PK
        varchar whatsappNumber
        varchar instagramUsername
        varchar instagramUrl
        varchar email
        text address
        text openingHours
        decimal mapLatitude
        decimal mapLongitude
        varchar mapUrl
        varchar aboutTitle
        text aboutDescription
        varchar aboutImageUrl
        varchar aboutSince
        datetime createdAt
        datetime updatedAt
    }

    homepage_featured_products {
        varchar id PK
        varchar productId FK,UK
        int sortOrder
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    homepage_documents {
        varchar id PK
        varchar title
        varchar tag
        text quote
        varchar imageUrl
        int sortOrder
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
```

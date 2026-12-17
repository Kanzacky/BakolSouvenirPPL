# Admin Frontend Guide (Figma Make)

Dokumen ini adalah panduan desain untuk **panel admin Bakul Souvenir**. Isinya merangkum struktur layar, alur, komponen, status UI, dan aturan perilaku berdasarkan implementasi frontend admin yang ada di codebase saat ini. Gunakan dokumen ini sebagai acuan saat mendesain/meregenerasi UI admin di Figma Make.

## 1. Tujuan Produk

Panel admin dipakai pengelola toko untuk:
- masuk ke akun admin;
- mengelola katalog produk (tambah, edit, hapus, cari, filter);
- mengelola group/opsi filter produk;
- mengelola konten beranda situs publik (pengaturan situs, produk unggulan, dokumentasi);
- memantau pesanan masuk dari pembayaran Midtrans.

Panel admin **bukan** area publik. Tidak ada registrasi publik.

## 2. Teknologi yang Digunakan

### Framework & bahasa
- **Next.js 16.4.3** (App Router, React Server Components).
- **React 19**.
- **TypeScript** (strict).
- **Turbopack** untuk dev/build.

### Styling & UI
- **Tailwind CSS v4** + `tw-animate-css`.
- **shadcn/ui** gaya **Radix Nova** (`style: radix-nova`), base color **neutral**, CSS variables aktif (`components.json`).
- **Radix UI** primitives (dialog, dropdown, alert dialog, checkbox, radio, sidebar, dsb).
- **Lucide React** sebagai ikon.
- **Geist** sebagai font sans/mono default aplikasi (`--font-geist-sans`, `--font-geist-mono`).
- Utility class merge: `cn` (`clsx` + `tailwind-merge`).
- Toast/sonner tersedia di dependency, namun pola feedback admin utama saat ini memakai alert inline + query param flash message.

### Form & data
- **Server Actions** + hook React `useActionState` untuk submit form.
- **`useFormStatus`** untuk state tombol submit/loading.
- **Zod 4** untuk validasi input.
- Feedback validasi: `fieldErrors` per field dan `error` umum.

### Auth & keamanan
- Auth **database session** (bukan JWT).
- Login: email + password, password diverifikasi dengan **bcryptjs**.
- Session cookie HttpOnly `bakul_session` (SameSite Lax, 7 hari), token acak disimpan sebagai hash SHA-256 di DB.
- Rate limit login: 5 percobaan / 15 menit (per email+IP).
- Halaman admin (kecuali login) diproteksi server-side oleh `requireAdmin()`.
- Admin berjalan di host terpisah (`admin.*`), dipisah dari situs publik oleh routing/proxy.

### Data/backend
- **MySQL 8** + **Prisma 7** (`@prisma/adapter-mariadb`, driver `mariadb`).
- Upload gambar produk/dokumentasi/tentang kami disimpan sebagai file (path URL `/uploads/...`).
- Harga disimpan sebagai integer Rupiah (tanpa desimal).

### Catatan penting untuk desain
- Baseline visual admin adalah **standar shadcn/ui (Radix Nova, neutral)**: bersih, netral, dan fungsional. Tampilan boleh dikustom, tetapi **komponen, pola interaksi, dan struktur dasar shadcn tetap dipertahankan** sebagai acuan.
- Gunakan token/variabel shadcn (`background`, `foreground`, `card`, `primary`, `muted`, `border`, `radius`, dsb.) sebagai dasar. Jika melakukan kustomisasi (warna brand, radius, tipografi, spacing, atau gaya visual), terapkan secara konsisten lewat token agar karakter shadcn tetap terasa dan implementasi tetap mudah dipetakan ke komponen shadcn.
- Admin **tidak memakai** tema hijau/sand milik situs publik (`.public-theme`), kecuali ada keputusan desain yang sengaja menyelaraskan brand dengan tetap menjaga pola komponen shadcn.
- Bahasa UI: **Bahasa Indonesia**.
- Format mata uang: `Rp` (locale `id-ID`). Format tanggal/waktu: locale `id-ID`.
- Arah layout: LTR.

## 3. Fondasi Desain (Design Tokens)

### Warna (token utama)
Gunakan token shadcn sebagai basis. Default saat ini adalah **neutral**; token ini boleh dikustom untuk kebutuhan brand selama hierarki kontras dan state tetap jelas.
- `background` / `foreground`: permukaan utama dan teks utama.
- `card` / `card-foreground`: permukaan konten.
- `muted` / `muted-foreground`: area sekunder, teks bantuan.
- `primary` / `primary-foreground`: aksi utama (tombol utama, elemen aktif sidebar).
- `destructive`: aksi bahaya/hapus/error.
- `border` / `input` / `ring`: garis, input, focus ring.
- `sidebar-*`: token khusus sidebar.

Status badge produk (custom):
- Draft: amber (`bg-amber-500/10`, teks amber).
- Aktif: emerald (`bg-emerald-500/10`, teks emerald).
- Diarsipkan: muted.

### Tipografi
- Font utama: **Geist Sans**.
- Font mono: **Geist Mono** (dipakai untuk slug/key/kode).
- Hierarki yang dipakai:
  - Judul halaman: `text-2xl font-semibold tracking-tight`.
  - Deskripsi halaman: `text-sm text-muted-foreground`.
  - Judul card/section: `CardTitle` (default shadcn).
  - Label form: `Label`.
  - Teks bantuan/error kecil: `text-xs text-muted-foreground` / `text-xs text-destructive`.

### Radius & bentuk
- Radius dasar token: `--radius: 0.625rem` (10px), dengan turunan sm/md/lg/xl.
- Card/tabel/container utama: sudut membulat (`rounded-xl` pada container tabel/form utama).
- Input/button: mengikuti komponen shadcn.

### Ikonografi
- Ikon **Lucide**, stroke sederhana, ukuran umumnya `size-4`.
- Ikon selalu dipasangkan dengan label teks pada aksi utama; ikon-only dipakai hanya untuk aksi tabel (edit/hapus) dengan `aria-label`/`sr-only`.

## 4. Struktur Navigasi & Layout

### 4.1 Shell Admin (setelah login)
Layout persisten untuk semua halaman `/admin/*` (kecuali login):

**Sidebar kiri (collapsible, ikon saat collapsed):**
- Brand/header:
  - Logo kotak `Store` + teks `Bakul Souvenir` dan subteks `Panel Admin`.
  - Klik brand menuju `/admin/produk`.
- Grup menu:
  - **Situs**: Beranda (`/admin/beranda`, ikon `Home`).
  - **Katalog**: Produk (`/admin/produk`, ikon `Package`), Filter (`/admin/filter`, ikon `SlidersHorizontal`).
  - **Transaksi**: Pesanan (`/admin/pesanan`, ikon `Receipt`).
- Footer sidebar: indikator `Sesi admin aktif` (dot hijau) saat sidebar expanded.
- Rail/toggle collapse.

**Header atas (sticky):**
- Trigger sidebar.
- Separator.
- Breadcrumb: `Admin` > nama section aktif (`Beranda` / `Produk` / `Filter` / `Pesanan`).
- Kanan: menu user (avatar inisial, nama). Dropdown berisi:
  - nama + email admin;
  - aksi `Keluar` (destructive) yang submit logout.

**Area konten:**
- Padding `p-4 md:p-6`, jarak vertikal antar blok `gap-6`.
- Pola halaman: `PageHeader` > `FlashMessage` (opsional) > filter/konten > tabel/card > pagination.

### 4.2 Pola Page Header
- Kiri: judul + deskripsi singkat.
- Kanan: aksi utama (mis. `Tambah produk`, `Tambah group`, tombol `Kembali`).
- Responsif: stack vertikal di mobile, horizontal di `sm+`.

## 5. Peta Layar Admin

| Rute | Layar | Fungsi |
|---|---|---|
| `/admin/login` | Login | Masuk admin |
| `/admin` | Redirect | Arahkan ke `/admin/produk` |
| `/admin/produk` | Daftar Produk | Cari/filter/sort/pagination/kelola produk |
| `/admin/produk/new` | Tambah Produk | Form produk baru |
| `/admin/produk/[id]/edit` | Edit Produk | Edit/hapus produk |
| `/admin/filter` | Daftar Group Filter | CRUD group filter |
| `/admin/filter/[groupId]` | Detail Group Filter | CRUD opsi filter dalam group |
| `/admin/beranda` | Pengaturan Beranda | Ringkasan modul beranda + form pengaturan situs |
| `/admin/beranda/produk-unggulan` | Produk Unggulan | Kelola produk unggulan beranda |
| `/admin/beranda/dokumentasi` | Dokumentasi Beranda | Kelola dokumentasi/portofolio beranda |
| `/admin/pesanan` | Daftar Pesanan | Pantau pesanan Midtrans |
| `/admin/pesanan/[id]` | Detail Pesanan | Detail pesanan + data pembeli/Midtrans |

## 6. Spesifikasi Layar

### 6.1 Login (`/admin/login`)

**Tujuan:** autentikasi admin.

**Layout:**
- Halaman terpusat vertikal/horizontal, background `bg-muted/40`.
- Lebar konten sempit (`max-w-sm`).
- Header brand di atas card: ikon `Store` dalam kotak primary, nama `Bakul Souvenir`, subteks `Panel admin katalog produk`.

**Card login:**
- Judul: `Masuk ke akun admin` (ikon kunci).
- Deskripsi: `Gunakan email dan password yang diberikan administrator.`
- Field:
  - Email (`type=email`, placeholder `admin@bakulsouvenir.local`, required).
  - Password (`type=password`, required).
- Tombol submit full width: `Masuk` (ikon `LogIn`).
- Footer teks kecil: `Halaman ini khusus pengelola toko. Tidak ada pendaftaran publik.`

**State:**
- Loading submit: tombol disabled, ikon spinner, label `Memeriksa...`.
- Error umum: alert destructive `Gagal masuk` + pesan (mis. email/password salah, rate limit).
- Error field: teks kecil merah di bawah field terkait.

### 6.2 Daftar Produk (`/admin/produk`)

**Tujuan:** melihat dan mengelola produk katalog.

**Header:**
- Judul: `Produk`.
- Deskripsi: `Kelola katalog, harga, status, dan filter produk.`
- Aksi utama: tombol `Tambah produk` (+) ke `/admin/produk/new`.

**Filter bar (card):**
- Input cari (ikon search): placeholder `Cari nama, slug, atau deskripsi...`.
  - Pencarian auto-apply dengan debounce (sekitar 350ms) dan juga submit Enter.
- Select status: Semua status / Draft / Aktif / Diarsipkan.
- Select tag: Semua tag + daftar tag dinamis.
- Select urutkan: Terakhir diubah / Nama A-Z / Harga terendah / Harga tertinggi.
- Indikator loading kecil (spinner) saat navigasi filter pending.
- Tombol `Reset` muncul bila ada filter aktif.

**Tabel produk:**
Kolom:
- Produk: thumbnail gambar utama (jika ada), nama (link ke edit), slug (`/slug`) kecil mono/muted.
- Harga: format Rupiah, font mono.
- Status: badge warna (Draft/ Aktif/Diarsipkan).
- Tag: daftar badge outline; jika kosong tampil `Tanpa tag`.
- Diperbarui: tanggal+waktu `id-ID`.
- Aksi: tombol edit + tombol hapus.

**Aksi baris:**
- Edit: ke halaman edit.
- Hapus: dialog konfirmasi destructive.

**Empty state:**
- Icon `PackageOpen`, judul `Belum ada produk yang cocok`.
- Deskripsi: ubah kata kunci/filter atau tambah produk.
- CTA: `Tambah produk`.

**Pagination:**
- Tampil bila ada data.
- Info: `Halaman X dari Y · Z data`.
- Kontrol: pertama, sebelumnya, berikutnya, terakhir (icon button). Disabled state saat di ujung.

**Flash message:**
- Sukses tambah: `Produk baru berhasil ditambahkan.`
- Sukses edit: `Perubahan produk berhasil disimpan.`
- Sukses hapus: `Produk berhasil dihapus.`
- Error hapus: alert destructive.

### 6.3 Tambah / Edit Produk (`/admin/produk/new`, `/admin/produk/[id]/edit`)

**Header:**
- Tambah: judul `Tambah produk`, deskripsi `Isi informasi produk dan pilih filter yang sesuai.`, tombol `Kembali`.
- Edit: judul `Edit produk`, deskripsi = nama produk, aksi `Kembali` + `Hapus` (dialog).

**Form (card per section):**

1. **Informasi produk**
   - Nama produk (required). Saat tambah, slug bisa auto-generate dari nama sampai slug diedit manual.
   - Slug (required, mono feel). Helper: `URL publik nanti: /katalog/{slug}`.
   - Deskripsi (textarea, required).

2. **Harga & status**
   - Harga (Rp) number integer, min 0, required.
   - Status select: Draft / Aktif / Diarsipkan (default Draft).

3. **Foto produk**
   - Daftar foto existing (edit): thumbnail, input alt text, tombol `Jadikan utama`/`Gambar utama`, `Naik`, `Turun`, `Hapus`.
   - State tanpa foto: teks `Belum ada foto. Upload foto baru di bawah.`
   - Upload foto baru: input file multiple (`jpg/png/webp`, maks 5 MB/file).
   - Catatan: bisa lebih dari satu, atur urutan/alt/gambar utama.

4. **Filter & tag**
   - Daftar group filter dinamis dari data.
   - Setiap group: label, key (badge mono), badge `Group nonaktif` bila nonaktif.
   - Tipe MULTI_SELECT: checkbox.
   - Tipe SINGLE_SELECT: radio group.
   - Opsi nonaktif yang sudah terpilih tetap tampil (disabled untuk yang tidak terpilih) dengan badge `Nonaktif`.
   - Group tanpa opsi: teks `Group ini belum punya opsi.`
   - Jika belum ada group: pesan + link ke `/admin/filter`.

**Action bar:**
- Sticky bottom: tombol `Batal` (outline, kembali ke daftar) dan `Simpan produk` (primary).
- Loading: spinner + `Menyimpan...`.

**Error:**
- Alert destructive umum di atas form.
- Error per field di bawah input.

### 6.4 Daftar Group Filter (`/admin/filter`)

**Header:**
- Judul: `Filter`.
- Deskripsi: `Atur group dan opsi filter yang bisa dipilih pada produk.`
- Aksi: `Tambah group` (membuka dialog).

**Tabel group filter:**
Kolom umum (berdasarkan pola komponen): label/nama group, key (mono), tipe (`Banyak pilihan`/`Satu pilihan`), status aktif, jumlah opsi, urutan, aksi.

**Aksi:**
- Edit group (dialog).
- Kelola opsi (masuk ke detail group).
- Hapus group (dialog konfirmasi; menjelaskan dampak ke nilai filter produk). Group sistem (`tag`) tidak boleh dihapus.

**Dialog tambah/edit group (pola):**
- Field: key (hanya saat tambah; read-only saat edit), label, tipe (MULTI_SELECT/SINGLE_SELECT), status aktif, urutan.
- Submit: `Menyimpan...` saat pending.

**Flash message:**
- Group ditambah/diperbarui/dihapus; error destructive.

### 6.5 Detail Group Filter / Opsi (`/admin/filter/[groupId]`)

**Header:**
- Judul: nama group.
- Deskripsi: `Kelola opsi untuk group filter {key}.`
- Aksi: `Kembali` + `Tambah opsi`.

**Info group:**
- Badge key (mono), badge tipe, jumlah opsi, badge `Group sistem · tidak bisa dihapus` bila sistem.

**Tabel opsi:**
Kolom umum: label, slug/key, status aktif, urutan, jumlah pemakaian/terkait (sesuai implementasi), aksi edit/hapus.

**Dialog tambah/edit opsi:**
- Field: label, slug (auto dari label saat tambah), status aktif, urutan.
- Konteks: opsi untuk group tertentu.

**Flash message:**
- Opsi ditambah/diperbarui/dihapus; error destructive.

### 6.6 Beranda Admin (`/admin/beranda`)

**Tujuan:** pusat pengaturan konten beranda situs publik.

**Header:**
- Judul: `Beranda`.
- Deskripsi: `Kelola konten beranda situs publik: kontak, lokasi, tentang kami, produk unggulan, dan dokumentasi.`

**Card navigasi modul:**
- **Produk Unggulan**: jumlah item + tombol `Kelola` ke `/admin/beranda/produk-unggulan`.
- **Dokumentasi**: jumlah item + tombol `Kelola` ke `/admin/beranda/dokumentasi`.

**Form Pengaturan Situs (`SiteSettingsForm`)** — card per section:

1. **Kontak**
   - Nomor WhatsApp.
   - Email.
   - Username Instagram.
   - URL Instagram.

2. **Lokasi**
   - Alamat (textarea).
   - Jam operasional (textarea, placeholder multiline).
   - Latitude (number).
   - Longitude (number).
   - URL Google Maps.

3. **Tentang Kami**
   - Judul.
   - Teks sejak (mis. `Sejak 2018`).
   - Deskripsi (textarea).
   - Gambar tentang kami: preview gambar saat ada, tombol hapus gambar, upload file baru (`jpg/png/webp`, maks 5MB), state "akan dihapus saat disimpan" + batalkan.

**Action bar:** sticky bottom `Simpan pengaturan` (loading `Menyimpan...`).

### 6.7 Produk Unggulan (`/admin/beranda/produk-unggulan`)

**Header:** judul + deskripsi + `Kembali` + `Tambah Produk Unggulan`.

**Dialog tambah/edit:**
- Tambah: pilih produk kandidat (dropdown produk aktif yang belum jadi unggulan). Tombol tambah disabled bila tidak ada kandidat.
- Edit: produk terkunci (ditampilkan read-only), bisa ubah pengaturan unggulan (mis. aktif/urutan sesuai form).
- Simpan dengan loading state.

**Tabel:**
- Menampilkan produk unggulan (nama/produk, status/urutan/aktif sesuai data), aksi edit/hapus.

**Empty state:** bila belum ada produk unggulan (mengikuti pola tabel kosong).

### 6.8 Dokumentasi Beranda (`/admin/beranda/dokumentasi`)

**Header:** judul + deskripsi + `Kembali` + `Tambah Dokumentasi`.

**Dialog tambah/edit dokumentasi:**
- Judul (placeholder contoh: `Pernikahan Nadia & Arif`).
- Tag (placeholder contoh: `Wedding · 350 pcs`).
- Field gambar/urutan/status aktif sesuai form implementasi (dialog mendukung create/update).
- Upload/preview gambar dokumentasi.

**Tabel:**
- Daftar dokumentasi dengan thumbnail/info, status, urutan, aksi edit/hapus.

### 6.9 Daftar Pesanan (`/admin/pesanan`)

**Tujuan:** memantau pesanan dari checkout Midtrans.

**Header:**
- Judul: `Pesanan`.
- Deskripsi: `Pesanan yang masuk dari katalog + pembayaran Midtrans.`

**Konten:**
- Empty: `Belum ada pesanan.`
- Tabel (overflow-x): Nomor, Produk, Pembeli, Total, Status, Pembayaran, Dibuat.
  - Nomor: link ke detail (`/admin/pesanan/[id]`).
  - Pembeli: nama + email kecil muted.
  - Total: Rupiah.
  - Status: label status order (Indonesia, dari mapping status).
  - Pembayaran: tipe pembayaran Midtrans atau `-`.
  - Dibuat: tanggal+waktu.

### 6.10 Detail Pesanan (`/admin/pesanan/[id]`)

**Header:**
- Judul: `Pesanan {orderNumber}`.
- Deskripsi: status pesanan.
- Aksi: link `Kembali` ke daftar pesanan.

**Layout 2 kolom (stack di mobile):**
- Card **Pesanan**: nomor, status, produk, jumlah, harga satuan, subtotal, diskon, total, mata uang, detail custom, dibuat, dibayar.
- Card **Pembeli & Midtrans**: nama, email, telepon, Midtrans order, transaction ID, payment type, fraud status, status Midtrans.

**Pola field:** label muted kiri, nilai kanan (`-` untuk kosong).

## 7. Pola Komponen & Interaksi

### Dialog
- Dipakai untuk: tambah/edit group filter, tambah/edit opsi filter, tambah/edit produk unggulan, tambah/edit dokumentasi.
- Struktur: trigger button > dialog header (judul+deskripsi) > form > footer aksi.
- Tutup/batal tidak menghapus data server.

### Alert Dialog (konfirmasi bahaya)
- Dipakai untuk hapus produk/group/opsi/item beranda.
- Isi: ikon warning/destructive, judul jelas, deskripsi dampak.
- Aksi: `Batal` + tombol destructive (`Hapus`).

### Flash Message
- Muncul di atas konten setelah redirect sukses/gagal.
- Variasi: sukses (ikon centang, judul `Berhasil`) dan destructive (`Tidak dapat diproses`).

### Validasi Form
- Validasi server-side; pesan tampil dekat field.
- Error umum tampil sebagai alert destructive.
- Tombol submit menampilkan loading dan disabled saat pending.

### Empty State
- Gunakan ikon + judul + deskripsi + CTA yang relevan.
- Nada jelas dan membantu (bahasa Indonesia).

### Loading
- Route loading admin: skeleton/spinner sesuai `loading.tsx`.
- Aksi form: spinner di tombol (`LoaderCircle animate-spin`).
- Filter produk: spinner kecil saat transisi.

### Error/Not Found
- `error.tsx`: fallback error halaman admin.
- `not-found.tsx`: data tidak ditemukan (mis. produk/group/pesanan tidak ada).

## 8. Responsif & Aksesibilitas

- Mobile-first.
- Sidebar menjadi collapsible/off-canvas sesuai perilaku komponen sidebar shadcn.
- Tabel dibungkus `overflow-x-auto`; konten tabel punya min-width agar kolom tidak rusak.
- Header/filter/action bar stack ke vertikal di layar kecil.
- Semua input punya label.
- Ikon dekoratif diberi `aria-hidden`.
- Tombol ikon-only punya `aria-label`/`sr-only`.
- Fokus terlihat (`ring`), kontras teks mengikuti token.
- Gunakan status disabled/loading yang jelas.

## 9. Arah Kustomisasi (Tetap Standar shadcn)

Bagian ini menjadi pegangan saat mendesain ulang/tampilan admin dikustom.

- **Pertahankan standar shadcn sebagai baseline.** Gunakan komponen dan pola shadcn yang sudah ada (Button, Input, Select/NativeSelect, Card, Table, Dialog, AlertDialog, Badge, Alert, Sidebar, Breadcrumb, Dropdown Menu, Checkbox, Radio Group, Textarea, Label, dsb.).
- **Kustomisasi boleh dilakukan**, selama tidak mengubah perilaku dasar komponen: hierarki aksi jelas, state interaktif jelas, form mudah dipindai, dan layout tetap fungsional.
- **Yang boleh dikustom:** palet warna brand (lewat token), radius, tipografi, ukuran spacing, gaya ikon/ilustrasi ringan, kop header halaman, tampilan card/tabel, dan polish visual (shadow/border/detail) selama masih konsisten.
- **Yang sebaiknya tetap konsisten dengan shadcn:** struktur komponen, ukuran/variant button, pola form (label + input + helper + error), pola dialog konfirmasi, pola tabel + pagination, feedback alert/flash, dan state disabled/loading/focus.
- Pertahankan struktur informasi dan field yang sudah ada agar sesuai backend/validasi.
- Pertahankan bahasa Indonesia yang ringkas dan jelas.
- Pertahankan pemisahan visual antara aksi utama, aksi sekunder, dan aksi destruktif.
- Siapkan state: kosong, loading, error validasi, error umum, sukses, disabled, nonaktif.
- Hindari gaya visual yang terlalu "marketing" seperti situs publik; admin tetap terasa sebagai tool operasional yang rapi dan mudah dipakai.

## 10. Referensi File Implementasi

- Layout shell: `src/components/admin/admin-shell.tsx`
- Login: `src/app/(auth)/admin/login/page.tsx`, `src/components/auth/login-form.tsx`
- Produk: `src/app/(admin)/admin/produk/*`, `src/components/admin/product-form.tsx`, `product-table.tsx`, `product-filters.tsx`, `product-row-actions.tsx`
- Filter: `src/app/(admin)/admin/filter/*`, `src/components/admin/filter-group-*.tsx`, `filter-option-*.tsx`
- Beranda: `src/app/(admin)/admin/beranda/*`, `src/components/admin/site-settings-form.tsx`, `featured-product-*.tsx`, `homepage-document-*.tsx`
- Pesanan: `src/app/(admin)/admin/pesanan/*`
- Shared: `src/components/admin/page-header.tsx`, `flash-message.tsx`, `pagination.tsx`, `delete-dialog.tsx`
- Token/style: `components.json`, `src/app/globals.css`

# CuciKiloan — Panduan Projek

## Cara menjalankan
1. Ekstrak ZIP projek.
2. Buka folder `CuciKiloan` melalui VS Code.
3. Jalankan `index.html` menggunakan ekstensi Live Server.
4. Tekan tombol Login untuk masuk ke halaman admin.

Akun demo admin:
- Email: `admin@cucikiloan.com`
- Password: `admin123`

## Halaman website
- `index.html`: halaman beranda.
- `layanan.html`: informasi layanan, promo, video, dan form pemesanan pelanggan.
- `login.html`: halaman login admin.

## Halaman admin
- `dashboard.html`: ringkasan pesanan dan pendapatan.
- `pesanan.html`: menampilkan, menambah, mengedit, menghapus, dan mencari pesanan.
- `pelanggan.html`: mengelola data pelanggan.
- `layanan-admin.html`: mengelola nama layanan, harga, dan satuan.

## Hubungan antar data
- Data pelanggan disimpan dengan nama LocalStorage `dataPelanggan`.
- Data layanan disimpan dengan nama LocalStorage `dataLayanan`.
- Data pesanan disimpan dengan nama LocalStorage `dataPesanan`.
- Form pesanan admin mengambil pilihan pelanggan dari Data Pelanggan.
- Form pesanan admin mengambil pilihan layanan dan harga dari Data Layanan.
- Harga pesanan dihitung dari harga layanan dikalikan jumlah/berat yang dimasukkan. Nilai harga masih dapat disesuaikan sebelum disimpan.
- Pelanggan atau layanan yang masih dipakai oleh pesanan tidak dapat dihapus agar data pesanan tetap terhubung.

## Data awal
Tidak ada data pelanggan, layanan, atau pesanan contoh yang dimasukkan otomatis. Tambahkan pelanggan melalui menu Pelanggan dan tambahkan layanan melalui menu Data Layanan. Setelah keduanya tersedia, data tersebut dapat dipilih saat membuat pesanan.

Data yang dimasukkan disimpan di LocalStorage dan tetap ada ketika halaman dimuat ulang pada browser yang sama. Kode projek ini tidak menjalankan reset otomatis, sehingga data yang sudah dimasukkan tidak dihapus ketika berpindah halaman.

## Teknologi dan batasan
Projek ini menggunakan HTML, CSS, JavaScript, Tailwind CSS pada halaman publik, AdminLTE pada halaman admin, serta LocalStorage sebagai penyimpanan prototype. Data hanya tersedia pada browser/perangkat yang sama. Login merupakan login demo sisi-klien, bukan sistem keamanan produksi. Jika dosen meminta backend server sungguhan, perlu ditambahkan API dan database.

## Wireframe
Folder `wireframe/` berisi lima sketsa halaman dalam format PNG sebagai bahan rancangan UI/UX.

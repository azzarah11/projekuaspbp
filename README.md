Deskripsi Website : Aplikasi website layanan laundry berbasis web yang dirancang untuk memudahkan pelanggan melakukan pemesanan, melacak status cucian, dan memberikan ulasan, sekaligus membantu pegawai dalam mengelola pesanan, pembayaran, kurir, serta memantau pendapatan secara terpusat.

Fitur - Fitur Utama :
1. Halaman Beranda & Layanan : Informasi layanan laundry lengkap dengan tombol bantuan cepat WhatsApp (*Chat with us*).
2. Pemesanan Laundry : Formulir pemesanan layanan laundry (Cuci Kering, Cuci Setrika, Setrika Saja, Express 6 Jam) dengan kode pesanan otomatis.
3. Lacak Pemesanan : Pemantauan detail transaksi, biaya, jadwal, kurir, dan status cucian secara *real-time*.
4. Dashboard Pelanggan : Informasi akun pengguna, ganti password, serta opsi hapus akun.
5. Dashboard Pegawai :
   - Kartu ringkasan statistik (*Total pesanan, Sedang diproses, Siap diambil,* dan *Pendapatan lunas*).
   - Grafik *progress bar* pendapatan lunas per jenis layanan.
   - Tabel manajemen daftar pesanan (status bayar, pilihan kurir, jadwal penjemputan/pengantaran, dan pembaruan status cucian).
   - Panel ringkasan & daftar Rating & Ulasan Pelanggan.
6. Rating & Ulasan: Formulir interaktif bagi pelanggan untuk memberikan bintang (1–5) dan testimoni.

Cara Menjalankan Website : 
1. Nyalakan Database MySQL
   Buka XAMPP atau Laragon, lalu klik Start pada layanan MySQL.
2. Siapkan Database
   Buka `http://localhost/phpmyadmin` di browser, buat database baru bernama **`db_kilauwash`**, lalu import atau jalankan skrip SQL untuk membuat tabel `users`, `pesanan`, dan `ulasan`.
3. Buka Proyek & Terminal
   Buka folder **`projekuaspbp`** di **Visual Studio Code**, kemudian buka terminal (`Ctrl + ~` atau menu **Terminal → New Terminal**).
4. **Jalankan Server Aplikasi**
   Ketik perintah berikut di terminal:
   ```bash
   npm start


[Halaman Rating dan Ulasan]



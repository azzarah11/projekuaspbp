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

SCREENSHOT TAMPILAN WEBSITE :
[Halaman Login / Register]
<img width="926" height="445" alt="image" src="https://github.com/user-attachments/assets/db47332a-5f3e-4869-987f-319acd7faf81" />
[Halaman Dashboard]
<img width="938" height="436" alt="image" src="https://github.com/user-attachments/assets/8a5dd9ee-8c7a-4a29-9545-655c7f87d821" />
[Halaman Katalog] 
<img width="941" height="383" alt="image" src="https://github.com/user-attachments/assets/df9db970-ede7-49c4-a1a5-4c375e93a94c" />
[Halaman Pemesanan] 
<img width="938" height="381" alt="image" src="https://github.com/user-attachments/assets/3e8e1874-918f-4e04-af7d-9138b5a399aa" />
[Halaman Lacak Pesanan]
<img width="934" height="377" alt="image" src="https://github.com/user-attachments/assets/00e0d61f-b8f4-40ed-b27c-41295705ef5e" />
[Halaman Dashboard Pelanggan]
<img width="931" height="428" alt="image" src="https://github.com/user-attachments/assets/0acbbab2-7d57-4a0a-9ffd-07dcebfd40f1" />
[Halaman Dashboard Pegawai]
<img width="930" height="372" alt="image" src="https://github.com/user-attachments/assets/d28dd3ae-0694-4ae6-b221-be0613dc13e6" />
[Halaman Rating dan Ulasan]
<img width="928" height="374" alt="image" src="https://github.com/user-attachments/assets/b749533c-c2c1-4dcc-8d04-7a2e9a24277c" />

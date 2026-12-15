const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Halaman utama saat membuka http://localhost:3000
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ==========================================================
// 1. ENDPOINT GABUNGAN DAFTAR & LOGIN (/api/wush/login)
// ==========================================================
app.post('/api/wush/login', async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const usernameBersih = (username || '').trim();
        const emailBersih = (email || '').trim().toLowerCase();
        const passwordBersih = (password || '').trim();

        if (!usernameBersih || !emailBersih || !passwordBersih) {
            return res.status(400).json({ pesan: 'Username, email, dan password wajib diisi!' });
        }

        let peranOtomatis = '';
        let roleDb = '';

        if (emailBersih.endsWith('@gmail.com')) {
            peranOtomatis = 'customer';
            roleDb = 'pelanggan';
        } else if (emailBersih.endsWith('@pegawai.com')) {
            peranOtomatis = 'pegawai';
            roleDb = 'pegawai';
        } else {
            return res.status(400).json({
                pesan: 'Email tidak valid! Gunakan @gmail.com (Customer) atau @pegawai.com (Pegawai).'
            });
        }

        // Hapus 'id' dari SELECT
        const [existingUsers] = await db.query(
            'SELECT name, email, password, role FROM users WHERE email = ?',
            [emailBersih]
        );

        if (existingUsers.length > 0) {
            // PROSES LOGIN
            const userDb = existingUsers[0];
            if (userDb.name !== usernameBersih || userDb.password !== passwordBersih) {
                return res.status(401).json({
                    pesan: 'Email sudah terdaftar, tetapi username atau password salah!'
                });
            }

            return res.json({
                pesan: 'Login berhasil!',
                user: {
                    username: userDb.name,
                    email: userDb.email,
                    peran: peranOtomatis
                }
            });
        } else {
            // PROSES DAFTAR OTOMATIS
            await db.query(
                'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
                [usernameBersih, emailBersih, passwordBersih, roleDb]
            );

            return res.json({
                pesan: 'Pendaftaran berhasil! Selamat datang.',
                user: {
                    username: usernameBersih,
                    email: emailBersih,
                    peran: peranOtomatis
                }
            });
        }
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({ pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code) });
    }
});

// ==========================================================
// 2. ENDPOINT GANTI PASSWORD & DELETE AKUN (DASHBOARD)
// ==========================================================
app.post('/api/wush/ganti-password', async (req, res) => {
    const { email, passwordLama, passwordBaru } = req.body;

    try {
        if (!email || !passwordLama || !passwordBaru) {
            return res.status(400).json({ pesan: 'Semua kolom password wajib diisi!' });
        }

        // Ubah 'SELECT id' menjadi 'SELECT email'
        const [rows] = await db.query(
            'SELECT email FROM users WHERE email = ? AND password = ?',
            [email.trim().toLowerCase(), passwordLama.trim()]
        );

        if (rows.length === 0) {
            return res.status(401).json({ pesan: 'Password lama tidak sesuai!' });
        }

        await db.query(
            'UPDATE users SET password = ? WHERE email = ?',
            [passwordBaru.trim(), email.trim().toLowerCase()]
        );

        return res.json({ pesan: 'Password berhasil diperbarui!' });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({ pesan: 'Error Asli: ' + (err.sqlMessage || err.message) });
    }
});

// ==========================================================
// 3. ENDPOINT SIMPAN PESANAN & LACAK CUCIAN (BARU DITAMBAHKAN)
// ==========================================================
app.post('/api/wush/pesanan', async (req, res) => {
    const {
        nama, email, wa, alamat, layanan,
        pengantaran, tanggal, jam, promo, pembayaran, catatan
    } = req.body;

    try {
        if (!nama || !email || !layanan) {
            return res.status(400).json({ pesan: 'Nama, email, dan layanan wajib diisi!' });
        }

        const angkaAcak = Math.floor(1000 + Math.random() * 9000);
        const kodePesanan = `LDR-${angkaAcak}`;

        await db.query(
            `INSERT INTO pesanan 
            (kode_pesanan, nama, email, no_wa, alamat, layanan, pengantaran, tanggal_jemput, jam_jemput, kode_promo, pembayaran, catatan) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                kodePesanan,
                nama.trim(),
                email.trim().toLowerCase(),
                (wa || '').trim(),
                (alamat || '').trim(),
                layanan,
                pengantaran || 'Datang sendiri ke outlet',
                tanggal || null,
                jam || '-',
                (promo || '').trim(),
                pembayaran || 'Tunai',
                (catatan || '').trim()
            ]
        );

        return res.json({
            pesan: `Pesanan berhasil dikirim! Simpan kode pesanan Anda: ${kodePesanan}`,
            kode_pesanan: kodePesanan
        });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({ pesan: 'Error Asli: ' + (err.sqlMessage || err.message) });
    }
});

app.get('/api/wush/lacak/:kode', async (req, res) => {
    const kodeBersih = (req.params.kode || '').trim().toUpperCase();

    try {
        const [rows] = await db.query(
            'SELECT * FROM pesanan WHERE kode_pesanan = ?',
            [kodeBersih]
        );

        if (rows.length === 0) {
            return res.status(404).json({ pesan: `Kode pesanan "${kodeBersih}" tidak ditemukan!` });
        }

        return res.json({ pesanan: rows[0] });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({ pesan: 'Error Asli: ' + (err.sqlMessage || err.message) });
    }
});

// Jalankan server di port 3000
app.listen(PORT, () => {
    console.log(`Server Wush Laundry berjalan di http://localhost:${PORT}`);
});
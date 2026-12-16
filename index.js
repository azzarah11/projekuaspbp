const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

function tentukanPeranDariEmail(email) {
    if (email === 'pegawai@gmail.com') {
        return 'pegawai';
    }
    if (email.endsWith('@gmail.com')) {
        return 'customer';
    }
    return '';
}

// Halaman utama
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// LOGIN SAJA (cek email & password)
app.post('/api/wush/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const emailBersih = (email || '').trim().toLowerCase();
        const passwordBersih = (password || '').trim();

        if (!emailBersih || !passwordBersih) {
            return res.status(400).json({ pesan: 'Email dan password wajib diisi.' });
        }

        const peranOtomatis = tentukanPeranDariEmail(emailBersih);
        if (!peranOtomatis) {
            return res.status(400).json({
                pesan: 'Email tidak valid. Gunakan @gmail.com.'
            });
        }

        const [rows] = await db.query(
            'SELECT name, email, password FROM users WHERE email = ?',
            [emailBersih]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                belum_terdaftar: true,
                pesan: 'Akun belum terdaftar. Silakan daftar terlebih dahulu.'
            });
        }

        const userDb = rows[0];
        if (userDb.password !== passwordBersih) {
            return res.status(401).json({ pesan: 'Password salah.' });
        }

        return res.json({
            pesan: 'Login berhasil.',
            user: {
                username: userDb.name,
                email: userDb.email,
                peran: peranOtomatis
            }
        });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// REGISTER AKUN BARU
app.post('/api/wush/register', async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const usernameBersih = (username || '').trim();
        const emailBersih = (email || '').trim().toLowerCase();
        const passwordBersih = (password || '').trim();

        if (!usernameBersih || !emailBersih || !passwordBersih) {
            return res.status(400).json({ pesan: 'Username, email, dan password wajib diisi.' });
        }

        if (emailBersih === 'pegawai@gmail.com') {
            return res.status(403).json({
                pesan: 'Email pegawai@gmail.com khusus akun pegawai. Silakan masuk lewat halaman Login.'
            });
        }

        const peranOtomatis = tentukanPeranDariEmail(emailBersih);
        if (!peranOtomatis) {
            return res.status(400).json({
                pesan: 'Email tidak valid. Gunakan @gmail.com.'
            });
        }

        const [existing] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [emailBersih]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                pesan: 'Email sudah terdaftar. Silakan masuk melalui halaman Login.'
            });
        }

        await db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [usernameBersih, emailBersih, passwordBersih]
        );

        return res.json({
            pesan: 'Pendaftaran berhasil! Selamat datang.',
            user: {
                username: usernameBersih,
                email: emailBersih,
                peran: peranOtomatis
            }
        });
    } catch (err) {
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                pesan: 'Email sudah terdaftar. Silakan masuk melalui halaman Login.'
            });
        }
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Ganti password akun
app.post('/api/wush/ganti-password', async (req, res) => {
    const { email, passwordLama, passwordBaru } = req.body;

    try {
        const emailBersih = (email || '').trim().toLowerCase();
        const lamaBersih = (passwordLama || '').trim();
        const baruBersih = (passwordBaru || '').trim();

        if (!emailBersih || !lamaBersih || !baruBersih) {
            return res.status(400).json({ pesan: 'Semua kolom password wajib diisi.' });
        }

        const [rows] = await db.query(
            'SELECT email FROM users WHERE email = ? AND password = ?',
            [emailBersih, lamaBersih]
        );

        if (rows.length === 0) {
            return res.status(401).json({ pesan: 'Password lama tidak sesuai.' });
        }

        await db.query(
            'UPDATE users SET password = ? WHERE email = ?',
            [baruBersih, emailBersih]
        );

        return res.json({ pesan: 'Password berhasil diperbarui.' });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Hapus akun
app.delete('/api/wush/delete-akun', async (req, res) => {
    const { username, email } = req.body;

    try {
        const emailBersih = (email || '').trim().toLowerCase();
        const usernameBersih = (username || '').trim();

        if (!emailBersih) {
            return res.status(400).json({ pesan: 'Email akun wajib dikirim.' });
        }

        const querySql = usernameBersih
            ? 'DELETE FROM users WHERE email = ? AND name = ?'
            : 'DELETE FROM users WHERE email = ?';
        const params = usernameBersih ? [emailBersih, usernameBersih] : [emailBersih];

        const [result] = await db.query(querySql, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ pesan: 'Akun tidak ditemukan.' });
        }

        return res.json({ pesan: 'Akun berhasil dihapus.' });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Simpan pesanan baru
app.post('/api/wush/pesanan', async (req, res) => {
    const {
        nama, email, wa, alamat, layanan,
        pengantaran, tanggal, jam, promo, pembayaran, catatan
    } = req.body;

    try {
        const namaBersih = (nama || '').trim();
        const emailBersih = (email || '').trim().toLowerCase();
        const layananBersih = (layanan || '').trim();

        if (!namaBersih || !emailBersih || !layananBersih) {
            return res.status(400).json({ pesan: 'Nama, email, dan layanan wajib diisi.' });
        }

        const angkaAcak = Math.floor(1000 + Math.random() * 9000);
        const kodePesanan = `LDR-${angkaAcak}`;

        await db.query(
            `INSERT INTO pesanan
            (kode_pesanan, nama, email, no_wa, alamat, layanan, pengantaran, tanggal_jemput, jam_jemput, kode_promo, pembayaran, catatan)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                kodePesanan,
                namaBersih,
                emailBersih,
                (wa || '').trim(),
                (alamat || '').trim(),
                layananBersih,
                pengantaran || 'Datang sendiri ke outlet',
                tanggal || null,
                jam || '-',
                (promo || '').trim(),
                pembayaran || 'Tunai',
                (catatan || '').trim()
            ]
        );

        return res.json({
            pesan: `Pesanan berhasil dikirim. Simpan kode pesanan Anda: ${kodePesanan}`,
            kode_pesanan: kodePesanan
        });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Lacak status pesanan
app.get('/api/wush/lacak/:kode', async (req, res) => {
    const kodeBersih = (req.params.kode || '').trim().toUpperCase();

    try {
        const [rows] = await db.query(
            'SELECT * FROM pesanan WHERE kode_pesanan = ?',
            [kodeBersih]
        );

        if (rows.length === 0) {
            return res.status(404).json({ pesan: `Kode pesanan "${kodeBersih}" tidak ditemukan.` });
        }

        return res.json({ pesanan: rows[0] });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Ambil semua ulasan pelanggan dari MySQL
app.get('/api/wush/ulasan', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, nama, rating, ulasan, tanggal FROM ulasan ORDER BY id ASC'
        );
        return res.json({ ulasan: rows });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Simpan ulasan pelanggan baru ke MySQL
app.post('/api/wush/ulasan', async (req, res) => {
    const { nama, rating, ulasan, tanggal } = req.body;

    try {
        const namaBersih = (nama || '').trim();
        const ratingAngka = Number(rating);
        const ulasanBersih = (ulasan || '').trim();
        const tanggalBersih = (tanggal || new Date().toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })).trim();

        if (!namaBersih || !ulasanBersih || !ratingAngka || ratingAngka < 1 || ratingAngka > 5) {
            return res.status(400).json({ pesan: 'Nama, rating (1-5), dan ulasan wajib diisi.' });
        }

        const [result] = await db.query(
            'INSERT INTO ulasan (nama, rating, ulasan, tanggal) VALUES (?, ?, ?, ?)',
            [namaBersih, ratingAngka, ulasanBersih, tanggalBersih]
        );

        return res.json({
            pesan: 'Terima kasih! Ulasan berhasil disimpan.',
            id: result.insertId
        });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Jalankan server
app.listen(PORT, () => {
    console.log(`Server Wush Laundry berjalan di http://localhost:${PORT}`);
});
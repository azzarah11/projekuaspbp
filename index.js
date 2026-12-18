const express = require('express');
const path = require('path');
const db = require('./database');
const bcrypt = require('bcrypt');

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

function hitungTotalPesananBackend(layanan, beratKg, pengantaran, promo) {
    var kg = parseInt(beratKg, 10);
    if (isNaN(kg) || kg < 1) kg = 1;
    if (kg > 5) kg = 5;

    var tarif = 11000;
    if (layanan.indexOf('25.000') > -1) tarif = 25000;
    else if (layanan.indexOf('12.000') > -1) tarif = 12000;
    else if (layanan.indexOf('8.000') > -1) tarif = 8000;
    else if (layanan.indexOf('6.000') > -1) tarif = 6000;
    else if (layanan.indexOf('5.000') > -1) tarif = 5000;

    var ongkir = 0;
    if (pengantaran && pengantaran.indexOf('5.000') > -1) {
        ongkir = 5000;
    }

    var subtotal = tarif * kg;
    var kodePromo = (promo || '').trim().toUpperCase();
    var diskon = kodePromo === 'BILAS10' ? Math.round(subtotal * 0.1) : 0;

    return {
        berat: kg,
        subtotal: subtotal,
        diskon: diskon,
        ongkir: ongkir,
        total: Math.max(0, subtotal - diskon) + ongkir
    };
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
        const passwordCocok = await bcrypt.compare(passwordBersih, userDb.password);
        if (!passwordCocok) {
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

        const passwordHash = await bcrypt.hash(passwordBersih, 10);

        await db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [usernameBersih, emailBersih, passwordHash]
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
            'SELECT email, password FROM users WHERE email = ?',
            [emailBersih]
        );

        if (rows.length === 0) {
            return res.status(404).json({ pesan: 'Akun tidak ditemukan.' });
        }

        const lamaCocok = await bcrypt.compare(lamaBersih, rows[0].password);
        if (!lamaCocok) {
            return res.status(401).json({ pesan: 'Password lama tidak sesuai.' });
        }

        const baruHash = await bcrypt.hash(baruBersih, 10);

        await db.query(
            'UPDATE users SET password = ? WHERE email = ?',
            [baruHash, emailBersih]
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

// Simpan pesanan baru (dengan berat 1-5, promo, total harga, status awal, dan kode pesanan)
app.post('/api/wush/pesanan', async (req, res) => {
    const {
        nama, email, wa, alamat, layanan, berat_kg,
        pengantaran, tanggal, jam, promo, pembayaran, catatan
    } = req.body;

    try {
        const namaBersih = (nama || '').trim();
        const emailBersih = (email || '').trim().toLowerCase();
        const layananBersih = (layanan || '').trim();
        const promoBersih = (promo || '').trim().toUpperCase();
        const metodeBayarBersih = (pembayaran || '').trim() || 'QRIS';

        if (!namaBersih || !emailBersih || !layananBersih) {
            return res.status(400).json({ pesan: 'Nama, email, dan layanan wajib diisi.' });
        }

        const hitungan = hitungTotalPesananBackend(layananBersih, berat_kg, pengantaran, promoBersih);
        const angkaAcak = Math.floor(1000 + Math.random() * 9000);
        const kodePesanan = `LDR-${angkaAcak}`;

        await db.query(
            `INSERT INTO pesanan
            (kode_pesanan, nama, email, no_wa, alamat, layanan, berat_kg, total_harga,
             pengantaran, tanggal_jemput, jam_jemput, kode_promo, pembayaran, status_bayar, status_cucian, catatan)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Belum bayar', 'Menunggu', ?)`,
            [
                kodePesanan,
                namaBersih,
                emailBersih,
                (wa || '').trim(),
                (alamat || '').trim(),
                layananBersih,
                hitungan.berat,
                hitungan.total,
                pengantaran || 'Datang sendiri ke outlet',
                tanggal || null,
                jam || '-',
                promoBersih,
                metodeBayarBersih,
                (catatan || '').trim()
            ]
        );

        return res.json({
            pesan: `Pesanan berhasil dikirim. Simpan kode pesanan Anda: ${kodePesanan}`,
            kode_pesanan: kodePesanan,
            berat_kg: hitungan.berat,
            diskon: hitungan.diskon,
            total_harga: hitungan.total,
            pembayaran: metodeBayarBersih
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

// Ambil semua pesanan untuk dashboard pegawai
app.get('/api/wush/pesanan', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM pesanan ORDER BY id DESC');
        return res.json({ pesanan: rows });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
});

// Fungsi bersama untuk update bayar / kurir / jadwal / status cucian (mendukung PUT & PATCH)
async function handleUpdatePesanan(req, res) {
    const kodeBersih = (req.params.kode || '').trim().toUpperCase();
    const { status_bayar, bayar, kurir, jam_jemput, status_cucian } = req.body;

    try {
        const [cek] = await db.query('SELECT * FROM pesanan WHERE kode_pesanan = ?', [kodeBersih]);
        if (cek.length === 0) {
            return res.status(404).json({ pesan: 'Pesanan tidak ditemukan.' });
        }

        const lama = cek[0];
        const nilaiBayarInput = status_bayar !== undefined ? status_bayar : bayar;
        const bayarBaru = nilaiBayarInput !== undefined ? nilaiBayarInput : lama.status_bayar;
        const kurirBaru = kurir !== undefined ? kurir : lama.kurir;
        const jadwalBaru = jam_jemput !== undefined ? jam_jemput : lama.jam_jemput;
        const statusBaru = status_cucian !== undefined ? status_cucian : lama.status_cucian;

        await db.query(
            `UPDATE pesanan
             SET status_bayar = ?, kurir = ?, jam_jemput = ?, status_cucian = ?
             WHERE kode_pesanan = ?`,
            [bayarBaru, kurirBaru, jadwalBaru, statusBaru, kodeBersih]
        );

        return res.json({
            pesan: `Pesanan ${kodeBersih} berhasil diperbarui.`,
            pesanan: {
                kode_pesanan: kodeBersih,
                status_bayar: bayarBaru,
                kurir: kurirBaru,
                jam_jemput: jadwalBaru,
                status_cucian: statusBaru
            }
        });
    } catch (err) {
        console.error('Database Error:', err);
        return res.status(500).json({
            pesan: 'Error Asli: ' + (err.sqlMessage || err.message || err.code)
        });
    }
}

app.patch('/api/wush/pesanan/:kode', handleUpdatePesanan);
app.put('/api/wush/pesanan/:kode', handleUpdatePesanan);

// Tandai pembayaran lunas saat pelanggan klik kirim bukti bayar via WA
app.post('/api/wush/pesanan/:kode/konfirmasi-wa', async (req, res) => {
    const kodeBersih = (req.params.kode || '').trim().toUpperCase();

    try {
        const [cek] = await db.query('SELECT * FROM pesanan WHERE kode_pesanan = ?', [kodeBersih]);
        if (cek.length === 0) {
            return res.status(404).json({ pesan: 'Pesanan tidak ditemukan.' });
        }

        await db.query(
            'UPDATE pesanan SET status_bayar = ? WHERE kode_pesanan = ?',
            ['Lunas', kodeBersih]
        );

        return res.json({
            pesan: `Status pembayaran ${kodeBersih} diperbarui menjadi Lunas.`,
            kode_pesanan: kodeBersih,
            status_bayar: 'Lunas'
        });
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

// Endpoint sementara untuk membuat/reset akun pegawai dengan password bcrypt
app.get('/api/buat-pegawai', async (req, res) => {
    try {
        const emailPegawai = 'pegawai@gmail.com';
        const passwordAsli = 'pegawai123'; // Ganti sesuai password yang kamu mau
        const passwordHash = await bcrypt.hash(passwordAsli, 10);

        const [cek] = await db.query('SELECT id FROM users WHERE email = ?', [emailPegawai]);

        if (cek.length > 0) {
            await db.query('UPDATE users SET password = ? WHERE email = ?', [passwordHash, emailPegawai]);
            return res.send(`Password akun <b>${emailPegawai}</b> berhasil diperbarui dengan bcrypt! Silakan login dengan password: <b>${passwordAsli}</b>`);
        }

        await db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            ['Pegawai Wush', emailPegawai, passwordHash]
        );
        return res.send(`Akun <b>${emailPegawai}</b> berhasil dibuat! Silakan login dengan password: <b>${passwordAsli}</b>`);
    } catch (err) {
        console.error(err);
        return res.status(500).send('Gagal membuat akun pegawai: ' + err.message);
    }
});

// Endpoint sementara untuk mengubah semua password lama (teks biasa) ke bcrypt
app.get('/api/hash-semua-user', async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, email, password FROM users');
        let diubah = 0;

        for (const u of users) {
            if (!u.password.startsWith('$2b$') && !u.password.startsWith('$2a$')) {
                const hash = await bcrypt.hash(u.password, 10);
                await db.query('UPDATE users SET password = ? WHERE id = ?', [hash, u.id]);
                diubah++;
            }
        }

        return res.send(`Selesai! Sebanyak <b>${diubah}</b> akun berhasil diubah ke bcrypt.`);
    } catch (err) {
        console.error(err);
        return res.status(500).send('Gagal: ' + err.message);
    }
});

// Jalankan server
app.listen(PORT, () => {
    console.log(`Server Wush Laundry berjalan di http://localhost:${PORT}`);
});
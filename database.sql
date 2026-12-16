CREATE DATABASE IF NOT EXISTS db_kilauwash;
USE db_kilauwash;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pesanan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kode_pesanan VARCHAR(30) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    no_wa VARCHAR(30) DEFAULT '',
    alamat TEXT,
    layanan VARCHAR(150) NOT NULL,
    pengantaran VARCHAR(100) DEFAULT 'Datang sendiri ke outlet',
    tanggal_jemput DATE DEFAULT NULL,
    jam_jemput VARCHAR(50) DEFAULT '-',
    kode_promo VARCHAR(50) DEFAULT '',
    pembayaran VARCHAR(50) DEFAULT 'Tunai',
    status_bayar VARCHAR(30) DEFAULT 'Belum Lunas',
    total_harga INT DEFAULT 0,
    catatan TEXT,
    status_cucian VARCHAR(50) DEFAULT 'Menunggu',
    kurir VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO users (name, email, password) VALUES
('Budi Santoso', 'budi@gmail.com', '123456'),
('Pegawai Wush', 'pegawai@gmail.com', '123456');

CREATE TABLE ulasan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    rating INT NOT NULL,
    ulasan TEXT NOT NULL,
    tanggal TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
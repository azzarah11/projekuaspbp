CREATE DATABASE IF NOT EXISTS `db_kilauwash`
DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `db_kilauwash`;

-- 1. Tabel users
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data awal (dummy) untuk tabel users
INSERT IGNORE INTO `users` (`name`, `email`, `password`) VALUES
('Pegawai Wush', 'pegawai@gmail.com', '123456');

-- 2. Tabel pesanan
CREATE TABLE IF NOT EXISTS `pesanan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `kode_pesanan` varchar(30) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `no_wa` varchar(30) DEFAULT '',
  `alamat` text DEFAULT NULL,
  `layanan` varchar(150) NOT NULL,
  `berat_kg` int(11) DEFAULT 1,
  `pengantaran` varchar(100) DEFAULT 'Datang sendiri ke outlet',
  `tanggal_jemput` date DEFAULT NULL,
  `jam_jemput` varchar(50) DEFAULT '-',
  `kode_promo` varchar(50) DEFAULT '',
  `pembayaran` varchar(50) DEFAULT 'Tunai',
  `status_bayar` varchar(30) DEFAULT 'Belum Lunas',
  `total_harga` int(11) DEFAULT 0,
  `catatan` text DEFAULT NULL,
  `status_cucian` varchar(50) DEFAULT 'Menunggu',
  `kurir` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `kode_pesanan` (`kode_pesanan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel ulasan
CREATE TABLE IF NOT EXISTS `ulasan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `rating` int(11) NOT NULL,
  `ulasan` text NOT NULL,
  `tanggal` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
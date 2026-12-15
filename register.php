<?php
session_start();

if (isset($_SESSION['isLogin'])) {
    header("location: " . ($_SESSION['role'] == 'admin' ? "admin.php" : "pelanggan.php"));
    exit;
}

include 'database.php';

$pesan = "";
$tipe_pesan = "";

if (isset($_POST['register'])) {
    $name     = trim($_POST['name']);
    $email    = trim($_POST['email']);
    $password = trim($_POST['password']);
    $role     = 'pelanggan'; // Otomatis pelanggan

    if ($name == "" || $email == "" || $password == "") {
        $pesan = "Semua kolom wajib diisi!";
        $tipe_pesan = "danger";
    } elseif (strlen($password) < 4) {
        $pesan = "Password minimal 4 karakter!";
        $tipe_pesan = "danger";
    } else {
        $cek = mysqli_query($koneksi, "SELECT * FROM users WHERE email='$email'");
        if (mysqli_num_rows($cek) > 0) {
            $pesan = "Email sudah terdaftar!";
            $tipe_pesan = "danger";
        } else {
            $register = "INSERT INTO users (name, email, password, role) VALUES ('$name', '$email', '$password', '$role')";

            if (mysqli_query($koneksi, $register)) {
                $pesan = "Data tersimpan! Silakan login menggunakan akun Anda.";
                $tipe_pesan = "success";
            } else {
                $pesan = "Data gagal tersimpan: " . mysqli_error($koneksi);
                $tipe_pesan = "danger";
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Register - KilauWash</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body class="bg-light">

  <nav class="navbar navbar-light bg-white shadow-sm">
    <div class="container">
      <a class="navbar-brand fw-bold text-primary-custom" href="index.php">
        <i class="bi bi-droplet-fill"></i> Kilau<span class="text-dark">Wash</span>
      </a>
      <a href="index.php" class="btn btn-outline-secondary btn-sm">Kembali ke Beranda</a>
    </div>
  </nav>

  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-5">
        <div class="card border-0 shadow rounded-4 p-4">
          <h3 class="fw-bold mb-1">Daftar Akun Pelanggan</h3>
          <p class="text-secondary small mb-3">Lengkapi data di bawah ini untuk membuat akun.</p>

          <?php if ($pesan != "") : ?>
            <div class="alert alert-<?= $tipe_pesan; ?> py-2 small">
              <?= $pesan; ?>
            </div>
          <?php endif; ?>

          <form action="register.php" method="POST">
            <div class="mb-3">
              <label class="form-label fw-semibold">Nama Lengkap</label>
              <input type="text" name="name" id="name" class="form-control" placeholder="Masukkan nama lengkap" required>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Email</label>
              <input type="email" name="email" id="email" class="form-control" placeholder="nama@email.com" required>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Password</label>
              <input type="password" name="password" id="password" class="form-control" placeholder="Minimal 4 karakter" required>
            </div>
            <button type="submit" name="register" class="btn btn-primary-custom w-100 py-2 fw-bold">Register</button>
          </form>

          <p class="text-center small text-secondary mt-3 mb-0">
            Sudah punya akun? <a href="login.php" class="text-primary-custom fw-semibold">Masuk di sini</a>
          </p>
        </div>
      </div>
    </div>
  </div>

</body>
</html>
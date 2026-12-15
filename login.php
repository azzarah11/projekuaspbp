<?php
session_start();

if (isset($_SESSION['isLogin'])) {
    if ($_SESSION['role'] == 'admin') {
        header("location: admin.php");
    } else {
        header("location: pelanggan.php");
    }
    exit;
}

include 'database.php';

$pesan_error = "";

if (isset($_POST['login'])) {
    $username = trim($_POST['username']);
    $password = trim($_POST['password']);

    if ($username == "" || $password == "") {
        $pesan_error = "Username dan password tidak boleh kosong!";
    } else {
        $login = "SELECT * FROM user WHERE username='$username' AND password='$password'";
        $result = mysqli_query($koneksi, $login);

        if (mysqli_num_rows($result) > 0) {
            $data = mysqli_fetch_assoc($result);

            $_SESSION['username'] = $data['username'];
            $_SESSION['role']     = $data['role'];
            $_SESSION['isLogin']  = TRUE;

            // Arahkan sesuai jenis akun (pelanggan atau admin)
            if ($data['role'] == 'admin') {
                header('location: admin.php');
            } else {
                header('location: pelanggan.php');
            }
            exit;
        } else {
            $pesan_error = "Login gagal! Username atau password salah.";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login - KilauWash</title>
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
          <h3 class="fw-bold mb-1">Login Akun</h3>
          <p class="text-secondary small mb-3">Masuk sebagai Pelanggan atau Admin.</p>

          <?php if ($pesan_error != "") : ?>
            <div class="alert alert-danger py-2 small">
              <?= $pesan_error; ?>
            </div>
          <?php endif; ?>

          <form action="login.php" method="POST">
            <div class="mb-3">
              <label class="form-label fw-semibold">Username</label>
              <input type="text" name="username" id="username" class="form-control" placeholder="Masukkan username" required>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Password</label>
              <input type="password" name="password" id="password" class="form-control" placeholder="Masukkan password" required>
            </div>
            <button type="submit" name="login" class="btn btn-primary-custom w-100 py-2 fw-bold">Login</button>
          </form>

          <p class="text-center small text-secondary mt-3 mb-0">
            Belum punya akun? <a href="register.php" class="text-primary-custom fw-semibold">Daftar di sini</a>
          </p>
        </div>
      </div>
    </div>
  </div>

</body>
</html>
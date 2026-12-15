<?php
require 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$name     = trim($data['name'] ?? '');
$email    = strtolower(trim($data['email'] ?? ''));
$phone    = trim($data['phone'] ?? '');
$password = $data['password'] ?? '';
$role     = ($data['role'] === 'admin') ? 'admin' : 'pelanggan';

// 1. Validasi isian di sisi server
if (strlen($name) < 3 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Data pendaftaran tidak valid atau belum lengkap.']);
    exit;
}

// 2. Cek apakah email sudah terdaftar
$cek = $conn->prepare("SELECT id FROM users WHERE email = ?");
$cek->bind_param("s", $email);
$cek->execute();
$cek->store_result();

if ($cek->num_rows > 0) {
    http_response_code(409);
    echo json_encode(['status' => 'error', 'message' => 'Email sudah terdaftar. Silakan gunakan email lain atau masuk.']);
    exit;
}
$cek->close();

// 3. Enkripsi password & simpan ke database
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $name, $email, $phone, $hashedPassword, $role);

if ($stmt->execute()) {
    $userData = [
        'id'    => $stmt->insert_id,
        'name'  => $name,
        'email' => $email,
        'phone' => $phone,
        'role'  => $role
    ];
    $_SESSION['user'] = $userData;

    echo json_encode([
        'status'  => 'success',
        'message' => 'Pendaftaran berhasil.',
        'user'    => $userData
    ]);
} else {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Gagal menyimpan data ke database.']);
}

$stmt->close();
$conn->close();
?>
<?php
require 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$email    = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || empty($password)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Email dan kata sandi wajib diisi dengan benar.']);
    exit;
}

$stmt = $conn->prepare("SELECT id, name, email, phone, password, role FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    if (password_verify($password, $row['password'])) {
        unset($row['password']); // Hapus password sebelum dikirim ke frontend
        $_SESSION['user'] = $row;

        echo json_encode([
            'status'  => 'success',
            'message' => 'Login berhasil.',
            'user'    => $row
        ]);
        exit;
    }
}

http_response_code(401);
echo json_encode(['status' => 'error', 'message' => 'Email atau kata sandi salah.']);

$stmt->close();
$conn->close();
?>
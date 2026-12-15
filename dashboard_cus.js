document.addEventListener("DOMContentLoaded", function () {
    const rawUser = localStorage.getItem("wush_user");

    // 1. Jika belum login, arahkan kembali ke halaman login
    if (!rawUser) {
        alert("Silakan login terlebih dahulu!");
        window.location.href = "login.html";
        return;
    }

    let dataUser;
    try {
        dataUser = JSON.parse(rawUser);
    } catch (e) {
        console.error("Gagal membaca data sesi pengguna:", e);
        localStorage.removeItem("wush_user");
        window.location.href = "login.html";
        return;
    }

    // 2. Tampilkan data user di halaman dashboard (mendukung kedua variasi ID HTML)
    const elTampilUsername = document.getElementById("tampilUsername");
    const elTampilEmail = document.getElementById("tampilEmail") || document.getElementById("emailUserTampil");
    const elInfoNavbar = document.getElementById("infoUserNavbar") || document.getElementById("sapaanUser");
    const elNamaTampil = document.getElementById("namaUserTampil");

    if (elTampilUsername) elTampilUsername.textContent = dataUser.username || "Pelanggan";
    if (elNamaTampil) elNamaTampil.textContent = "Selamat datang, " + (dataUser.username || "Pelanggan") + "!";
    if (elTampilEmail) elTampilEmail.textContent = dataUser.email || "";
    if (elInfoNavbar) elInfoNavbar.textContent = "Halo, " + (dataUser.username || "Pelanggan");

    function tampilkanNotif(teks, jenis) {
        const box = document.getElementById("pesanNotif");
        if (box) {
            box.textContent = teks;
            box.className = `alert alert-${jenis} py-2 small`;
        } else {
            alert(teks);
        }
    }

    // 3. Fungsi Logout (mendukung tombol atas & bawah)
    function logoutAkun() {
        localStorage.removeItem("wush_user");
        window.location.href = "index.html";
    }

    const tombolLogoutIds = ["btnLogout", "btnLogoutNav", "btnLogoutAtas", "btnLogoutBawah"];
    tombolLogoutIds.forEach(function (id) {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener("click", logoutAkun);
    });

    // 4. Tampilkan / Sembunyikan Form Ganti Password
    const btnToggleGanti = document.getElementById("btnToggleGanti");
    const formGantiPassword = document.getElementById("formGantiPassword");

    if (btnToggleGanti && formGantiPassword) {
        btnToggleGanti.addEventListener("click", function () {
            formGantiPassword.classList.toggle("d-none");
        });
    }

    // 5. Proses Simpan Password Baru
    if (formGantiPassword) {
        formGantiPassword.addEventListener("submit", async function (e) {
            e.preventDefault();
            const passwordLama = document.getElementById("passwordLama").value.trim();
            const passwordBaru = document.getElementById("passwordBaru").value.trim();

            try {
                const res = await fetch("/api/wush/ganti-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: dataUser.email,
                        passwordLama: passwordLama,
                        passwordBaru: passwordBaru
                    })
                });
                const hasil = await res.json();

                if (res.ok) {
                    tampilkanNotif(hasil.pesan, "success");
                    formGantiPassword.reset();
                    formGantiPassword.classList.add("d-none");
                } else {
                    tampilkanNotif(hasil.pesan || "Gagal mengganti password.", "danger");
                }
            } catch (err) {
                tampilkanNotif("Gagal terhubung ke server backend.", "danger");
            }
        });
    }

    // 6. Proses Delete Akun
    const btnDeleteAkun = document.getElementById("btnDeleteAkun");
    if (btnDeleteAkun) {
        btnDeleteAkun.addEventListener("click", async function () {
            const yakin = confirm(`Yakin ingin menghapus akun "${dataUser.username}" secara permanen?`);
            if (!yakin) return;

            try {
                const res = await fetch("/api/wush/delete-akun", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        username: dataUser.username,
                        email: dataUser.email
                    })
                });
                const hasil = await res.json();

                if (res.ok) {
                    alert(hasil.pesan);
                    localStorage.removeItem("wush_user");
                    window.location.href = "login.html";
                } else {
                    tampilkanNotif(hasil.pesan || "Gagal menghapus akun.", "danger");
                }
            } catch (err) {
                tampilkanNotif("Gagal terhubung ke server backend.", "danger");
            }
        });
    }
});
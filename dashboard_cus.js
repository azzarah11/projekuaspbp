document.addEventListener("DOMContentLoaded", function () {
    // 1. Cek Sesi Login
    const dataUser = JSON.parse(localStorage.getItem("wush_user"));
    if (!dataUser) {
        alert("Silakan login terlebih dahulu!");
        window.location.href = "login.html";
        return;
    }

    // Tampilkan data user yang sedang login
    document.getElementById("tampilUsername").textContent = dataUser.username;
    document.getElementById("tampilEmail").textContent = dataUser.email;
    document.getElementById("infoUserNavbar").textContent = "Halo, " + dataUser.username;

    function tampilkanNotif(teks, jenis) {
        const box = document.getElementById("pesanNotif");
        box.textContent = teks;
        box.className = `alert alert-${jenis} py-2 small`;
    }

    // 2. Proses Logout
    function prosesLogout() {
        localStorage.removeItem("wush_user");
        window.location.href = "login.html";
    }
    document.getElementById("btnLogout").addEventListener("click", prosesLogout);
    document.getElementById("btnLogoutNav").addEventListener("click", prosesLogout);

    // 3. Tampilkan / Sembunyikan Form Ganti Password
    document.getElementById("btnToggleGanti").addEventListener("click", function () {
        document.getElementById("formGantiPassword").classList.toggle("d-none");
    });

    // 4. Proses Simpan Password Baru
    document.getElementById("formGantiPassword").addEventListener("submit", async function (e) {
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
                document.getElementById("formGantiPassword").reset();
                document.getElementById("formGantiPassword").classList.add("d-none");
            } else {
                tampilkanNotif(hasil.pesan || "Gagal mengganti password.", "danger");
            }
        } catch (err) {
            tampilkanNotif("Gagal terhubung ke server backend.", "danger");
        }
    });

    // 5. Proses Delete Akun
    document.getElementById("btnDeleteAkun").addEventListener("click", async function () {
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
});
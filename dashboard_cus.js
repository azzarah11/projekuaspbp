document.addEventListener("DOMContentLoaded", function () {
    const rawUser = localStorage.getItem("wush_user");

    if (!rawUser) {
        alert("Silakan login terlebih dahulu.");
        window.location.href = "login.html";
        return;
    }

    let dataUser;
    try {
        dataUser = JSON.parse(rawUser);
    } catch (err) {
        console.error("Format sesi tidak valid:", err);
        localStorage.removeItem("wush_user");
        window.location.href = "login.html";
        return;
    }

    const namaAkun = dataUser.username || "Pelanggan";
    const emailAkun = dataUser.email || "-";

    const elNamaTampil = document.getElementById("namaUserTampil");
    const elEmailTampil = document.getElementById("emailUserTampil");
    const elSapaanUser = document.getElementById("sapaanUser");

    if (elNamaTampil) elNamaTampil.textContent = "Selamat datang, " + namaAkun + ".";
    if (elEmailTampil) elEmailTampil.textContent = emailAkun;
    if (elSapaanUser) elSapaanUser.textContent = "Halo, " + namaAkun;

    function tampilkanNotif(teks, jenis) {
        const box = document.getElementById("pesanNotif");
        if (box) {
            box.textContent = teks;
            box.className = "alert alert-" + jenis + " py-2 small";
        } else {
            alert(teks);
        }
    }

    function logoutAkun() {
        localStorage.removeItem("wush_user");
        window.location.href = "index.html";
    }

    ["btnLogoutAtas", "btnLogoutBawah"].forEach(function (id) {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener("click", logoutAkun);
    });

    const btnToggleGanti = document.getElementById("btnToggleGanti");
    const formGantiPassword = document.getElementById("formGantiPassword");

    if (btnToggleGanti && formGantiPassword) {
        btnToggleGanti.addEventListener("click", function () {
            formGantiPassword.classList.toggle("d-none");
        });
    }

    if (formGantiPassword) {
        formGantiPassword.addEventListener("submit", async function (e) {
            e.preventDefault();
            const passwordLama = document.getElementById("passwordLama").value.trim();
            const passwordBaru = document.getElementById("passwordBaru").value.trim();

            if (!passwordLama || !passwordBaru) {
                tampilkanNotif("Password lama dan password baru wajib diisi.", "danger");
                return;
            }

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
                    tampilkanNotif(hasil.pesan || "Password berhasil diperbarui.", "success");
                    formGantiPassword.reset();
                    formGantiPassword.classList.add("d-none");
                } else {
                    tampilkanNotif(hasil.pesan || "Gagal mengganti password.", "danger");
                }
            } catch (err) {
                console.error(err);
                tampilkanNotif("Koneksi ke server gagal.", "danger");
            }
        });
    }

    const btnDeleteAkun = document.getElementById("btnDeleteAkun");
    if (btnDeleteAkun) {
        btnDeleteAkun.addEventListener("click", async function () {
            const yakin = confirm("Yakin menghapus akun \"" + namaAkun + "\" secara permanen?");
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
                    alert(hasil.pesan || "Akun berhasil dihapus.");
                    localStorage.removeItem("wush_user");
                    window.location.href = "login.html";
                } else {
                    tampilkanNotif(hasil.pesan || "Gagal menghapus akun.", "danger");
                }
            } catch (err) {
                console.error(err);
                tampilkanNotif("Koneksi ke server gagal.", "danger");
            }
        });
    }
});
document.addEventListener("DOMContentLoaded", function () {
    var formLogin = document.getElementById("formLogin");
    var inputEmail = document.getElementById("emailLogin");
    var inputPassword = document.getElementById("passwordLogin");
    var btnMasuk = document.getElementById("btnMasuk");

    if (!formLogin) return;

    formLogin.addEventListener("submit", async function (e) {
        e.preventDefault();

        var email = inputEmail.value.trim().toLowerCase();
        var password = inputPassword.value.trim();

        if (btnMasuk) {
            btnMasuk.disabled = true;
            btnMasuk.textContent = "Memproses...";
        }

        try {
            var response = await fetch("/api/wush/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email, password: password })
            });

            var data = await response.json();

            if (response.ok) {
                if (data.user) {
                    localStorage.setItem("wush_user", JSON.stringify(data.user));
                }

                var peranUser = data.user && data.user.peran ? data.user.peran.toLowerCase() : "";
                if (email === "pegawai@gmail.com" || email.indexOf("@pegawai.com") > -1 || peranUser === "pegawai" || peranUser === "admin") {
                    window.location.href = "dashboard_pegawai.html";
                } else {
                    window.location.href = "index.html";
                }
            } else if (response.status === 404 && data.belum_terdaftar) {
                alert(data.pesan);
                window.location.href = "register.html?email=" + encodeURIComponent(email);
            } else {
                alert(data.pesan || "Email atau password salah!");
            }
        } catch (error) {
            console.error(error);
            alert("Gagal terhubung ke server backend.");
        } finally {
            if (btnMasuk) {
                btnMasuk.disabled = false;
                btnMasuk.textContent = "Masuk";
            }
        }
    });
});
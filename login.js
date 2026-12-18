document.addEventListener("DOMContentLoaded", function () {
    var formLogin = document.getElementById("formLogin");
    var inputEmail = document.getElementById("emailLogin");
    var inputPassword = document.getElementById("passwordLogin");
    var btnMasuk = document.getElementById("btnMasuk");

    if (!formLogin) return;

    function ambilTujuanRedirectAman() {
        var params = new URLSearchParams(window.location.search);
        var tujuan = params.get("redirect") || localStorage.getItem("wush_redirect_after_login") || "";

        localStorage.removeItem("wush_redirect_after_login");

        if (!tujuan) return "";
        if (tujuan.indexOf("://") > -1 || tujuan.indexOf("//") === 0) return "";
        if (tujuan.toLowerCase().indexOf("login.html") > -1 || tujuan.toLowerCase().indexOf("register.html") > -1) return "";

        return tujuan;
    }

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
                var adalahPegawai = (
                    email === "pegawai@gmail.com" ||
                    email.indexOf("@pegawai.com") > -1 ||
                    peranUser === "pegawai" ||
                    peranUser === "admin"
                );

                if (adalahPegawai) {
                    localStorage.removeItem("wush_redirect_after_login");
                    window.location.href = "dashboard_pegawai.html";
                } else {
                    var tujuanRedirect = ambilTujuanRedirectAman();
                    window.location.href = tujuanRedirect || "index.html";
                }
            } else if (response.status === 404 && data.belum_terdaftar) {
                alert(data.pesan);
                var params = new URLSearchParams(window.location.search);
                var redirect = params.get("redirect") || localStorage.getItem("wush_redirect_after_login") || "";
                var urlDaftar = "register.html?email=" + encodeURIComponent(email);
                if (redirect && redirect.indexOf("://") === -1 && redirect.indexOf("//") !== 0) {
                    urlDaftar += "&redirect=" + encodeURIComponent(redirect);
                }
                window.location.href = urlDaftar;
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
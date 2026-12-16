document.addEventListener("DOMContentLoaded", function () {
    var formRegister = document.getElementById("formRegister");
    var inputUsername = document.getElementById("usernameRegister");
    var inputEmail = document.getElementById("emailRegister");
    var inputPassword = document.getElementById("passwordRegister");
    var btnDaftar = document.getElementById("btnDaftar");

    if (!formRegister) return;

    // Jika diarahkan dari login.html?email=..., otomatis isi email & saran username
    var params = new URLSearchParams(window.location.search);
    var emailDariLogin = params.get("email");
    if (emailDariLogin) {
        inputEmail.value = emailDariLogin;
        var awalan = emailDariLogin.split("@")[0].replace(/[._-]+/g, " ").trim();
        if (awalan) {
            inputUsername.value = awalan.charAt(0).toUpperCase() + awalan.slice(1);
        }
    }

    formRegister.addEventListener("submit", async function (e) {
        e.preventDefault();

        var username = inputUsername.value.trim();
        var email = inputEmail.value.trim().toLowerCase();
        var password = inputPassword.value.trim();

        if (btnDaftar) {
            btnDaftar.disabled = true;
            btnDaftar.textContent = "Mendaftarkan...";
        }

        try {
            var response = await fetch("/api/wush/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            });

            var data = await response.json();

            if (response.ok) {
                alert(data.pesan || "Pendaftaran berhasil!");
                if (data.user) {
                    localStorage.setItem("wush_user", JSON.stringify(data.user));
                }

                var peranUser = data.user && data.user.peran ? data.user.peran : "";
                if (email.indexOf("@pegawai.com") > -1 || peranUser === "pegawai") {
                    window.location.href = "dashboard-pegawai.html";
                } else {
                    window.location.href = "dashboard_cus.html";
                }
            } else {
                alert(data.pesan || "Pendaftaran gagal.");
            }
        } catch (error) {
            console.error(error);
            alert("Gagal terhubung ke server backend.");
        } finally {
            if (btnDaftar) {
                btnDaftar.disabled = false;
                btnDaftar.textContent = "Daftar";
            }
        }
    });
});
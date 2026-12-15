document.addEventListener("DOMContentLoaded", function () {
    var formLogin = document.getElementById("formLogin");
    if (!formLogin) {
        return;
    }

    formLogin.addEventListener("submit", async function (e) {
        e.preventDefault();

        var username = document.getElementById("usernameLogin").value;
        var email = document.getElementById("emailLogin").value.toLowerCase();
        var password = document.getElementById("passwordLogin").value;

        var endpointApi = "/api/wush/login";

        try {
            var response = await fetch(endpointApi, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: username, email: email, password: password })
            });

            var data = await response.json();

            if (response.ok) {
                if (data.user) {
                    localStorage.setItem("wush_user", JSON.stringify(data.user));
                }

                var peranUser = data.user && data.user.peran ? data.user.peran : "";

                if (email.indexOf("@pegawai.com") > -1 || peranUser === "pegawai" || peranUser === "admin") {
                    window.location.href = "dashboard-pegawai.html";
                } else {
                    window.location.href = "dashboard_cus.html";
                }
            } else {
                alert(data.pesan || "Username, email, atau password salah!");
            }
        } catch (error) {
            alert("Gagal terhubung ke server backend.");
        }
    });
});
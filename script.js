// hapus sesi otomatis kalau halaman baru saja di-refresh
(function hapusSesiSaatRefresh() {
    var navEntries = window.performance && window.performance.getEntriesByType
        ? window.performance.getEntriesByType("navigation")
        : [];
    var isReload = (navEntries.length > 0 && navEntries[0].type === "reload")
        || (window.performance && window.performance.navigation && window.performance.navigation.type === 1);

    if (isReload) {
        localStorage.removeItem("wush_user");
        localStorage.removeItem("wush_redirect_after_login");
        sessionStorage.removeItem("wush_user");
    }
})();

// ambil data sesi aktif dari localStorage atau sessionStorage
function ambilUserAktif() {
    var raw = localStorage.getItem("wush_user") || sessionStorage.getItem("wush_user");
    if (!raw || raw === "null" || raw === "undefined") return null;
    try {
        return JSON.parse(raw);
    } catch (err) {
        localStorage.removeItem("wush_user");
        sessionStorage.removeItem("wush_user");
        return null;
    }
}

// bersihkan sesi lalu arahkan ke halaman tujuan
function logoutWush(tujuan) {
    localStorage.removeItem("wush_user");
    localStorage.removeItem("wush_redirect_after_login");
    sessionStorage.removeItem("wush_user");
    window.location.replace(tujuan || "login.html");
}

// tahan link anchor jika diperlukan
function tahanLink(event) {
    if (event) event.preventDefault();
}

// arahkan ke login sambil menyimpan tujuan kembali setelah login
function arahkanKeLogin(tujuan) {
    var target = tujuan || "pemesanan.html";
    localStorage.setItem("wush_redirect_after_login", target);
    window.location.href = "login.html?redirect=" + encodeURIComponent(target);
}

// guard tombol pesan / pickup / keranjang: wajib login dulu
function pesanItem(layanan) {
    var user = ambilUserAktif();
    var target = "pemesanan.html?pickup=1";

    if (!user) {
        alert("Silakan login terlebih dahulu sebelum memesan.");
        arahkanKeLogin(target);
        return false;
    }

    if (layanan) {
        sessionStorage.setItem("wush_layanan_terpilih", layanan);
    }
    window.location.href = target;
    return true;
}

// cek cepat kode pesanan lalu buka halaman lacak
function bukaHalamanLacak() {
    var input = document.getElementById("inputKode");
    var kode = input ? input.value.trim().toUpperCase() : "";
    if (!kode) {
        alert("Masukkan kode pesanan terlebih dahulu.");
        return;
    }
    window.location.href = "lacak_pemesanan.html?kode=" + encodeURIComponent(kode);
}

// render ulang area akun di navbar sesuai status sesi
function renderNavbarAkun() {
    var area = document.getElementById("areaAkunNavbar");
    if (!area) return;

    var user = ambilUserAktif();
    if (!user) {
        area.innerHTML =
            '<a href="login.html" class="btn-oren">Login</a>' +
            '<a href="register.html" class="btn-putih">Daftar</a>';
        return;
    }

    var dashHref = user.peran === "pegawai" ? "dashboard_pegawai.html" : "dashboard_cus.html";
    var nama = user.username || user.email || "Akun";

    area.innerHTML =
        '<a href="' + dashHref + '" class="btn-oren">' + nama + '</a>' +
        '<button type="button" id="btnLogoutNavbar" class="btn-putih">Logout</button>';

    var btnLogout = document.getElementById("btnLogoutNavbar");
    if (btnLogout) {
        btnLogout.addEventListener("click", function () {
            logoutWush("index.html");
        });
    }
}

// muat daftar ulasan & rata-rata rating di beranda
async function muatUlasanBeranda() {
    var listEl = document.getElementById("listUlasan");
    var rataEl = document.getElementById("rataRating");
    var bintangEl = document.getElementById("bintangRata");
    var jumlahEl = document.getElementById("jumlahRating");
    if (!listEl) return;

    try {
        var res = await fetch("/api/wush/ulasan");
        var hasil = await res.json();
        var daftar = res.ok && Array.isArray(hasil.ulasan) ? hasil.ulasan : [];

        if (daftar.length === 0) {
            if (rataEl) rataEl.textContent = "0.0";
            if (bintangEl) bintangEl.textContent = "☆☆☆☆☆";
            if (jumlahEl) jumlahEl.textContent = "0 ulasan pelanggan";
            return;
        }

        var total = 0;
        for (var i = 0; i < daftar.length; i++) {
            total += Number(daftar[i].rating || 0);
        }
        var rata = total / daftar.length;
        var bulat = Math.round(rata);

        if (rataEl) rataEl.textContent = rata.toFixed(1);
        if (bintangEl) bintangEl.textContent = "★".repeat(bulat) + "☆".repeat(5 - bulat);
        if (jumlahEl) jumlahEl.textContent = daftar.length + " ulasan pelanggan";

        listEl.innerHTML = "";
        var terbaru = daftar.slice().reverse();
        for (var j = 0; j < terbaru.length; j++) {
            var u = terbaru[j];
            var skor = Math.max(1, Math.min(5, Number(u.rating || 5)));

            var kartu = document.createElement("div");
            kartu.className = "kartu-ulasan";

            var kepala = document.createElement("div");
            kepala.className = "kepala-ulasan";

            var nama = document.createElement("p");
            nama.className = "nama-ulasan";
            nama.textContent = u.nama || "Pelanggan";

            var bintang = document.createElement("span");
            bintang.className = "bintang-ulasan";
            bintang.textContent = "★".repeat(skor) + "☆".repeat(5 - skor);

            kepala.append(nama, bintang);

            var isi = document.createElement("p");
            isi.className = "isi-ulasan";
            isi.textContent = u.ulasan || "";

            var tgl = document.createElement("div");
            tgl.className = "tanggal-ulasan";
            tgl.textContent = u.tanggal || "";

            kartu.append(kepala, isi, tgl);
            listEl.appendChild(kartu);
        }
    } catch (err) {
        console.error("Gagal memuat ulasan:", err);
    }
}

// setup form rating & ulasan untuk customer yang login
function initFormUlasan() {
    var kolomForm = document.getElementById("kolomFormUlasan");
    var kolomDaftar = document.getElementById("kolomDaftarUlasan");
    var form = document.getElementById("formUlasan");
    var user = ambilUserAktif();

    if (kolomForm && kolomDaftar) {
        if (user && user.peran !== "pegawai") {
            kolomForm.style.display = "";
            kolomDaftar.className = "col-lg-7";
            var inputNama = document.getElementById("namaUlasan");
            if (inputNama && !inputNama.value && user.username) {
                inputNama.value = user.username;
            }
        } else {
            kolomForm.style.display = "none";
            kolomDaftar.className = "col-lg-12";
        }
    }

    if (!form) return;

    var ratingTerpilih = 0;
    var buttons = document.querySelectorAll("#pilihBintang button");
    var teksRating = document.getElementById("teksRating");

    buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            ratingTerpilih = Number(btn.getAttribute("data-rating") || 0);
            buttons.forEach(function (b) {
                var nilai = Number(b.getAttribute("data-rating") || 0);
                b.classList.toggle("aktif", nilai <= ratingTerpilih);
            });
            if (teksRating) {
                teksRating.textContent = "Rating dipilih: " + ratingTerpilih + " / 5 bintang";
            }
        });
    });

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        var nama = document.getElementById("namaUlasan").value.trim();
        var ulasan = document.getElementById("isiUlasan").value.trim();

        if (!nama || !ulasan || ratingTerpilih < 1 || ratingTerpilih > 5) {
            alert("Lengkapi nama, rating 1-5 bintang, dan ulasan.");
            return;
        }

        try {
            var res = await fetch("/api/wush/ulasan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nama: nama,
                    rating: ratingTerpilih,
                    ulasan: ulasan
                })
            });
            var hasil = await res.json();
            if (!res.ok) {
                alert(hasil.pesan || "Gagal mengirim ulasan.");
                return;
            }

            alert(hasil.pesan || "Terima kasih! Ulasan berhasil disimpan.");
            form.reset();
            ratingTerpilih = 0;
            buttons.forEach(function (b) { b.classList.remove("aktif"); });
            if (teksRating) teksRating.textContent = "Pilih rating 1–5 bintang";
            muatUlasanBeranda();
        } catch (err) {
            console.error(err);
            alert("Koneksi ke server gagal.");
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    renderNavbarAkun();

    // cegat link ke pemesanan.html di beranda / katalog kalau belum login
    document.querySelectorAll('a[href^="pemesanan.html"]').forEach(function (link) {
        if (link.hasAttribute("onclick")) return;
        link.addEventListener("click", function (e) {
            if (!ambilUserAktif()) {
                e.preventDefault();
                alert("Silakan login terlebih dahulu sebelum memesan.");
                arahkanKeLogin(link.getAttribute("href") || "pemesanan.html");
            }
        });
    });

    muatUlasanBeranda();
    initFormUlasan();
});
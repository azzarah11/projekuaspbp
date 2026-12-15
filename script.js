function tahanLink(event) {
    event.preventDefault();
}

function gantiHarga(tombol, hargaBaru) {
    var wadahOpsi = tombol.parentElement;
    var semuaOpsi = wadahOpsi.getElementsByClassName("tombol-opsi");
    for (var i = 0; i < semuaOpsi.length; i++) {
        semuaOpsi[i].classList.remove("terpilih");
    }
    tombol.classList.add("terpilih");

    var kartu = wadahOpsi.parentElement;
    var teksHarga = kartu.getElementsByClassName("angka-harga")[0];
    teksHarga.innerText = hargaBaru;
}

function pilihKategori(kategori, tombol) {
    var semuaTab = document.getElementsByClassName("tab-kategori");
    for (var i = 0; i < semuaTab.length; i++) {
        semuaTab[i].classList.remove("aktif");
    }
    tombol.classList.add("aktif");

    // Reset kolom pencarian saat pindah tab kategori
    var inputCari = document.getElementById("inputCari");
    if (inputCari) {
        inputCari.value = "";
    }

    // Tampilkan pil filter sub-kategori HANYA di Kiloan, sembunyikan di Satuan
    var barisFilter = document.getElementById("barisFilterSub");
    if (barisFilter) {
        barisFilter.style.display = (kategori === "satuan") ? "none" : "flex";
    }

    // Reset pil filter ke "Semua"
    var semuaPil = document.getElementsByClassName("pil-filter");
    for (var k = 0; k < semuaPil.length; k++) {
        semuaPil[k].classList.remove("aktif");
    }
    if (semuaPil.length > 0) {
        semuaPil[0].classList.add("aktif");
    }

    var semuaKartu = document.getElementsByClassName("kartu-harga");
    for (var j = 0; j < semuaKartu.length; j++) {
        if (semuaKartu[j].getAttribute("data-kategori") === kategori) {
            semuaKartu[j].style.display = "block";
        } else {
            semuaKartu[j].style.display = "none";
        }
    }
}

function filterSub(sub, tombol) {
    var semuaPil = document.getElementsByClassName("pil-filter");
    for (var i = 0; i < semuaPil.length; i++) {
        semuaPil[i].classList.remove("aktif");
    }
    tombol.classList.add("aktif");

    // Cek kategori yang sedang aktif (kiloan / satuan)
    var kategoriAktif = "kiloan";
    var semuaTab = document.getElementsByClassName("tab-kategori");
    for (var t = 0; t < semuaTab.length; t++) {
        if (semuaTab[t].classList.contains("aktif")) {
            if (semuaTab[t].innerText.toLowerCase().indexOf("satuan") > -1) {
                kategoriAktif = "satuan";
            }
        }
    }

    var semuaKartu = document.getElementsByClassName("kartu-harga");
    for (var j = 0; j < semuaKartu.length; j++) {
        var kategoriKartu = semuaKartu[j].getAttribute("data-kategori") || "";
        var nilaiSub = semuaKartu[j].getAttribute("data-sub") || "";
        var cocokKategori = (kategoriKartu === kategoriAktif);

        if (cocokKategori && (sub === "semua" || nilaiSub.indexOf(sub) > -1)) {
            semuaKartu[j].style.display = "block";
        } else {
            semuaKartu[j].style.display = "none";
        }
    }
}

function cariLayanan() {
    var kataKunci = document.getElementById("inputCari").value.toLowerCase();

    var kategoriAktif = "kiloan";
    var semuaTab = document.getElementsByClassName("tab-kategori");
    for (var t = 0; t < semuaTab.length; t++) {
        if (semuaTab[t].classList.contains("aktif")) {
            if (semuaTab[t].innerText.toLowerCase().indexOf("satuan") > -1) {
                kategoriAktif = "satuan";
            }
        }
    }

    var semuaKartu = document.getElementsByClassName("kartu-harga");
    for (var i = 0; i < semuaKartu.length; i++) {
        var kategoriKartu = semuaKartu[i].getAttribute("data-kategori") || "";
        var namaLayanan = semuaKartu[i].getAttribute("data-nama") || "";
        if (kategoriKartu === kategoriAktif && namaLayanan.indexOf(kataKunci) > -1) {
            semuaKartu[i].style.display = "block";
        } else {
            semuaKartu[i].style.display = "none";
        }
    }
}

function pesanItem(namaLayanan) {
    var inputLayanan = document.getElementById("pilihLayanan");
    if (inputLayanan) {
        inputLayanan.value = namaLayanan;
    }
}

// ==========================================================
// TERHUBUNG KE BACKEND MYSQL & SESI LOGIN
// ==========================================================

// 1. Kirim Form Pemesanan ke Database MySQL
async function kirimPesanan(event) {
    event.preventDefault();

    var dataPesanan = {
        nama: document.getElementById("namaPemesan").value,
        email: document.getElementById("emailPemesan").value,
        wa: document.getElementById("waPemesan").value,
        alamat: document.getElementById("alamatPemesan").value,
        layanan: document.getElementById("pilihLayanan").value,
        pengantaran: document.getElementById("pilihAntar").value,
        tanggal: document.getElementById("tglJemput").value,
        jam: document.getElementById("jamJemput").value,
        promo: document.getElementById("kodePromo").value,
        pembayaran: document.getElementById("metodeBayar").value,
        catatan: document.getElementById("catatanPesan").value
    };

    try {
        var res = await fetch("/api/wush/pesanan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dataPesanan)
        });
        var hasil = await res.json();

        if (res.ok) {
            alert(hasil.pesan);
            document.getElementById("inputKode").value = hasil.kode_pesanan;
            cekStatusCucian();
            event.target.reset();
            isiOtomatisDataUser();
        } else {
            alert(hasil.pesan || "Gagal menyimpan pesanan.");
        }
    } catch (err) {
        alert("Gagal terhubung ke server backend.");
    }
}

// 2. Cek Status Cucian dari Database MySQL
async function cekStatusCucian() {
    var kode = document.getElementById("inputKode").value.trim().toUpperCase();
    if (!kode) {
        alert("Masukkan kode pesanan terlebih dahulu (contoh: LDR-1234)!");
        return;
    }

    try {
        var res = await fetch("/api/wush/lacak/" + encodeURIComponent(kode));
        var hasil = await res.json();

        if (res.ok && hasil.pesanan) {
            var p = hasil.pesanan;
            document.getElementById("hasilKode").textContent = p.kode_pesanan;
            document.getElementById("hasilRingkasan").textContent = p.nama + " · " + p.layanan;
            document.getElementById("hasilBayar").textContent = p.pembayaran || "-";
            document.getElementById("hasilJemput").textContent = p.tanggal_jemput
                ? p.tanggal_jemput.split("T")[0] + " (" + p.jam_jemput + ")"
                : p.pengantaran;
            document.getElementById("hasilAntar").textContent = p.pengantaran || "-";
            document.getElementById("hasilKurir").textContent = p.kurir || "Belum ditugaskan";
            document.getElementById("hasilKondisi").textContent = p.status_cucian || "Menunggu";
        } else {
            alert(hasil.pesan || "Kode pesanan tidak ditemukan!");
        }
    } catch (err) {
        alert("Gagal mengambil data pelacakan dari server.");
    }
}

// 3. Tampilkan Ringkasan Nota Pesanan
function lihatNota() {
    var kode = document.getElementById("hasilKode").textContent;
    var ringkasan = document.getElementById("hasilRingkasan").textContent;
    var bayar = document.getElementById("hasilBayar").textContent;
    var status = document.getElementById("hasilKondisi").textContent;

    if (ringkasan.indexOf("- · -") > -1) {
        alert("Silakan cek kode pesanan terlebih dahulu sebelum melihat nota!");
        return;
    }

    alert(
        "=== NOTA WUSH LAUNDRY ===\n" +
        "Kode Pesanan : " + kode + "\n" +
        "Detail       : " + ringkasan + "\n" +
        "Pembayaran   : " + bayar + "\n" +
        "Status       : " + status
    );
}

// 4. Sinkronisasi Status Login & Auto-Fill Data User
function isiOtomatisDataUser() {
    var dataUser = localStorage.getItem("wush_user");
    if (!dataUser) return;

    try {
        var user = JSON.parse(dataUser);
        var linkDashboard = (user.peran === "pegawai" || user.peran === "admin")
            ? "dashboard-pegawai.html"
            : "dashboard_cus.html";

        var areaAkun = document.getElementById("areaAkunNavbar");
        if (areaAkun) {
            areaAkun.innerHTML =
                '<a href="' + linkDashboard + '" class="btn-oren">👤 ' + (user.username || "Dashboard") + '</a>' +
                '<button type="button" id="btnLogoutIndex" class="btn btn-outline-danger btn-sm fw-semibold">Logout</button>';

            var btnLogoutIndex = document.getElementById("btnLogoutIndex");
            if (btnLogoutIndex) {
                btnLogoutIndex.addEventListener("click", function () {
                    localStorage.removeItem("wush_user");
                    window.location.href = "login.html";
                });
            }
        } else {
            var tombolLoginNav = document.querySelector('.navbar a[href="login.html"]');
            if (tombolLoginNav) {
                tombolLoginNav.textContent = "Dashboard (" + user.username + ")";
                tombolLoginNav.href = linkDashboard;
            }
        }

        var inputNama = document.getElementById("namaPemesan");
        var inputEmail = document.getElementById("emailPemesan");
        if (inputNama && !inputNama.value) inputNama.value = user.username || "";
        if (inputEmail && !inputEmail.value) inputEmail.value = user.email || "";
    } catch (e) {
        console.error("Gagal membaca sesi user:", e);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    isiOtomatisDataUser();
    // Tampilkan default kategori Kiloan saat halaman pertama kali dibuka
    var tabPertama = document.querySelector(".tab-kategori.aktif");
    if (tabPertama) {
        pilihKategori("kiloan", tabPertama);
    }
});
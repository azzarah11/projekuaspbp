function tahanLink(event) {
    event.preventDefault();
}

function cekPriceList() {
    alert("Price list lengkap Wush Laundry tersedia di bagian Katalog Harga di bawah!");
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

    var semuaKartu = document.getElementsByClassName("kartu-harga");
    for (var j = 0; j < semuaKartu.length; j++) {
        if (sub === "semua" || semuaKartu[j].getAttribute("data-sub") === sub) {
            semuaKartu[j].style.display = "block";
        } else {
            semuaKartu[j].style.display = "none";
        }
    }
}

function cariLayanan() {
    var kataKunci = document.getElementById("inputCari").value.toLowerCase();
    var semuaKartu = document.getElementsByClassName("kartu-harga");
    for (var i = 0; i < semuaKartu.length; i++) {
        var namaLayanan = semuaKartu[i].getAttribute("data-nama");
        if (namaLayanan.indexOf(kataKunci) > -1) {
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
// BAGIAN YANG DIUBAH & DITAMBAHKAN (TERHUBUNG KE BACKEND)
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

// 4. Fungsi Pembantu untuk Deteksi Login User di Halaman Utama
function isiOtomatisDataUser() {
    var dataUser = JSON.parse(localStorage.getItem("wush_user"));
    if (dataUser) {
        var tombolLoginNav = document.querySelector('.navbar a[href="login.html"]');
        if (tombolLoginNav) {
            tombolLoginNav.textContent = "Dashboard (" + dataUser.username + ")";
            tombolLoginNav.href = dataUser.peran === "pegawai"
                ? "dashboard-pegawai.html"
                : "dashboard_cus.html";
        }

        var inputNama = document.getElementById("namaPemesan");
        var inputEmail = document.getElementById("emailPemesan");
        if (inputNama && !inputNama.value) inputNama.value = dataUser.username;
        if (inputEmail && !inputEmail.value) inputEmail.value = dataUser.email;
    }
}

document.addEventListener("DOMContentLoaded", isiOtomatisDataUser);
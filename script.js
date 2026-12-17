var kodePesananTerakhir = "";

var GAMBAR_STATUS_LACAK = {
    menunggu: {
        src: "kurir.png",
        alt: "Menunggu kurir menjemput"
    },
    dijemput: {
        src: "kurir.png",
        alt: "Cucian sedang dijemput kurir"
    },
    dicuci: {
        src: "keranjang.png",
        alt: "Cucian sedang dicuci"
    },
    siap: {
        src: "kemeja.png",
        alt: "Cucian sudah siap"
    },
    diantar: {
        src: "kurir.png",
        alt: "Cucian sedang diantar kurir"
    },
    selesai: {
        src: "kemeja.png",
        alt: "Pesanan cucian selesai"
    },
    default: {
        src: "kurir.png",
        alt: "Status cucian"
    }
};

function perbaruiGambarStatusLacak(status) {
    var imgEl = document.getElementById("imgStatusLacak");
    if (!imgEl) return;

    var kunci = String(status || "").toLowerCase().trim();
    var konfig = GAMBAR_STATUS_LACAK[kunci] || GAMBAR_STATUS_LACAK.default;

    imgEl.src = konfig.src;
    imgEl.alt = konfig.alt;
}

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
    if (teksHarga) {
        teksHarga.innerText = hargaBaru;
    }
}

function pilihKategori(kategori, tombol) {
    var semuaTab = document.getElementsByClassName("tab-kategori");
    for (var i = 0; i < semuaTab.length; i++) {
        semuaTab[i].classList.remove("aktif");
    }
    if (tombol) {
        tombol.classList.add("aktif");
    }

    var inputCari = document.getElementById("inputCari");
    if (inputCari) {
        inputCari.value = "";
    }

    var barisFilter = document.getElementById("barisFilterSub");
    if (barisFilter) {
        barisFilter.style.display = (kategori === "satuan") ? "none" : "flex";
    }

    var semuaPil = document.getElementsByClassName("pil-filter");
    for (var k = 0; k < semuaPil.length; k++) {
        semuaPil[k].classList.remove("aktif");
    }
    if (semuaPil.length > 0) {
        semuaPil[0].classList.add("aktif");
    }

    var semuaKartu = document.getElementsByClassName("kartu-harga");
    for (var j = 0; j < semuaKartu.length; j++) {
        semuaKartu[j].style.display = (semuaKartu[j].getAttribute("data-kategori") === kategori) ? "block" : "none";
    }
}

function ambilKategoriAktif() {
    var semuaTab = document.getElementsByClassName("tab-kategori");
    for (var t = 0; t < semuaTab.length; t++) {
        if (semuaTab[t].classList.contains("aktif")) {
            if (semuaTab[t].innerText.toLowerCase().indexOf("satuan") > -1) {
                return "satuan";
            }
        }
    }
    return "kiloan";
}

function filterSub(sub, tombol) {
    var semuaPil = document.getElementsByClassName("pil-filter");
    for (var i = 0; i < semuaPil.length; i++) {
        semuaPil[i].classList.remove("aktif");
    }
    if (tombol) {
        tombol.classList.add("aktif");
    }

    var kategoriAktif = ambilKategoriAktif();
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
    var inputCari = document.getElementById("inputCari");
    var kataKunci = inputCari ? inputCari.value.toLowerCase().trim() : "";
    var kategoriAktif = ambilKategoriAktif();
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

function ambilTarifLayanan(layanan) {
    if (layanan.indexOf("25.000") > -1) return 25000;
    if (layanan.indexOf("12.000") > -1) return 12000;
    if (layanan.indexOf("8.000") > -1) return 8000;
    if (layanan.indexOf("6.000") > -1) return 6000;
    if (layanan.indexOf("5.000") > -1) return 5000;
    return 11000;
}

function hitungTotalPesanan() {
    var elLayanan = document.getElementById("pilihLayanan");
    var elBerat = document.getElementById("beratKg");
    var elAntar = document.getElementById("pilihAntar");
    var elRincian = document.getElementById("rincianHargaForm");
    var elOngkir = document.getElementById("rincianOngkirForm");
    var elTotal = document.getElementById("tampilTotalForm");
    if (!elLayanan) return 0;

    var kg = elBerat ? (parseInt(elBerat.value, 10) || 1) : 1;
    if (kg < 1) kg = 1;
    if (kg > 5) kg = 5;

    var tarif = ambilTarifLayanan(elLayanan.value);
    var ongkir = (elAntar && elAntar.value.indexOf("5.000") > -1) ? 5000 : 0;
    var subtotal = tarif * kg;
    var total = subtotal + ongkir;

    if (elRincian) {
        elRincian.textContent = tarif.toLocaleString("id-ID") + " x " + kg + " = " + formatRupiah(subtotal);
    }
    if (elOngkir) {
        elOngkir.textContent = ongkir > 0 ? formatRupiah(ongkir) : "Gratis";
    }
    if (elTotal) {
        elTotal.textContent = formatRupiah(total);
    }
    return total;
}

function salinKodeBaru() {
    var el = document.getElementById("teksKodeBaru");
    if (!el) return;
    var kode = el.textContent.trim();
    if (navigator.clipboard) {
        navigator.clipboard.writeText(kode);
    }
    alert("Kode " + kode + " berhasil disalin.");
}

function salinNorek() {
    var el = document.getElementById("nomorNorekTeks");
    if (!el) return;
    var norek = el.textContent.trim();
    if (navigator.clipboard) {
        navigator.clipboard.writeText(norek);
    }
    alert("Nomor rekening " + norek + " berhasil disalin.");
}

function simpanKodeLacak() {
    var elKodeBaru = document.getElementById("teksKodeBaru");
    if (elKodeBaru && elKodeBaru.textContent.trim()) {
        sessionStorage.setItem("wush_kode_lacak", elKodeBaru.textContent.trim());
    }
}

function bukaHalamanLacak() {
    var inputKode = document.getElementById("inputKode");
    var kode = inputKode ? inputKode.value.trim().toUpperCase() : "";
    if (!kode) {
        alert("Masukkan kode pesanan terlebih dahulu (contoh: LDR-001).");
        return;
    }
    sessionStorage.setItem("wush_kode_lacak", kode);
    window.location.href = "lacak_pemesanan.html?kode=" + encodeURIComponent(kode);
}

function pasangAksiTombolWa(kodePesanan) {
    var btnWa = document.getElementById("btnWaBuktiBayar");
    if (!btnWa) return;

    btnWa.onclick = function () {
        var kode = (kodePesanan || kodePesananTerakhir || "").trim().toUpperCase();
        if (!kode) return;

        fetch("/api/wush/pesanan/" + encodeURIComponent(kode) + "/konfirmasi-wa", {
            method: "POST"
        })
            .then(function (res) { return res.json(); })
            .then(function () {
                var inputLacak = document.getElementById("inputKode");
                if (inputLacak && inputLacak.value.trim().toUpperCase() === kode) {
                    cekStatusCucian(kode);
                }
            })
            .catch(function (err) {
                console.error("Gagal update status bayar:", err);
            });
    };
}

function tampilkanInstruksiBayar(metode, kodePesanan, totalHarga, detailPesanan) {
    var panelQris = document.getElementById("panelBayarQris");
    var panelNorek = document.getElementById("panelBayarNorek");
    var nominalQris = document.getElementById("nominalBayarQris");
    var nominalNorek = document.getElementById("nominalBayarNorek");
    var nominalGelap = document.getElementById("nominalKartuGelap");
    var itemGelap = document.getElementById("ringkasanItemBayar");
    var daftarCara = document.getElementById("daftarCaraBayar");
    var btnWa = document.getElementById("btnWaBuktiBayar");

    var teksTotal = formatRupiah(totalHarga);
    if (nominalQris) nominalQris.textContent = teksTotal;
    if (nominalNorek) nominalNorek.textContent = teksTotal;
    if (nominalGelap) nominalGelap.textContent = teksTotal;
    if (itemGelap && detailPesanan) {
        itemGelap.textContent = detailPesanan.berat_kg + "x " + detailPesanan.layanan;
    }

    if (panelQris) panelQris.style.display = (metode === "QRIS") ? "block" : "none";
    if (panelNorek) panelNorek.style.display = (metode !== "QRIS") ? "block" : "none";

    if (daftarCara) {
        if (metode === "QRIS") {
            daftarCara.innerHTML =
                "<li>Buka e-wallet atau m-banking.</li>" +
                "<li>Scan QRIS Wush Laundry di samping.</li>" +
                "<li>Pastikan nominalnya " + teksTotal + ".</li>" +
                "<li>Kirim bukti scan lewat WA untuk kode " + kodePesanan + ".</li>";
        } else {
            daftarCara.innerHTML =
                "<li>Salin nomor rekening BCA Wush Laundry.</li>" +
                "<li>Transfer sesuai nominal " + teksTotal + ".</li>" +
                "<li>Kirim bukti transfer lewat WA untuk kode " + kodePesanan + ".</li>";
        }
    }

    if (btnWa) {
        var noWaAdmin = "6288235890515";
        var pesanWa = "Halo Wush Laundry, saya ingin mengirim bukti pembayaran (" + metode + ") untuk kode pesanan " + kodePesanan;
        btnWa.href = "https://wa.me/" + noWaAdmin + "?text=" + encodeURIComponent(pesanWa);
        pasangAksiTombolWa(kodePesanan);
    }
}

function isiLacakOtomatis() {
    var elKodeBaru = document.getElementById("teksKodeBaru");
    var elInputKode = document.getElementById("inputKode");
    if (elKodeBaru && elInputKode) {
        elInputKode.value = elKodeBaru.textContent.trim();
        cekStatusCucian(elKodeBaru.textContent.trim());
    }
}

function pesanItem(namaLayanan) {
    sessionStorage.setItem("wush_layanan_terpilih", namaLayanan);
    var inputLayanan = document.getElementById("pilihLayanan");
    if (inputLayanan) {
        inputLayanan.value = namaLayanan;
    }
    hitungTotalPesanan();
}

function formatRupiah(angka) {
    return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

async function kirimPesanan(event) {
    event.preventDefault();

    var elBerat = document.getElementById("beratKg");
    var beratKg = elBerat ? (parseInt(elBerat.value, 10) || 1) : 1;
    if (beratKg < 1) beratKg = 1;
    if (beratKg > 5) beratKg = 5;

    var totalHarga = hitungTotalPesanan();

    var dataPesanan = {
        nama: document.getElementById("namaPemesan").value.trim(),
        email: document.getElementById("emailPemesan").value.trim(),
        wa: document.getElementById("waPemesan").value.trim(),
        alamat: document.getElementById("alamatPemesan").value.trim(),
        layanan: document.getElementById("pilihLayanan").value,
        berat_kg: beratKg,
        total_harga: totalHarga,
        pengantaran: document.getElementById("pilihAntar").value,
        tanggal: document.getElementById("tglJemput").value,
        jam: document.getElementById("jamJemput").value,
        promo: document.getElementById("kodePromo").value.trim(),
        pembayaran: document.getElementById("metodeBayar").value,
        catatan: document.getElementById("catatanPesan").value.trim()
    };

    try {
        var res = await fetch("/api/wush/pesanan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dataPesanan)
        });
        var hasil = await res.json();

        if (res.ok) {
            if (hasil.kode_pesanan) {
                kodePesananTerakhir = hasil.kode_pesanan;
                var totalTampil = (typeof hasil.total_harga === "number") ? hasil.total_harga : totalHarga;

                var boxKode = document.getElementById("boxKodePesanan");
                var teksKode = document.getElementById("teksKodeBaru");
                if (teksKode) teksKode.textContent = hasil.kode_pesanan;
                if (boxKode) boxKode.style.display = "block";

                tampilkanInstruksiBayar(dataPesanan.pembayaran, hasil.kode_pesanan, totalTampil, dataPesanan);

                var inputKode = document.getElementById("inputKode");
                if (inputKode) {
                    inputKode.value = hasil.kode_pesanan;
                    cekStatusCucian(hasil.kode_pesanan);
                }
            }

            alert(hasil.pesan || "Pesanan berhasil dikirim.");
            event.target.reset();
            isiOtomatisDataUser();
            hitungTotalPesanan();
        } else {
            alert(hasil.pesan || "Gagal menyimpan pesanan.");
        }
    } catch (err) {
        console.error(err);
        alert("Gagal terhubung ke server backend.");
    }
}

async function cekStatusCucian(kodeManual) {
    var inputKode = document.getElementById("inputKode");
    var kartuHasil = document.getElementById("kartuHasilLacak");
    var kode = (
        kodeManual ||
        (inputKode ? inputKode.value : "") ||
        new URLSearchParams(window.location.search).get("kode") ||
        sessionStorage.getItem("wush_kode_lacak") ||
        ""
    ).trim().toUpperCase();

    if (!kode) {
        if (kartuHasil) kartuHasil.style.display = "none";
        alert("Masukkan kode pesanan terlebih dahulu (contoh: LDR-001).");
        return;
    }

    if (inputKode && !inputKode.value) {
        inputKode.value = kode;
    }

    try {
        var res = await fetch("/api/wush/lacak/" + encodeURIComponent(kode));
        var hasil = await res.json();

        if (res.ok && hasil.pesanan) {
            if (kartuHasil) kartuHasil.style.display = "block";

            var p = hasil.pesanan;
            var statusCucian = p.status_cucian || p.status || "Menunggu";
            var berat = p.berat_kg || 1;
            var total = p.total_harga || p.total || 0;
            var statusBayar = p.status_bayar || p.bayar || "Belum bayar";

            document.getElementById("hasilKode").textContent = p.kode_pesanan || kode;
            document.getElementById("hasilRingkasan").textContent =
                (p.nama || p.pelanggan || "-") + " · " +
                (p.layanan || "-") + " · " +
                berat + " kg/pcs · " + formatRupiah(total);

            document.getElementById("hasilBayar").textContent =
                (p.pembayaran || p.metode || "-") + " (" + statusBayar + ")";

            document.getElementById("hasilJemput").textContent = p.tanggal_jemput
                ? String(p.tanggal_jemput).split("T")[0] + " (" + (p.jam_jemput || "-") + ")"
                : (p.pengantaran || "-");

            document.getElementById("hasilAntar").textContent = p.pengantaran || "-";
            document.getElementById("hasilKurir").textContent = p.kurir || "Belum ditugaskan";
            document.getElementById("hasilKondisi").textContent = statusCucian;

            var elTahap = document.getElementById("hasilTahap");
            if (elTahap) {
                elTahap.textContent = "Status cucian: " + statusCucian;
            }

            perbaruiGambarStatusLacak(statusCucian);
        } else {
            if (kartuHasil) kartuHasil.style.display = "none";
            alert(hasil.pesan || "Kode pesanan tidak ditemukan.");
        }
    } catch (err) {
        console.error(err);
        if (kartuHasil) kartuHasil.style.display = "none";
        alert("Gagal mengambil data pelacakan dari server.");
    }
}

function lihatNota() {
    var kode = document.getElementById("hasilKode").textContent;
    var ringkasan = document.getElementById("hasilRingkasan").textContent;
    var bayar = document.getElementById("hasilBayar").textContent;
    var status = document.getElementById("hasilKondisi").textContent;

    if (!ringkasan || ringkasan.trim().indexOf("- · -") === 0) {
        alert("Cek kode pesanan terlebih dahulu sebelum melihat nota.");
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

function isiOtomatisDataUser() {
    var areaAkun = document.getElementById("areaAkunNavbar");
    var dataUser = localStorage.getItem("wush_user");

    if (!dataUser) {
        if (areaAkun) {
            areaAkun.innerHTML =
                '<a href="login.html" class="btn-oren">Login</a>' +
                '<a href="register.html" class="btn-putih">Daftar</a>';
        }
        return;
    }

    try {
        var user = JSON.parse(dataUser);
        var peran = user.peran ? user.peran.toLowerCase() : "";
        var email = user.email ? user.email.toLowerCase() : "";
        var adalahPegawai = (peran === "pegawai" || peran === "admin" || email === "pegawai@gmail.com" || email.indexOf("@pegawai.com") > -1);
        var linkDashboard = adalahPegawai ? "dashboard_pegawai.html" : "dashboard_cus.html";

        if (areaAkun) {
            areaAkun.innerHTML =
                '<a href="' + linkDashboard + '" id="btnProfilNavbar" class="btn-oren">' + (user.username || "Akun") + '</a>' +
                '<button type="button" id="btnLogoutIndex" class="btn btn-outline-danger btn-sm fw-semibold">Logout</button>';

            var btnProfilNavbar = document.getElementById("btnProfilNavbar");
            if (btnProfilNavbar) {
                btnProfilNavbar.addEventListener("click", function (e) {
                    e.preventDefault();
                    window.location.href = linkDashboard;
                });
            }

            var btnLogoutIndex = document.getElementById("btnLogoutIndex");
            if (btnLogoutIndex) {
                btnLogoutIndex.addEventListener("click", function () {
                    localStorage.removeItem("wush_user");
                    sessionStorage.removeItem("wush_sudah_dimuat");
                    window.location.href = "login.html";
                });
            }
        } else {
            var tombolLoginNav = document.querySelector('.navbar a[href="login.html"]');
            if (tombolLoginNav) {
                tombolLoginNav.textContent = user.username || "Akun";
                tombolLoginNav.href = linkDashboard;
            }
        }

        var inputNama = document.getElementById("namaPemesan");
        var inputEmail = document.getElementById("emailPemesan");
        var inputNamaUlasan = document.getElementById("namaUlasan");
        if (inputNama && !inputNama.value && user.username) inputNama.value = user.username;
        if (inputEmail && !inputEmail.value && user.email) inputEmail.value = user.email;
        if (inputNamaUlasan && !inputNamaUlasan.value && user.username) inputNamaUlasan.value = user.username;
    } catch (e) {
        console.error("Gagal membaca sesi user:", e);
        localStorage.removeItem("wush_user");
        if (areaAkun) {
            areaAkun.innerHTML =
                '<a href="login.html" class="btn-oren">Login</a>' +
                '<a href="register.html" class="btn-putih">Daftar</a>';
        }
    }
}

//rating dan ulasan
let ratingTerpilih = 0;

const tombolBintang = document.querySelectorAll("#pilihBintang button");
const teksRating = document.getElementById("teksRating");

const keteranganRating = {
    1: "Kurang baik",
    2: "Cukup",
    3: "Baik",
    4: "Sangat baik",
    5: "Sangat memuaskan"
};

function ambilUserLogin() {
    try {
        const raw = localStorage.getItem("wush_user");
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function adalahCustomerLogin() {
    const user = ambilUserLogin();
    if (!user) return false;
    const peran = user.peran ? user.peran.toLowerCase() : "customer";
    const email = user.email ? user.email.toLowerCase() : "";
    const bukanPegawai = peran !== "pegawai" && peran !== "admin" && email !== "pegawai@gmail.com" && email.indexOf("@pegawai.com") === -1;
    return bukanPegawai;
}

function aturAksesFormUlasan() {
    const user = ambilUserLogin();
    const bolehUlas = adalahCustomerLogin();
    const kolomForm = document.getElementById("kolomFormUlasan");
    const kolomDaftar = document.getElementById("kolomDaftarUlasan");
    const namaInput = document.getElementById("namaUlasan");

    if (!bolehUlas) {
        if (kolomForm) kolomForm.style.display = "none";
        if (kolomDaftar) kolomDaftar.className = "col-lg-12";
    } else {
        if (kolomForm) kolomForm.style.display = "block";
        if (kolomDaftar) kolomDaftar.className = "col-lg-7";
        if (namaInput && user) {
            namaInput.value = user.username || "";
            namaInput.readOnly = true;
        }
    }
}

tombolBintang.forEach((tombol) => {
    tombol.addEventListener("click", function () {
        if (!adalahCustomerLogin()) {
            alert("Hanya pelanggan (customer) yang login yang dapat memberikan rating!");
            return;
        }

        ratingTerpilih = Number(this.dataset.rating);

        tombolBintang.forEach((bintang) => {
            const nilai = Number(bintang.dataset.rating);
            bintang.classList.toggle("aktif", nilai <= ratingTerpilih);
        });

        if (teksRating) {
            teksRating.textContent = keteranganRating[ratingTerpilih];
        }
    });
});

async function ambilUlasan() {
    try {
        const res = await fetch("/api/wush/ulasan");
        const hasil = await res.json();
        if (res.ok && Array.isArray(hasil.ulasan)) {
            return hasil.ulasan;
        }
        return [];
    } catch (error) {
        console.error("Gagal mengambil ulasan dari server:", error);
        return [];
    }
}

function tampilkanRataRating(data) {
    const rataRating = document.getElementById("rataRating");
    const bintangRata = document.getElementById("bintangRata");
    const jumlahRating = document.getElementById("jumlahRating");

    if (!rataRating || !bintangRata || !jumlahRating) return;

    if (data.length === 0) {
        rataRating.textContent = "0.0";
        bintangRata.textContent = "☆☆☆☆☆";
        jumlahRating.textContent = "0 ulasan pelanggan";
        return;
    }

    const total = data.reduce((jumlah, item) => jumlah + Number(item.rating || 0), 0);
    const rata = total / data.length;

    rataRating.textContent = rata.toFixed(1);

    const bintangPenuh = Math.round(rata);
    bintangRata.textContent =
        "★".repeat(bintangPenuh) + "☆".repeat(5 - bintangPenuh);

    jumlahRating.textContent = data.length + " ulasan pelanggan";
}

async function tampilkanUlasan() {
    const daftar = document.getElementById("listUlasan");
    if (!daftar) return;

    const data = await ambilUlasan();
    daftar.replaceChildren();
    tampilkanRataRating(data);

    if (data.length === 0) {
        const pesan = document.createElement("p");
        pesan.className = "ulasan-kosong";
        pesan.textContent = "Belum ada ulasan. Jadilah pelanggan pertama yang memberikan ulasan!";
        daftar.appendChild(pesan);
        return;
    }

    [...data].reverse().forEach((item) => {
        const kartu = document.createElement("article");
        kartu.className = "kartu-ulasan";

        const kepala = document.createElement("div");
        kepala.className = "kepala-ulasan";

        const nama = document.createElement("h4");
        nama.className = "nama-ulasan";
        nama.textContent = item.nama;

        const bintang = document.createElement("div");
        bintang.className = "bintang-ulasan";
        bintang.textContent = "★".repeat(item.rating) + "☆".repeat(5 - item.rating);

        const isi = document.createElement("p");
        isi.className = "isi-ulasan";
        isi.textContent = item.ulasan;

        const tanggal = document.createElement("p");
        tanggal.className = "tanggal-ulasan";
        tanggal.textContent = item.tanggal;

        kepala.append(nama, bintang);
        kartu.append(kepala, isi, tanggal);
        daftar.appendChild(kartu);
    });
}

const formUlasanEl = document.getElementById("formUlasan");
if (formUlasanEl) {
    formUlasanEl.addEventListener("submit", async function (event) {
        event.preventDefault();

        const user = ambilUserLogin();
        if (!adalahCustomerLogin()) {
            alert("Hanya pelanggan (customer) yang login yang dapat memberikan ulasan!");
            return;
        }

        const nama = user.username || document.getElementById("namaUlasan").value.trim();
        const ulasan = document.getElementById("isiUlasan").value.trim();

        if (!nama || !ulasan) {
            alert("Ulasan wajib diisi!");
            return;
        }

        if (ratingTerpilih === 0) {
            alert("Silakan pilih rating terlebih dahulu!");
            return;
        }

        const ulasanBaru = {
            nama: nama,
            rating: ratingTerpilih,
            ulasan: ulasan,
            tanggal: new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric"
            })
        };

        try {
            const res = await fetch("/api/wush/ulasan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(ulasanBaru)
            });
            const hasil = await res.json();

            if (!res.ok) {
                alert(hasil.pesan || "Gagal menyimpan ulasan ke database.");
                return;
            }

            document.getElementById("isiUlasan").value = "";
            ratingTerpilih = 0;

            tombolBintang.forEach((bintang) => {
                bintang.classList.remove("aktif");
            });

            if (teksRating) {
                teksRating.textContent = "Pilih rating 1–5 bintang";
            }

            await tampilkanUlasan();
            alert(hasil.pesan || "Terima kasih! Ulasan berhasil ditambahkan.");
        } catch (err) {
            console.error(err);
            alert("Gagal terhubung ke server backend.");
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    var halamanSaatIni = window.location.pathname.toLowerCase();
    var sedangDiHalamanAuth =
        halamanSaatIni.indexOf("login.html") > -1 ||
        halamanSaatIni.indexOf("register.html") > -1;

    var navEntries = performance.getEntriesByType ? performance.getEntriesByType("navigation") : [];
    var adalahRefresh = navEntries.length > 0 && navEntries[0].type === "reload";

    if (adalahRefresh && !sedangDiHalamanAuth) {
        localStorage.removeItem("wush_user");
        sessionStorage.removeItem("wush_sudah_dimuat");
        window.location.href = "login.html";
        return;
    }

    isiOtomatisDataUser();
    aturAksesFormUlasan();
    tampilkanUlasan();

    var menuDihapus = document.querySelectorAll(
        '.navbar .navbar-nav a[href*="katalog.html"], ' +
        '.navbar .navbar-nav a[href*="katalog-harga"], ' +
        '.navbar .navbar-nav a[href="pemesanan.html"]'
    );
    menuDihapus.forEach(function (el) {
        if (el.parentElement) el.parentElement.remove();
    });

    var layananTersimpan = sessionStorage.getItem("wush_layanan_terpilih");
    var elLayanan = document.getElementById("pilihLayanan");
    if (elLayanan && layananTersimpan) {
        elLayanan.value = layananTersimpan;
        sessionStorage.removeItem("wush_layanan_terpilih");
    }

    var params = new URLSearchParams(window.location.search);

    if (params.get("pickup") === "1") {
        var elAntar = document.getElementById("pilihAntar");
        if (elAntar) {
            for (var i = 0; i < elAntar.options.length; i++) {
                var teksOpsi = elAntar.options[i].text.toLowerCase();
                if (teksOpsi.indexOf("antar") > -1 || teksOpsi.indexOf("jemput") > -1 || teksOpsi.indexOf("5.000") > -1) {
                    elAntar.selectedIndex = i;
                    break;
                }
            }
        }
    }

    var kodeDariUrl = (params.get("kode") || "").trim().toUpperCase();
    var kodeLacakTersimpan = (sessionStorage.getItem("wush_kode_lacak") || "").trim().toUpperCase();
    var kodeAwalLacak = kodeDariUrl || kodeLacakTersimpan;
    var inputKode = document.getElementById("inputKode");
    if (kodeAwalLacak) {
        if (inputKode) inputKode.value = kodeAwalLacak;
        sessionStorage.removeItem("wush_kode_lacak");
        if (document.getElementById("kartuHasilLacak")) {
            cekStatusCucian(kodeAwalLacak);
        }
    }

    hitungTotalPesanan();

    var kategoriParam = params.get("kategori");
    if (kategoriParam === "kiloan" || kategoriParam === "satuan") {
        var tabDipilih = document.querySelector('.tab-kategori[onclick*="' + kategoriParam + '"]');
        pilihKategori(kategoriParam, tabDipilih || null);
    } else {
        var tabPertama = document.querySelector(".tab-kategori.aktif");
        if (tabPertama) {
            pilihKategori("kiloan", tabPertama);
        }
    }
});
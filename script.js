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

function pesanItem(namaLayanan) {
    var inputLayanan = document.getElementById("pilihLayanan");
    if (inputLayanan) {
        inputLayanan.value = namaLayanan;
    }
}

async function kirimPesanan(event) {
    event.preventDefault();

    var dataPesanan = {
        nama: document.getElementById("namaPemesan").value.trim(),
        email: document.getElementById("emailPemesan").value.trim(),
        wa: document.getElementById("waPemesan").value.trim(),
        alamat: document.getElementById("alamatPemesan").value.trim(),
        layanan: document.getElementById("pilihLayanan").value,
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
            alert(hasil.pesan);
            var inputKode = document.getElementById("inputKode");
            if (inputKode && hasil.kode_pesanan) {
                inputKode.value = hasil.kode_pesanan;
                cekStatusCucian();
            }
            event.target.reset();
            isiOtomatisDataUser();
        } else {
            alert(hasil.pesan || "Gagal menyimpan pesanan.");
        }
    } catch (err) {
        console.error(err);
        alert("Gagal terhubung ke server backend.");
    }
}

async function cekStatusCucian() {
    var inputKode = document.getElementById("inputKode");
    var kode = inputKode ? inputKode.value.trim().toUpperCase() : "";
    if (!kode) {
        alert("Masukkan kode pesanan terlebih dahulu (contoh: LDR-1234).");
        return;
    }

    try {
        var res = await fetch("/api/wush/lacak/" + encodeURIComponent(kode));
        var hasil = await res.json();

        if (res.ok && hasil.pesanan) {
            var p = hasil.pesanan;
            var statusCucian = p.status_cucian || "Menunggu";

            document.getElementById("hasilKode").textContent = p.kode_pesanan;
            document.getElementById("hasilRingkasan").textContent = p.nama + " · " + p.layanan;
            document.getElementById("hasilBayar").textContent = p.pembayaran || "-";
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
        } else {
            alert(hasil.pesan || "Kode pesanan tidak ditemukan.");
        }
    } catch (err) {
        console.error(err);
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
    var dataUser = localStorage.getItem("wush_user");
    if (!dataUser) return;

    try {
        var user = JSON.parse(dataUser);
        var peran = user.peran ? user.peran.toLowerCase() : "";
        var email = user.email ? user.email.toLowerCase() : "";
        var adalahPegawai = (peran === "pegawai" || peran === "admin" || email.indexOf("@pegawai.com") > -1);
        var linkDashboard = adalahPegawai ? "dashboard_pegawai.html" : "dashboard_cus.html";

        var areaAkun = document.getElementById("areaAkunNavbar");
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
    }
}

/* ============================= */
/* FITUR RATING DAN ULASAN       */
/* ============================= */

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
    const bukanPegawai = peran !== "pegawai" && peran !== "admin" && email.indexOf("@pegawai.com") === -1;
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
    isiOtomatisDataUser();
    aturAksesFormUlasan();
    tampilkanUlasan();

    var tabPertama = document.querySelector(".tab-kategori.aktif");
    if (tabPertama) {
        pilihKategori("kiloan", tabPertama);
    }
});

aturAksesFormUlasan();
tampilkanUlasan();
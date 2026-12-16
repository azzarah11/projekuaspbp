var KUNCI_DATA = "wush_data_pesanan_pegawai";
var DAFTAR_LAYANAN = ["Cuci Kering", "Cuci Setrika", "Setrika Saja", "Express 6 Jam"];
var DAFTAR_KURIR = ["Andi", "Rudi", "Dewi"];
var DAFTAR_JADWAL = ["08.00-10.00", "13.00-15.00", "15.00-17.00", "Atur jam antar"];
var DAFTAR_STATUS = ["Menunggu", "Dicuci", "Siap", "Selesai"];

var DATA_DEFAULT = [
    {
        kode: "LDR-001",
        pelanggan: "Siti Aisyah",
        detail: "Cuci Setrika, 4 kg",
        layanan: "Cuci Setrika",
        total: 37000,
        metode: "QRIS",
        bayar: "Lunas",
        pengantaran: "Antar-jemput",
        kurir: "Andi",
        jadwalLabel: "Jemput: 27 Nov, 08.00-10.00",
        jadwalJam: "13.00-15.00",
        status: "Dicuci"
    },
    {
        kode: "LDR-002",
        pelanggan: "Siti Aisyah",
        detail: "Express 6 Jam, 2 kg",
        layanan: "Express 6 Jam",
        total: 29000,
        metode: "Transfer Bank",
        bayar: "Belum bayar",
        pengantaran: "Antar-jemput",
        kurir: "Rudi",
        jadwalLabel: "Jemput: 28 Nov, 10.00-12.00",
        jadwalJam: "15.00-17.00",
        status: "Siap"
    },
    {
        kode: "LDR-003",
        pelanggan: "Budi Santoso",
        detail: "Cuci Kering, 6 kg",
        layanan: "Cuci Kering",
        total: 56000,
        metode: "Tunai",
        bayar: "Belum bayar",
        pengantaran: "Datang sendiri",
        kurir: "",
        jadwalLabel: "Antar: 28 Nov, 13.00-15.00",
        jadwalJam: "Atur jam antar",
        status: "Menunggu"
    }
];

function rupiah(angka) {
    return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function tampilToast(teks) {
    var el = document.getElementById("toastPesan");
    if (!el) return;
    el.textContent = teks;
    el.classList.add("tampil");
    clearTimeout(window._timerToast);
    window._timerToast = setTimeout(function () {
        el.classList.remove("tampil");
    }, 2000);
}

function ambilData() {
    var raw = localStorage.getItem(KUNCI_DATA);
    if (!raw) {
        localStorage.setItem(KUNCI_DATA, JSON.stringify(DATA_DEFAULT));
        return JSON.parse(JSON.stringify(DATA_DEFAULT));
    }
    try {
        return JSON.parse(raw);
    } catch (e) {
        return JSON.parse(JSON.stringify(DATA_DEFAULT));
    }
}

function simpanData(data) {
    localStorage.setItem(KUNCI_DATA, JSON.stringify(data));
}

function updateRingkasanDanGrafik(data) {
    var totalPesanan = data.length;
    var sedangDiproses = 0;
    var siapDiambil = 0;
    var pendapatanLunas = 0;

    var perLayanan = {
        "Cuci Kering": 0,
        "Cuci Setrika": 0,
        "Setrika Saja": 0,
        "Express 6 Jam": 0
    };

    for (var i = 0; i < data.length; i++) {
        var item = data[i];

        if (item.status === "Menunggu" || item.status === "Dicuci") {
            sedangDiproses++;
        }
        if (item.status === "Siap") {
            siapDiambil++;
        }
        if (item.bayar === "Lunas") {
            var nilai = Number(item.total) || 0;
            pendapatanLunas += nilai;
            if (perLayanan[item.layanan] !== undefined) {
                perLayanan[item.layanan] += nilai;
            }
        }
    }

    document.getElementById("statTotalPesanan").textContent = totalPesanan;
    document.getElementById("statDiproses").textContent = sedangDiproses;
    document.getElementById("statSiap").textContent = siapDiambil;
    document.getElementById("statPendapatan").textContent = rupiah(pendapatanLunas);

    var maxNilai = 1;
    for (var j = 0; j < DAFTAR_LAYANAN.length; j++) {
        var n = perLayanan[DAFTAR_LAYANAN[j]];
        if (n > maxNilai) maxNilai = n;
    }

    for (var k = 0; k < DAFTAR_LAYANAN.length; k++) {
        var namaLay = DAFTAR_LAYANAN[k];
        var nominal = perLayanan[namaLay];
        var elUang = document.getElementById("uang-" + namaLay);
        var elBar = document.getElementById("bar-" + namaLay);

        if (elUang) elUang.textContent = rupiah(nominal);
        if (elBar) {
            var lebar = nominal > 0 ? Math.max(8, Math.round((nominal / maxNilai) * 100)) : 0;
            elBar.style.width = lebar + "%";
        }
    }
}

function buatOpsi(daftar, nilaiTerpilih, labelKosong) {
    var html = "";
    if (labelKosong) {
        html += '<option value=""' + (!nilaiTerpilih ? " selected" : "") + '>' + labelKosong + "</option>";
    }
    for (var i = 0; i < daftar.length; i++) {
        var opt = daftar[i];
        var sel = opt === nilaiTerpilih ? " selected" : "";
        html += '<option value="' + opt + '"' + sel + ">" + opt + "</option>";
    }
    return html;
}

function renderTabel(data) {
    var tbody = document.getElementById("isiTabelPesanan");
    tbody.innerHTML = "";

    for (var i = 0; i < data.length; i++) {
        var item = data[i];
        var tr = document.createElement("tr");

        tr.innerHTML =
            "<td>" +
                "<strong>" + item.kode + "</strong><br>" +
                '<button type="button" class="btn-nota" onclick="lihatNota(' + i + ')">Nota</button>' +
            "</td>" +
            "<td>" +
                "<strong>" + item.pelanggan + "</strong>" +
                '<div class="sub-teks">' + item.detail + "</div>" +
            "</td>" +
            "<td><strong>" + rupiah(item.total) + "</strong></td>" +
            "<td>" + item.metode + "</td>" +
            "<td>" +
                '<select onchange="gantiBayar(' + i + ', this.value)">' +
                    '<option value="Lunas"' + (item.bayar === "Lunas" ? " selected" : "") + ">Lunas</option>" +
                    '<option value="Belum bayar"' + (item.bayar === "Belum bayar" ? " selected" : "") + ">Belum bayar</option>" +
                "</select>" +
            "</td>" +
            "<td>" +
                '<div class="sub-teks">' + item.pengantaran + "</div>" +
                '<select onchange="gantiKurir(' + i + ', this.value)">' +
                    buatOpsi(DAFTAR_KURIR, item.kurir, "Pilih kurir") +
                "</select>" +
            "</td>" +
            "<td>" +
                '<div class="sub-teks">' + item.jadwalLabel + "</div>" +
                '<select onchange="gantiJadwal(' + i + ', this.value)">' +
                    buatOpsi(DAFTAR_JADWAL, item.jadwalJam, "") +
                "</select>" +
            "</td>" +
            "<td>" +
                '<select onchange="gantiStatus(' + i + ', this.value)">' +
                    buatOpsi(DAFTAR_STATUS, item.status, "") +
                "</select>" +
            "</td>";

        tbody.appendChild(tr);
    }

    updateRingkasanDanGrafik(data);
}

function lihatNota(idx) {
    var data = ambilData();
    var item = data[idx];
    if (!item) return;
    alert(
        "NOTA WUSH LAUNDRY\n" +
        "Kode: " + item.kode + "\n" +
        "Pelanggan: " + item.pelanggan + "\n" +
        "Layanan: " + item.detail + "\n" +
        "Total: " + rupiah(item.total) + " (" + item.bayar + ")\n" +
        "Status: " + item.status
    );
}

function gantiBayar(idx, nilai) {
    var data = ambilData();
    if (!data[idx]) return;
    data[idx].bayar = nilai;
    simpanData(data);
    updateRingkasanDanGrafik(data);
    tampilToast(data[idx].kode + " ditandai " + nilai.toLowerCase());
}

function gantiKurir(idx, nilai) {
    var data = ambilData();
    if (!data[idx]) return;
    data[idx].kurir = nilai;
    simpanData(data);
    if (nilai) {
        tampilToast("Kurir " + nilai + " ditugaskan ke " + data[idx].kode);
    }
}

function gantiJadwal(idx, nilai) {
    var data = ambilData();
    if (!data[idx]) return;
    data[idx].jadwalJam = nilai;
    simpanData(data);
    tampilToast("Jadwal " + data[idx].kode + " diubah ke " + nilai);
}

function gantiStatus(idx, nilai) {
    var data = ambilData();
    if (!data[idx]) return;
    data[idx].status = nilai;
    simpanData(data);
    updateRingkasanDanGrafik(data);
    tampilToast("Status " + data[idx].kode + " menjadi " + nilai);
}

async function renderUlasanPegawai() {
    var wadah = document.getElementById("daftarUlasanPegawai");
    var ringkasan = document.getElementById("ringkasanRatingPegawai");
    if (!wadah) return;

    var daftar = [];
    try {
        var res = await fetch("/api/wush/ulasan");
        var hasil = await res.json();
        if (res.ok && Array.isArray(hasil.ulasan)) {
            daftar = hasil.ulasan;
        }
    } catch (e) {
        console.error("Gagal mengambil ulasan dari server:", e);
    }

    if (daftar.length === 0) {
        if (ringkasan) {
            ringkasan.innerHTML = '<span class="bintang-ringkasan-pegawai">☆☆☆☆☆</span> 0.0 (0 ulasan)';
        }
        wadah.innerHTML = '<p class="sub-teks">Belum ada ulasan dari pelanggan.</p>';
        return;
    }

    var totalSkor = 0;
    for (var i = 0; i < daftar.length; i++) {
        totalSkor += Number(daftar[i].rating || 0);
    }
    var rata = totalSkor / daftar.length;
    var bintangBulat = Math.round(rata);

    if (ringkasan) {
        ringkasan.innerHTML =
            '<span class="bintang-ringkasan-pegawai">' +
            "★".repeat(bintangBulat) + "☆".repeat(5 - bintangBulat) +
            "</span> " + rata.toFixed(1) + " (" + daftar.length + " ulasan)";
    }

    wadah.replaceChildren();
    var urutTerbaru = daftar.slice().reverse();

    for (var j = 0; j < urutTerbaru.length; j++) {
        var u = urutTerbaru[j];

        var kartu = document.createElement("div");
        kartu.className = "kartu-ulasan-pegawai";

        var barisAtas = document.createElement("div");
        barisAtas.className = "kepala-ulasan-pegawai";

        var namaEl = document.createElement("span");
        namaEl.className = "nama-ulasan-pegawai";
        namaEl.textContent = u.nama || "Pelanggan";

        var bintangEl = document.createElement("span");
        bintangEl.className = "bintang-ulasan-pegawai";
        bintangEl.textContent = "★".repeat(u.rating) + "☆".repeat(5 - u.rating);

        barisAtas.append(namaEl, bintangEl);

        var isiEl = document.createElement("p");
        isiEl.className = "isi-ulasan-pegawai";
        isiEl.textContent = u.ulasan;

        var tglEl = document.createElement("div");
        tglEl.className = "tanggal-ulasan-pegawai";
        tglEl.textContent = u.tanggal || "";

        kartu.append(barisAtas, isiEl, tglEl);
        wadah.appendChild(kartu);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    try {
        var user = JSON.parse(localStorage.getItem("wush_user") || "{}");
        var label = document.getElementById("labelPegawai");
        if (label && user.email) {
            label.textContent = user.email;
        }
    } catch (e) {}

    renderTabel(ambilData());
    renderUlasanPegawai();

    var btnReset = document.getElementById("btnReset");
    if (btnReset) {
        btnReset.addEventListener("click", function () {
            var salinan = JSON.parse(JSON.stringify(DATA_DEFAULT));
            simpanData(salinan);
            renderTabel(salinan);
            tampilToast("Data contoh direset");
        });
    }
});
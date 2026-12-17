var DAFTAR_LAYANAN = ["Cuci Kering", "Cuci Setrika", "Setrika Saja", "Express 6 Jam"];
var DAFTAR_KURIR = ["Andi", "Rudi", "Dewi"];
var DAFTAR_JADWAL = ["08.00-10.00", "10.00-12.00", "13.00-15.00", "15.00-17.00", "Atur jam antar"];
var DAFTAR_STATUS = ["Menunggu", "Dicuci", "Siap", "Selesai"];

var DATA_PESANAN = [];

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

// Menyamakan nama kolom dari database MySQL agar rapi di tabel
function normalisasiPesanan(row) {
    var tgl = row.tanggal_jemput ? String(row.tanggal_jemput).split("T")[0] : "-";
    return {
        kode: row.kode_pesanan || row.kode || "-",
        pelanggan: row.nama || row.pelanggan || "-",
        detail: row.layanan || row.detail || "-",
        layanan: (row.layanan || "").split(" (")[0].replace("+", "").replace(/\s+/g, " ").trim(),
        total: Number(row.total_harga || row.total || 0),
        metode: row.pembayaran || row.metode || "Tunai",
        bayar: row.status_bayar || row.bayar || "Belum bayar",
        pengantaran: row.pengantaran || "Datang sendiri",
        kurir: row.kurir || "",
        jadwalLabel: tgl + ", " + (row.jam_jemput || "-"),
        jadwalJam: row.jam_jemput || "Atur jam antar",
        status: row.status_cucian || row.status || "Menunggu"
    };
}

async function ambilData() {
    try {
        var res = await fetch("/api/wush/pesanan");
        var hasil = await res.json();
        if (res.ok && Array.isArray(hasil.pesanan)) {
            DATA_PESANAN = hasil.pesanan.map(normalisasiPesanan);
            return DATA_PESANAN;
        }
        return [];
    } catch (e) {
        console.error("Gagal mengambil pesanan dari database:", e);
        tampilToast("Gagal memuat pesanan dari server");
        return [];
    }
}

async function simpanPerubahan(kode, payload, pesanSukses) {
    try {
        var res = await fetch("/api/wush/pesanan/" + encodeURIComponent(kode), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            tampilToast("Gagal menyimpan perubahan");
            return false;
        }
        tampilToast(pesanSukses);
        return true;
    } catch (e) {
        console.error(e);
        tampilToast("Gagal terhubung ke server");
        return false;
    }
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

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#64748b;padding:24px;">Belum ada pesanan di database.</td></tr>';
        updateRingkasanDanGrafik(data);
        return;
    }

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
    var item = DATA_PESANAN[idx];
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

async function gantiBayar(idx, nilai) {
    var item = DATA_PESANAN[idx];
    if (!item) return;
    item.bayar = nilai;
    updateRingkasanDanGrafik(DATA_PESANAN);
    await simpanPerubahan(item.kode, { bayar: nilai }, item.kode + " ditandai " + nilai.toLowerCase());
}

async function gantiKurir(idx, nilai) {
    var item = DATA_PESANAN[idx];
    if (!item) return;
    item.kurir = nilai;
    await simpanPerubahan(item.kode, { kurir: nilai }, "Kurir " + (nilai || "-") + " ditugaskan ke " + item.kode);
}

async function gantiJadwal(idx, nilai) {
    var item = DATA_PESANAN[idx];
    if (!item) return;
    item.jadwalJam = nilai;
    await simpanPerubahan(item.kode, { jam_jemput: nilai }, "Jadwal " + item.kode + " diubah ke " + nilai);
}

async function gantiStatus(idx, nilai) {
    var item = DATA_PESANAN[idx];
    if (!item) return;
    item.status = nilai;
    updateRingkasanDanGrafik(DATA_PESANAN);
    await simpanPerubahan(item.kode, { status_cucian: nilai }, "Status " + item.kode + " menjadi " + nilai);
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

document.addEventListener("DOMContentLoaded", async function () {
    try {
        var user = JSON.parse(localStorage.getItem("wush_user") || "{}");
        var label = document.getElementById("labelPegawai");
        if (label && user.email) {
            label.textContent = user.email;
        }
    } catch (e) {}

    var dataAwal = await ambilData();
    renderTabel(dataAwal);
    renderUlasanPegawai();

    var btnReset = document.getElementById("btnReset");
    if (btnReset) {
        btnReset.textContent = "Muat Ulang Data";
        btnReset.addEventListener("click", async function () {
            var dataBaru = await ambilData();
            renderTabel(dataBaru);
            tampilToast("Data diperbarui dari database");
        });
    }
});
const STORAGE_KEY = "wush_pegawai_pesanan";
const LAYANAN_LIST = ["Cuci Kering", "Cuci Setrika", "Setrika Saja", "Express 6 Jam"];
const KURIR_LIST = ["Andi", "Bima", "Citra"];
const STATUS_LIST = ["Menunggu", "Dijemput", "Dicuci", "Selesai"];

const DATA_AWAL = [
    {
        kode: "LDR-001",
        pelanggan: "Siti Aisyah",
        detailLayanan: "Cuci Setrika, 4 kg",
        kategoriLayanan: "Cuci Setrika",
        total: 37000,
        metode: "QRIS",
        bayar: "Lunas",
        pengantaran: "Antar-jemput",
        kurir: "Andi",
        jadwal: "Jemput: 27 Nov, 08.00-10.00",
        subJadwal: "13.00-15.00",
        status: "Dicuci"
    },
    {
        kode: "LDR-002",
        pelanggan: "Budi Santoso",
        detailLayanan: "Cuci Kering, 3 kg",
        kategoriLayanan: "Cuci Kering",
        total: 18000,
        metode: "Tunai",
        bayar: "Belum Lunas",
        pengantaran: "Datang sendiri",
        kurir: "Bima",
        jadwal: "Jemput: 28 Nov, 10.00-12.00",
        subJadwal: "15.00-17.00",
        status: "Menunggu"
    }
];

function formatRupiah(angka) {
    return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function ambilPesanan() {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA_AWAL));
        return [...DATA_AWAL];
    }
    try {
        const parsed = JSON.parse(tersimpan);
        return Array.isArray(parsed) ? parsed : [...DATA_AWAL];
    } catch (e) {
        return [...DATA_AWAL];
    }
}

function simpanPesanan(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function normalisasiLayanan(teks) {
    const lower = String(teks || "").toLowerCase();
    if (lower.includes("express")) return "Express 6 Jam";
    if (lower.includes("setrika saja")) return "Setrika Saja";
    if (lower.includes("cuci setrika") || lower.includes("cuci + setrika")) return "Cuci Setrika";
    if (lower.includes("cuci kering")) return "Cuci Kering";
    return "Cuci Setrika";
}

function hitungPendapatan(data) {
    const rekap = {
        "Cuci Kering": 0,
        "Cuci Setrika": 0,
        "Setrika Saja": 0,
        "Express 6 Jam": 0
    };

    let totalSemua = 0;

    data.forEach((item) => {
        if (item.bayar === "Lunas") {
            const kategori = normalisasiLayanan(item.kategoriLayanan || item.detailLayanan);
            const nilai = Number(item.total) || 0;
            rekap[kategori] = (rekap[kategori] || 0) + nilai;
            totalSemua += nilai;
        }
    });

    const nilaiTertinggi = Math.max(...Object.values(rekap), 1);

    LAYANAN_LIST.forEach((namaLayanan) => {
        const nominal = rekap[namaLayanan] || 0;
        const elNominal = document.getElementById("nominal-" + namaLayanan);
        const elBar = document.getElementById("bar-" + namaLayanan);

        if (elNominal) {
            elNominal.textContent = formatRupiah(nominal);
        }
        if (elBar) {
            const persen = nominal > 0 ? Math.max(8, Math.round((nominal / nilaiTertinggi) * 100)) : 0;
            elBar.style.width = persen + "%";
        }
    });

    const elTotal = document.getElementById("totalPendapatanLunas");
    if (elTotal) {
        elTotal.textContent = formatRupiah(totalSemua);
    }
}

function renderTabel(data) {
    const tbody = document.getElementById("tbodyPesananPegawai");
    if (!tbody) return;

    tbody.innerHTML = "";

    data.forEach((item, index) => {
        const tr = document.createElement("tr");

        const opsiKurir = KURIR_LIST.map(
            (k) => `<option value="${k}" ${item.kurir === k ? "selected" : ""}>${k}</option>`
        ).join("");

        const opsiStatus = STATUS_LIST.map(
            (s) => `<option value="${s}" ${item.status === s ? "selected" : ""}>${s}</option>`
        ).join("");

        tr.innerHTML = `
            <td>
                <div class="fw-bold">${item.kode}</div>
                <button type="button" class="btn-nota-kecil mt-1" onclick="alert('Nota ${item.kode} - ${item.pelanggan} (${formatRupiah(item.total)})')">Nota</button>
            </td>
            <td>
                <div class="fw-bold">${item.pelanggan}</div>
                <div class="small text-muted">${item.detailLayanan}</div>
            </td>
            <td class="fw-bold">${formatRupiah(item.total)}</td>
            <td>${item.metode}</td>
            <td>
                <select class="form-select form-select-sm" style="width: 120px;" onchange="ubahBayar(${index}, this.value)">
                    <option value="Lunas" ${item.bayar === "Lunas" ? "selected" : ""}>Lunas</option>
                    <option value="Belum Lunas" ${item.bayar === "Belum Lunas" ? "selected" : ""}>Belum Lunas</option>
                </select>
            </td>
            <td>
                <div class="small text-muted mb-1">${item.pengantaran}</div>
                <select class="form-select form-select-sm" style="width: 110px;" onchange="ubahKurir(${index}, this.value)">
                    ${opsiKurir}
                </select>
            </td>
            <td>
                <div class="small text-muted mb-1">${item.jadwal}</div>
                <input type="text" class="form-control form-control-sm" style="width: 130px;" value="${item.subJadwal || ""}" onchange="ubahSubJadwal(${index}, this.value)">
            </td>
            <td>
                <select class="form-select form-select-sm" style="width: 115px;" onchange="ubahStatus(${index}, this.value)">
                    ${opsiStatus}
                </select>
            </td>
        `;

        tbody.appendChild(tr);
    });

    hitungPendapatan(data);
}

function ubahBayar(index, nilaiBaru) {
    const data = ambilPesanan();
    if (!data[index]) return;
    data[index].bayar = nilaiBaru;
    simpanPesanan(data);
    hitungPendapatan(data);
}

function ubahKurir(index, nilaiBaru) {
    const data = ambilPesanan();
    if (!data[index]) return;
    data[index].kurir = nilaiBaru;
    simpanPesanan(data);
}

function ubahSubJadwal(index, nilaiBaru) {
    const data = ambilPesanan();
    if (!data[index]) return;
    data[index].subJadwal = nilaiBaru;
    simpanPesanan(data);
}

function ubahStatus(index, nilaiBaru) {
    const data = ambilPesanan();
    if (!data[index]) return;
    data[index].status = nilaiBaru;
    simpanPesanan(data);
}

document.addEventListener("DOMContentLoaded", function () {
    const infoPegawai = document.getElementById("infoPegawai");
    try {
        const user = JSON.parse(localStorage.getItem("wush_user") || "{}");
        if (infoPegawai && (user.username || user.email)) {
            infoPegawai.textContent = "Pegawai: " + (user.username || user.email);
        }
    } catch (e) {}

    renderTabel(ambilPesanan());

    document.getElementById("btnResetData").addEventListener("click", function () {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA_AWAL));
        renderTabel([...DATA_AWAL]);
    });

    document.getElementById("btnLogoutPegawai").addEventListener("click", function () {
        localStorage.removeItem("wush_user");
        window.location.href = "login.html";
    });
});
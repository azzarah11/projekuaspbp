function tahanLink(event) {
    event.preventDefault();
}

function cekPriceList() {
    alert("Ini masih tampilan frontend Wush Laundry.");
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
    alert("Layanan dipilih: " + namaLayanan);
}

function kirimPesanan(event) {
    event.preventDefault();
    var nama = document.getElementById("namaPemesan").value;
    var layanan = document.getElementById("pilihLayanan").value;
    var bayar = document.getElementById("metodeBayar").value;
    alert("Pesanan atas nama " + nama + "\nLayanan: " + layanan + "\nPembayaran: " + bayar);
}
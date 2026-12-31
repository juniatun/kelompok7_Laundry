// Form pemesanan dari halaman website pelanggan.
// Data layanan dan pesanan disimpan di LocalStorage browser.

const KEY_PESANAN = "dataPesanan";
const KEY_PELANGGAN = "dataPelanggan";
const KEY_LAYANAN = "dataLayanan";

const ambilElemen = (id) => document.getElementById(id);

function bacaData(kunci) {
  try {
    const data = JSON.parse(localStorage.getItem(kunci));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function simpanData(kunci, data) {
  localStorage.setItem(kunci, JSON.stringify(data));
}

function formatRupiah(angka) {
  return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");
  return tahun + "-" + bulan + "-" + hari;
}

function buatKode(prefix, daftarData) {
  const nomorTerbesar = daftarData.reduce((terbesar, data) => {
    const nomor = Number(String(data.kode).split("-")[1]) || 0;
    return Math.max(terbesar, nomor);
  }, 0);

  return prefix + "-" + String(nomorTerbesar + 1).padStart(3, "0");
}

function isiDaftarLayanan() {
  const pilihanLayanan = ambilElemen("jenis");
  const daftarLayanan = bacaData(KEY_LAYANAN);

  pilihanLayanan.innerHTML = '<option value="">Pilih jenis layanan</option>';

  daftarLayanan.forEach((layanan) => {
    const pilihan = document.createElement("option");
    pilihan.value = layanan.kode;
    pilihan.textContent = layanan.nama + " — " + formatRupiah(layanan.harga) + "/" + layanan.satuan;
    pilihanLayanan.appendChild(pilihan);
  });

  if (daftarLayanan.length === 0) {
    pilihanLayanan.title = "Admin perlu menambahkan layanan terlebih dahulu.";
  }
}

function tampilkanPesananSaya() {
  const tabel = ambilElemen("pesananSaya");
  const daftarPesanan = bacaData(KEY_PESANAN).filter((pesanan) => pesanan.nohp);

  tabel.innerHTML = "";

  if (daftarPesanan.length === 0) {
    tabel.innerHTML = '<tr><td colspan="5">Belum ada pesanan.</td></tr>';
    return;
  }

  daftarPesanan.slice().reverse().forEach((pesanan) => {
    const baris = tabel.insertRow();
    const isi = [
      pesanan.kode,
      pesanan.layanan,
      pesanan.berat,
      formatRupiah(pesanan.harga),
      pesanan.status
    ];

    isi.forEach((nilai) => {
      baris.insertCell().textContent = nilai;
    });
  });
}

function kirimPesanan(event) {
  event.preventDefault();

  const nama = ambilElemen("nama").value.trim();
  const nomorHP = ambilElemen("nohp").value.trim();
  const kodeLayanan = ambilElemen("jenis").value;
  const jumlah = Number(ambilElemen("beratKg").value);
  const tanggalJemput = ambilElemen("tglJemput").value;

  let daftarPelanggan = bacaData(KEY_PELANGGAN);
  const daftarLayanan = bacaData(KEY_LAYANAN);
  const daftarPesanan = bacaData(KEY_PESANAN);
  const layanan = daftarLayanan.find((item) => item.kode === kodeLayanan);

  if (!nama || !nomorHP || !layanan || !Number.isFinite(jumlah) || jumlah <= 0 || !tanggalJemput) {
    alert("Lengkapi semua data pemesanan terlebih dahulu.");
    return;
  }

  let pelanggan = daftarPelanggan.find((item) => item.hp === nomorHP);
  const pelangganBaru = !pelanggan;

  if (!pelanggan) {
    pelanggan = {
      kode: buatKode("PL", daftarPelanggan),
      nama: nama,
      hp: nomorHP,
      email: ""
    };

    daftarPelanggan.push(pelanggan);
  } else {
    // Nama pelanggan diperbarui jika nomor HP sudah pernah terdaftar.
    pelanggan.nama = nama;
  }

  // Diskon berlaku untuk pesanan pertama, sama seperti di form admin.
  const pesananPertama = !daftarPesanan.some((item) => item.pelangganId === pelanggan.kode);
  const hargaAwal = Number(layanan.harga) * jumlah;
  const totalHarga = Math.round(pesananPertama ? hargaAwal * 0.8 : hargaAwal);
  const satuanBerat = layanan.satuan === "item" ? " item" : " kg";

  const pesananBaru = {
    kode: buatKode("LD", daftarPesanan),
    pelangganId: pelanggan.kode,
    layananId: layanan.kode,
    pelanggan: pelanggan.nama,
    nohp: pelanggan.hp,
    layanan: layanan.nama,
    berat: jumlah + satuanBerat,
    harga: totalHarga,
    status: "Baru",
    tanggal: tanggalHariIni(),
    tanggalJemput: tanggalJemput
  };

  daftarPesanan.push(pesananBaru);
  simpanData(KEY_PELANGGAN, daftarPelanggan);
  simpanData(KEY_PESANAN, daftarPesanan);

  let pesanBerhasil = "Pesanan " + pesananBaru.kode + " berhasil dikirim. Total: " + formatRupiah(totalHarga);
  if (pesananPertama) pesanBerhasil += " (diskon pelanggan baru 20%)";
  alert(pesanBerhasil);

  ambilElemen("formOrder").reset();
  tampilkanPesananSaya();
}

function bukaDetailPromo() {
  if (location.hash === "#promo") {
    ambilElemen("detailPromo").open = true;
  }
}

isiDaftarLayanan();
tampilkanPesananSaya();
ambilElemen("formOrder").addEventListener("submit", kirimPesanan);
window.addEventListener("hashchange", bukaDetailPromo);
document.querySelector('a[href="#promo"]')?.addEventListener("click", function () {
  ambilElemen("detailPromo").open = true;
});
bukaDetailPromo();

window.addEventListener("storage", function (event) {
  if (event.key === KEY_LAYANAN || event.key === KEY_PESANAN) {
    isiDaftarLayanan();
    tampilkanPesananSaya();
  }
});

// Mengelola pesanan admin dan menghubungkannya dengan pelanggan serta layanan.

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

function teksAman(teks) {
  return String(teks ?? "").replace(/[&<>"']/g, (karakter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[karakter]));
}

function formatRupiah(angka) {
  return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

function buatKodePesanan() {
  const nomorTerbesar = daftarPesanan.reduce((terbesar, pesanan) => {
    const nomor = Number(String(pesanan.kode).split("-")[1]) || 0;
    return Math.max(terbesar, nomor);
  }, 0);

  return "LD-" + String(nomorTerbesar + 1).padStart(3, "0");
}

function tanggalHariIni() {
  const t = new Date();
  return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
}

function ambilJumlah(isiBerat) {
  // Mengambil angka dari isian seperti "3 kg" atau "2 item".
  const angka = String(isiBerat).replace(",", ".").match(/[0-9]+(?:\.[0-9]+)?/);
  return angka ? Number(angka[0]) : 0;
}

let daftarPesanan = bacaData(KEY_PESANAN);
let daftarPelanggan = bacaData(KEY_PELANGGAN);
let daftarLayanan = bacaData(KEY_LAYANAN);
let kodeYangDiedit = null;

const tabelPesanan = ambilElemen("tabelPesanan");
const formPesanan = ambilElemen("formPesanan");
const pilihanPelanggan = ambilElemen("pelanggan");
const pilihanLayanan = ambilElemen("layanan");
const kolomBerat = ambilElemen("berat");
const kolomHarga = ambilElemen("harga");
const pilihanStatus = ambilElemen("status");
const kolomCari = ambilElemen("searchInput");
const judulForm = ambilElemen("judulForm");

function isiPilihanPelanggan() {
  const kodeTerpilih = pilihanPelanggan.value;
  pilihanPelanggan.innerHTML = '<option value="">Pilih pelanggan terdaftar</option>';

  daftarPelanggan.forEach((pelanggan) => {
    const pilihan = document.createElement("option");
    pilihan.value = pelanggan.kode;
    pilihan.textContent = pelanggan.nama + " (" + pelanggan.kode + ")";
    pilihanPelanggan.appendChild(pilihan);
  });

  pilihanPelanggan.value = kodeTerpilih;
}

function isiPilihanLayanan() {
  const kodeTerpilih = pilihanLayanan.value;
  pilihanLayanan.innerHTML = '<option value="">Pilih layanan</option>';

  daftarLayanan.forEach((layanan) => {
    const pilihan = document.createElement("option");
    pilihan.value = layanan.kode;
    pilihan.textContent = layanan.nama + " — " + formatRupiah(layanan.harga) + "/" + layanan.satuan;
    pilihanLayanan.appendChild(pilihan);
  });

  pilihanLayanan.value = kodeTerpilih;
}

function isiSemuaPilihan() {
  isiPilihanPelanggan();
  isiPilihanLayanan();
}

function hitungHargaOtomatis() {
  const layananDipilih = daftarLayanan.find((layanan) =>
    layanan.kode === pilihanLayanan.value
  );

  const jumlah = ambilJumlah(kolomBerat.value);

  if (!layananDipilih || jumlah <= 0) {
    kolomHarga.value = "";
    return;
  }

  // Diskon 20% untuk pesanan pertama, sama seperti di form pelanggan.
  const nomorIni = kodeYangDiedit ? Number(kodeYangDiedit.split("-")[1]) : Infinity;
  const pesananPertama = pilihanPelanggan.value !== "" && !daftarPesanan.some((pesanan) =>
    pesanan.pelangganId === pilihanPelanggan.value &&
    Number(String(pesanan.kode).split("-")[1]) < nomorIni
  );
  const hargaAwal = Number(layananDipilih.harga) * jumlah;

  kolomHarga.value = Math.round(pesananPertama ? hargaAwal * 0.8 : hargaAwal);
}

function tampilkanPesanan(data = daftarPesanan) {
  if (data.length === 0) {
    tabelPesanan.innerHTML = `
      <tr>
        <td colspan="6" class="text-center">Belum ada data pesanan.</td>
      </tr>`;
    return;
  }

  tabelPesanan.innerHTML = data.map((pesanan) => {
    const pelanggan = daftarPelanggan.find((item) => item.kode === pesanan.pelangganId);
    const layanan = daftarLayanan.find((item) => item.kode === pesanan.layananId);
    const namaPelanggan = pelanggan ? pelanggan.nama : (pesanan.pelanggan || "-");
    const namaLayanan = layanan ? layanan.nama : (pesanan.layanan || "-");

    let kelasStatus = "badge-warning";
    if (pesanan.status === "Baru") kelasStatus = "badge-info";
    if (pesanan.status === "Selesai") kelasStatus = "badge-success";

    return `
      <tr>
        <td>${teksAman(pesanan.kode)}</td>
        <td>${teksAman(namaPelanggan)}</td>
        <td>${teksAman(namaLayanan)}</td>
        <td>${teksAman(pesanan.berat)}</td>
        <td><span class="badge ${kelasStatus}">${teksAman(pesanan.status)}</span></td>
        <td>
          <button type="button" class="btn btn-sm btn-warning" data-edit="${teksAman(pesanan.kode)}">Edit</button>
          <button type="button" class="btn btn-sm btn-danger" data-delete="${teksAman(pesanan.kode)}">Hapus</button>
        </td>
      </tr>`;
  }).join("");
}

function kosongkanForm() {
  formPesanan.reset();
  kodeYangDiedit = null;
  judulForm.textContent = "Form Tambah/Edit";
  isiSemuaPilihan();
}

function simpanPesanan() {
  simpanData(KEY_PESANAN, daftarPesanan);
}

function tambahPesanan() {
  const pelanggan = daftarPelanggan.find((item) => item.kode === pilihanPelanggan.value);
  const layanan = daftarLayanan.find((item) => item.kode === pilihanLayanan.value);
  const jumlah = ambilJumlah(kolomBerat.value);
  const harga = Number(kolomHarga.value);

  if (!pelanggan) {
    alert("Silakan pilih pelanggan yang sudah terdaftar.");
    return;
  }

  if (!layanan) {
    alert("Silakan pilih layanan yang sudah terdaftar. Jika belum ada, tambahkan melalui menu Data Layanan.");
    return;
  }

  if (jumlah <= 0 || !Number.isFinite(harga) || harga <= 0) {
    alert("Isi berat dan harga dengan angka yang benar.");
    return;
  }

  const dataPesananBaru = {
    kode: buatKodePesanan(),
    pelangganId: pelanggan.kode,
    layananId: layanan.kode,
    pelanggan: pelanggan.nama,
    nohp: pelanggan.hp,
    layanan: layanan.nama,
    berat: kolomBerat.value.trim(),
    harga: harga,
    status: pilihanStatus.value,
    tanggal: tanggalHariIni()
  };

  daftarPesanan.push(dataPesananBaru);
  simpanPesanan();
  tampilkanPesanan();
  kosongkanForm();
  alert("Pesanan berhasil ditambahkan.");
}

function perbaruiPesanan() {
  const pelanggan = daftarPelanggan.find((item) => item.kode === pilihanPelanggan.value);
  const layanan = daftarLayanan.find((item) => item.kode === pilihanLayanan.value);
  const jumlah = ambilJumlah(kolomBerat.value);
  const harga = Number(kolomHarga.value);

  if (!pelanggan || !layanan || jumlah <= 0 || !Number.isFinite(harga) || harga <= 0) {
    alert("Periksa kembali pelanggan, layanan, berat, dan harga.");
    return;
  }

  const pesananLama = daftarPesanan.find((item) => item.kode === kodeYangDiedit);
  if (!pesananLama) return;

  pesananLama.pelangganId = pelanggan.kode;
  pesananLama.layananId = layanan.kode;
  pesananLama.pelanggan = pelanggan.nama;
  pesananLama.nohp = pelanggan.hp;
  pesananLama.layanan = layanan.nama;
  pesananLama.berat = kolomBerat.value.trim();
  pesananLama.harga = harga;
  pesananLama.status = pilihanStatus.value;

  simpanPesanan();
  tampilkanPesanan();
  kosongkanForm();
  alert("Pesanan berhasil diperbarui.");
}

function editPesanan(kode) {
  const pesanan = daftarPesanan.find((item) => item.kode === kode);
  if (!pesanan) return;

  isiSemuaPilihan();
  kodeYangDiedit = kode;
  pilihanPelanggan.value = pesanan.pelangganId || "";
  pilihanLayanan.value = pesanan.layananId || "";
  kolomBerat.value = pesanan.berat;
  kolomHarga.value = pesanan.harga;
  pilihanStatus.value = pesanan.status;
  judulForm.textContent = "Edit Pesanan " + kode;
}

function hapusPesanan(kode) {
  const yakin = confirm("Apakah kamu yakin ingin menghapus pesanan " + kode + "?");
  if (!yakin) return;

  daftarPesanan = daftarPesanan.filter((item) => item.kode !== kode);
  simpanPesanan();
  tampilkanPesanan();

  if (kodeYangDiedit === kode) kosongkanForm();
}

ambilElemen("btnTambah").addEventListener("click", function () {
  kosongkanForm();
  pilihanPelanggan.focus();
  judulForm.textContent = "Form Tambah Pesanan";
  formPesanan.scrollIntoView({ behavior: "smooth", block: "center" });
});

pilihanPelanggan.addEventListener("change", hitungHargaOtomatis);
pilihanLayanan.addEventListener("change", hitungHargaOtomatis);
kolomBerat.addEventListener("input", hitungHargaOtomatis);

formPesanan.addEventListener("submit", function (event) {
  event.preventDefault();

  if (kodeYangDiedit) {
    perbaruiPesanan();
  } else {
    tambahPesanan();
  }
});

tabelPesanan.addEventListener("click", function (event) {
  const tombol = event.target.closest("button");
  if (!tombol) return;

  if (tombol.dataset.edit) editPesanan(tombol.dataset.edit);
  if (tombol.dataset.delete) hapusPesanan(tombol.dataset.delete);
});

kolomCari.addEventListener("input", function () {
  const kataKunci = this.value.toLowerCase().trim();

  const hasilCari = daftarPesanan.filter((pesanan) => {
    const pelanggan = daftarPelanggan.find((item) => item.kode === pesanan.pelangganId);
    const layanan = daftarLayanan.find((item) => item.kode === pesanan.layananId);
    const namaPelanggan = pelanggan ? pelanggan.nama : pesanan.pelanggan;
    const namaLayanan = layanan ? layanan.nama : pesanan.layanan;

    return [pesanan.kode, namaPelanggan, namaLayanan, pesanan.status]
      .join(" ")
      .toLowerCase()
      .includes(kataKunci);
  });

  tampilkanPesanan(hasilCari);
});

ambilElemen("btnBatal").addEventListener("click", kosongkanForm);
isiSemuaPilihan();
tampilkanPesanan();

// Jika data berubah dari tab lain, muat ulang pilihan yang tersedia.
window.addEventListener("storage", function (event) {
  if ([KEY_PELANGGAN, KEY_LAYANAN, KEY_PESANAN].includes(event.key)) {
    location.reload();
  }
});

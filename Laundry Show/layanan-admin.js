// Mengelola daftar layanan yang dipakai pada halaman pesanan.

const KEY_LAYANAN = "dataLayanan";
const KEY_PESANAN = "dataPesanan";

const ambilElemen = (id) => document.getElementById(id);

function bacaData(kunci) {
  try {
    const data = JSON.parse(localStorage.getItem(kunci));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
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

function simpanLayanan() {
  localStorage.setItem(KEY_LAYANAN, JSON.stringify(daftarLayanan));
}

function buatKodeLayanan() {
  const nomorTerbesar = daftarLayanan.reduce((terbesar, layanan) => {
    const nomor = Number(String(layanan.kode).split("-")[1]) || 0;
    return Math.max(terbesar, nomor);
  }, 0);

  return "LY-" + String(nomorTerbesar + 1).padStart(3, "0");
}

let daftarLayanan = bacaData(KEY_LAYANAN);
let kodeYangDiedit = null;

const tabelLayanan = ambilElemen("tabelLayanan");
const formLayanan = ambilElemen("formLayanan");
const kolomCari = ambilElemen("searchLayanan");

function tampilkanLayanan(data = daftarLayanan) {
  if (data.length === 0) {
    tabelLayanan.innerHTML = `
      <tr>
        <td colspan="5" class="text-center">Belum ada data layanan.</td>
      </tr>`;
    return;
  }

  tabelLayanan.innerHTML = data.map((layanan) => `
    <tr>
      <td>${teksAman(layanan.kode)}</td>
      <td>${teksAman(layanan.nama)}</td>
      <td>${formatRupiah(layanan.harga)}</td>
      <td>${teksAman(layanan.satuan)}</td>
      <td>
        <button type="button" class="btn btn-warning btn-xs" data-edit="${teksAman(layanan.kode)}">Edit</button>
        <button type="button" class="btn btn-danger btn-xs" data-delete="${teksAman(layanan.kode)}">Hapus</button>
      </td>
    </tr>`).join("");
}

function kosongkanForm() {
  formLayanan.reset();
  kodeYangDiedit = null;
  ambilElemen("judulLayanan").textContent = "Tambah layanan";
}

formLayanan.addEventListener("submit", function (event) {
  event.preventDefault();

  const layananBaru = {
    nama: ambilElemen("namaLayanan").value.trim(),
    harga: Number(ambilElemen("hargaLayanan").value),
    satuan: ambilElemen("satuanLayanan").value
  };

  if (!layananBaru.nama || !Number.isFinite(layananBaru.harga) || layananBaru.harga <= 0) {
    alert("Nama layanan dan harga harus diisi dengan benar.");
    return;
  }

  const namaSudahAda = daftarLayanan.find((layanan) =>
    layanan.nama.toLowerCase() === layananBaru.nama.toLowerCase() &&
    layanan.kode !== kodeYangDiedit
  );

  if (namaSudahAda) {
    alert("Nama layanan tersebut sudah terdaftar. Silakan edit layanan yang sudah ada.");
    return;
  }

  if (kodeYangDiedit) {
    const layananLama = daftarLayanan.find((layanan) => layanan.kode === kodeYangDiedit);
    Object.assign(layananLama, layananBaru);
  } else {
    daftarLayanan.push({
      kode: buatKodeLayanan(),
      ...layananBaru
    });
  }

  simpanLayanan();
  tampilkanLayanan();
  kosongkanForm();
});

tabelLayanan.addEventListener("click", function (event) {
  const tombol = event.target.closest("button");
  if (!tombol) return;

  const kode = tombol.dataset.edit || tombol.dataset.delete;
  const layanan = daftarLayanan.find((item) => item.kode === kode);
  if (!layanan) return;

  if (tombol.dataset.edit) {
    kodeYangDiedit = kode;
    ambilElemen("namaLayanan").value = layanan.nama;
    ambilElemen("hargaLayanan").value = layanan.harga;
    ambilElemen("satuanLayanan").value = layanan.satuan;
    ambilElemen("judulLayanan").textContent = "Edit " + kode;
    return;
  }

  const pesananTerkait = bacaData(KEY_PESANAN).some((pesanan) =>
    pesanan.layananId === kode
  );

  if (pesananTerkait) {
    alert("Layanan ini masih digunakan pada pesanan. Hapus pesanan terkait terlebih dahulu.");
    return;
  }

  if (confirm("Hapus layanan " + layanan.nama + "?")) {
    daftarLayanan = daftarLayanan.filter((item) => item.kode !== kode);
    simpanLayanan();
    tampilkanLayanan();

    if (kodeYangDiedit === kode) kosongkanForm();
  }
});

kolomCari.addEventListener("input", function () {
  const kataKunci = this.value.toLowerCase().trim();
  const hasilCari = daftarLayanan.filter((layanan) =>
    [layanan.kode, layanan.nama, layanan.satuan]
      .join(" ")
      .toLowerCase()
      .includes(kataKunci)
  );

  tampilkanLayanan(hasilCari);
});

ambilElemen("batalLayanan").addEventListener("click", kosongkanForm);
tampilkanLayanan();

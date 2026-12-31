// Mengelola data pelanggan: tambah, tampil, edit, hapus, dan cari.

const KEY_PELANGGAN = "dataPelanggan";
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

function simpanPelanggan() {
  localStorage.setItem(KEY_PELANGGAN, JSON.stringify(daftarPelanggan));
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

function buatKodePelanggan() {
  const nomorTerbesar = daftarPelanggan.reduce((terbesar, pelanggan) => {
    const nomor = Number(String(pelanggan.kode).split("-")[1]) || 0;
    return Math.max(terbesar, nomor);
  }, 0);

  return "PL-" + String(nomorTerbesar + 1).padStart(3, "0");
}

let daftarPelanggan = bacaData(KEY_PELANGGAN);
let kodeYangDiedit = null;

const tabelPelanggan = ambilElemen("tabelPelanggan");
const formPelanggan = ambilElemen("formPelanggan");
const kolomCari = ambilElemen("searchPelanggan");

function tampilkanPelanggan(data = daftarPelanggan) {
  if (data.length === 0) {
    tabelPelanggan.innerHTML = `
      <tr>
        <td colspan="5" class="text-center">Belum ada data pelanggan.</td>
      </tr>`;
    return;
  }

  tabelPelanggan.innerHTML = data.map((pelanggan) => `
    <tr>
      <td>${teksAman(pelanggan.kode)}</td>
      <td>${teksAman(pelanggan.nama)}</td>
      <td>${teksAman(pelanggan.hp || "-")}</td>
      <td>${teksAman(pelanggan.email || "-")}</td>
      <td>
        <button type="button" class="btn btn-warning btn-xs" data-edit="${teksAman(pelanggan.kode)}">Edit</button>
        <button type="button" class="btn btn-danger btn-xs" data-delete="${teksAman(pelanggan.kode)}">Hapus</button>
      </td>
    </tr>`).join("");
}

function kosongkanForm() {
  formPelanggan.reset();
  kodeYangDiedit = null;
  ambilElemen("judulPelanggan").textContent = "Tambah pelanggan";
}

formPelanggan.addEventListener("submit", function (event) {
  event.preventDefault();

  const pelangganBaru = {
    nama: ambilElemen("namaPelanggan").value.trim(),
    hp: ambilElemen("hpPelanggan").value.trim(),
    email: ambilElemen("emailPelanggan").value.trim()
  };

  if (!pelangganBaru.nama || !pelangganBaru.hp) {
    alert("Nama pelanggan dan nomor HP wajib diisi.");
    return;
  }

  const nomorSudahDipakai = daftarPelanggan.find((pelanggan) =>
    pelanggan.hp === pelangganBaru.hp && pelanggan.kode !== kodeYangDiedit
  );

  if (nomorSudahDipakai) {
    alert("Nomor HP tersebut sudah terdaftar atas nama " + nomorSudahDipakai.nama + ".");
    return;
  }

  if (kodeYangDiedit) {
    const pelangganLama = daftarPelanggan.find((pelanggan) => pelanggan.kode === kodeYangDiedit);
    Object.assign(pelangganLama, pelangganBaru);
  } else {
    daftarPelanggan.push({
      kode: buatKodePelanggan(),
      ...pelangganBaru
    });
  }

  simpanPelanggan();
  tampilkanPelanggan();
  kosongkanForm();
});

tabelPelanggan.addEventListener("click", function (event) {
  const tombol = event.target.closest("button");
  if (!tombol) return;

  const kode = tombol.dataset.edit || tombol.dataset.delete;
  const pelanggan = daftarPelanggan.find((item) => item.kode === kode);
  if (!pelanggan) return;

  if (tombol.dataset.edit) {
    kodeYangDiedit = kode;
    ambilElemen("namaPelanggan").value = pelanggan.nama;
    ambilElemen("hpPelanggan").value = pelanggan.hp;
    ambilElemen("emailPelanggan").value = pelanggan.email || "";
    ambilElemen("judulPelanggan").textContent = "Edit " + kode;
    return;
  }

  const pesananTerkait = bacaData(KEY_PESANAN).some((pesanan) =>
    pesanan.pelangganId === kode
  );

  if (pesananTerkait) {
    alert("Pelanggan ini masih digunakan pada data pesanan. Hapus pesanan terkait terlebih dahulu.");
    return;
  }

  if (confirm("Hapus pelanggan " + pelanggan.nama + "?")) {
    daftarPelanggan = daftarPelanggan.filter((item) => item.kode !== kode);
    simpanPelanggan();
    tampilkanPelanggan();

    if (kodeYangDiedit === kode) kosongkanForm();
  }
});

kolomCari.addEventListener("input", function () {
  const kataKunci = this.value.toLowerCase().trim();
  const hasilCari = daftarPelanggan.filter((pelanggan) =>
    [pelanggan.kode, pelanggan.nama, pelanggan.hp, pelanggan.email]
      .join(" ")
      .toLowerCase()
      .includes(kataKunci)
  );

  tampilkanPelanggan(hasilCari);
});

ambilElemen("batalPelanggan").addEventListener("click", kosongkanForm);
tampilkanPelanggan();

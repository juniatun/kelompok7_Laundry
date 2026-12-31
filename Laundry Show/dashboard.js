// Menampilkan ringkasan jumlah pesanan dan pendapatan pada dashboard admin.

const KEY_PESANAN = "dataPesanan";
const KEY_PELANGGAN = "dataPelanggan";
const KEY_LAYANAN = "dataLayanan";

function bacaData(kunci) {
  try {
    const data = JSON.parse(localStorage.getItem(kunci));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function formatRupiah(angka) {
  return "Rp" + Number(angka || 0).toLocaleString("id-ID");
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

function tanggalLokal(tanggal) {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");
  const hari = String(tanggal.getDate()).padStart(2, "0");
  return tahun + "-" + bulan + "-" + hari;
}

const daftarPesanan = bacaData(KEY_PESANAN);
const daftarPelanggan = bacaData(KEY_PELANGGAN);
const daftarLayanan = bacaData(KEY_LAYANAN);
const hariIni = tanggalLokal(new Date());

const pesananHariIni = daftarPesanan.filter((pesanan) => pesanan.tanggal === hariIni);
const pesananDiproses = daftarPesanan.filter((pesanan) => pesanan.status === "Proses");
const pesananSelesai = daftarPesanan.filter((pesanan) => pesanan.status === "Selesai");
const totalPendapatan = daftarPesanan.reduce((total, pesanan) => {
  return total + Number(pesanan.harga || 0);
}, 0);

// Memperbarui angka ringkasan di bagian atas dashboard.
document.getElementById("jumlahHariIni").textContent = pesananHariIni.length;
document.getElementById("totalPendapatan").textContent = formatRupiah(totalPendapatan);
document.getElementById("jumlahProses").textContent = pesananDiproses.length;
document.getElementById("jumlahSelesai").textContent = pesananSelesai.length;

// Menampilkan maksimal lima pesanan terakhir.
const tabelPesananTerbaru = document.getElementById("pesananTerbaru");
const pesananTerbaru = daftarPesanan.slice().reverse().slice(0, 5);

if (pesananTerbaru.length === 0) {
  tabelPesananTerbaru.innerHTML = '<tr><td colspan="4" class="text-center">Belum ada pesanan.</td></tr>';
} else {
  tabelPesananTerbaru.innerHTML = pesananTerbaru.map((pesanan) => {
    const pelanggan = daftarPelanggan.find((item) => item.kode === pesanan.pelangganId);
    const layanan = daftarLayanan.find((item) => item.kode === pesanan.layananId);
    const namaPelanggan = pelanggan ? pelanggan.nama : (pesanan.pelanggan || "-");
    const namaLayanan = layanan ? layanan.nama : (pesanan.layanan || "-");

    return `
      <tr>
        <td>${teksAman(pesanan.kode)}</td>
        <td>${teksAman(namaPelanggan)}</td>
        <td>${teksAman(namaLayanan)}</td>
        <td>${teksAman(pesanan.status)}</td>
      </tr>`;
  }).join("");
}

// Menghitung pendapatan untuk tujuh hari terakhir.
const namaHari = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const dataGrafik = [];

for (let mundur = 6; mundur >= 0; mundur--) {
  const tanggal = new Date();
  tanggal.setDate(tanggal.getDate() - mundur);
  const tanggalData = tanggalLokal(tanggal);

  const pendapatanHarian = daftarPesanan
    .filter((pesanan) => pesanan.tanggal === tanggalData)
    .reduce((total, pesanan) => total + Number(pesanan.harga || 0), 0);

  dataGrafik.push({
    hari: namaHari[tanggal.getDay()],
    pendapatan: pendapatanHarian
  });
}

const grafik = document.getElementById("grafikMingguan");
const pendapatanTertinggi = Math.max(...dataGrafik.map((item) => item.pendapatan), 1);

grafik.innerHTML = `
  <div style="display:flex; align-items:end; justify-content:space-around; gap:10px; height:180px; padding:15px 5px;">
    ${dataGrafik.map((item) => {
      const tinggiBatang = item.pendapatan === 0
        ? 3
        : Math.max(5, (item.pendapatan / pendapatanTertinggi) * 130);

      return `
        <div style="flex:1; text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:end; height:100%; gap:6px;">
          <small style="font-size:10px">${formatRupiah(item.pendapatan)}</small>
          <div style="width:70%; height:${tinggiBatang}px; background:#2563eb; border-radius:5px 5px 0 0;"></div>
          <small>${item.hari}</small>
        </div>`;
    }).join("")}
  </div>`;

// Dashboard diperbarui jika data di tab browser lain berubah.
window.addEventListener("storage", function (event) {
  if ([KEY_PESANAN, KEY_PELANGGAN, KEY_LAYANAN].includes(event.key)) {
    location.reload();
  }
});

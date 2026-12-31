// Menyamakan data pesanan, pelanggan, dan layanan di semua perangkat
// lewat Firebase Realtime Database.
// Isi URL_DATABASE dengan URL database milik kelompok. Jika kosong,
// data hanya tersimpan di browser masing-masing.

const URL_DATABASE = location.port === "3000" ? location.origin : "";

(function () {
  if (!URL_DATABASE) return;

  const DAFTAR = ["dataPesanan", "dataPelanggan", "dataLayanan"];
  const alamat = (jalur) => URL_DATABASE.replace(/\/+$/, "") + "/laundry" + jalur + ".json";
  const simpanLokal = Storage.prototype.setItem;

  function kirim(metode, jalur, isi) {
    const x = new XMLHttpRequest();
    x.open(metode, alamat(jalur), false);
    x.send(isi === undefined ? null : JSON.stringify(isi));
    if (x.status !== 200) throw new Error("status " + x.status);
    return JSON.parse(x.responseText);
  }

  const urutkan = (data) => Object.values(data || {}).sort((a, b) =>
    String(a.kode).localeCompare(String(b.kode), "id", { numeric: true }));

  try {
    let server = kirim("GET", "");

    // Perangkat pertama mengisi database dengan data yang dimilikinya.
    if (!server || !server.siap) {
      server = { siap: true };
      DAFTAR.forEach((kunci) => {
        server[kunci] = {};
        JSON.parse(localStorage.getItem(kunci) || "[]").forEach((item) => {
          server[kunci][item.kode] = item;
        });
      });
      kirim("PUT", "", server);
    }

    DAFTAR.forEach((kunci) => {
      simpanLokal.call(localStorage, kunci, JSON.stringify(urutkan(server[kunci])));
    });
  } catch (error) {
    alert("Tidak bisa terhubung ke database. Data yang tampil hanya data di perangkat ini.");
    return;
  }

  // Setiap penyimpanan hanya mengirim data yang berubah atau dihapus.
  Storage.prototype.setItem = function (kunci, nilai) {
    if (this !== localStorage || !DAFTAR.includes(kunci)) {
      return simpanLokal.call(this, kunci, nilai);
    }

    const lama = JSON.parse(localStorage.getItem(kunci) || "[]");
    const baru = JSON.parse(nilai);
    const perubahan = {};

    baru.forEach((item) => {
      const sebelumnya = lama.find((l) => l.kode === item.kode);
      if (JSON.stringify(sebelumnya) !== JSON.stringify(item)) perubahan[item.kode] = item;
    });
    lama.forEach((item) => {
      if (!baru.some((b) => b.kode === item.kode)) perubahan[item.kode] = null;
    });

    simpanLokal.call(this, kunci, nilai);
    try {
      kirim("PATCH", "/" + kunci, perubahan);
    } catch (error) {
      alert("Data belum terkirim ke database. Periksa koneksi internet.");
    }
  };

  // Cek data terbaru tiap 5 detik. Halaman dimuat ulang hanya jika
  // tidak ada form yang sedang diisi.
  let terakhir = JSON.stringify(DAFTAR.map((k) => localStorage.getItem(k)));

  setInterval(async function () {
    const sedangDiisi = Array.from(document.querySelectorAll("form input, form select"))
      .some((el) => el.id !== "status" && el.id !== "satuanLayanan" && el.value !== "");
    if (sedangDiisi) return;

    try {
      const server = await (await fetch(alamat(""), { cache: "no-store" })).json();
      const sekarang = JSON.stringify(DAFTAR.map((k) => JSON.stringify(urutkan(server[k]))));
      const lokal = JSON.stringify(DAFTAR.map((k) => localStorage.getItem(k)));
      if (sekarang !== lokal && sekarang !== terakhir) {
        terakhir = sekarang;
        location.reload();
      }
    } catch (error) {
      // Koneksi putus sementara: coba lagi pada putaran berikutnya.
    }
  }, 5000);
})();

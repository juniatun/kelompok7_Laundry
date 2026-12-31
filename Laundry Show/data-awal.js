// Mengisi data awal jika daftar di browser ini belum ada atau masih kosong,
// supaya pilihan di form tidak kosong. Data yang sudah ada tidak ditimpa.

if ((localStorage.getItem("dataLayanan") || "[]") === "[]") {
  localStorage.setItem("dataLayanan", JSON.stringify([
    { kode: "LY-001", nama: "Cuci Kiloan", harga: 7000, satuan: "kg" },
    { kode: "LY-002", nama: "Cuci Setrika", harga: 9000, satuan: "kg" },
    { kode: "LY-003", nama: "Dry Clean", harga: 25000, satuan: "item" },
    { kode: "LY-004", nama: "Express", harga: 20000, satuan: "kg" }
  ]));
}

if ((localStorage.getItem("dataPelanggan") || "[]") === "[]") {
  localStorage.setItem("dataPelanggan", JSON.stringify([
    { kode: "PL-001", nama: "Pelanggan Contoh 1", hp: "081200000001", email: "" },
    { kode: "PL-002", nama: "Pelanggan Contoh 2", hp: "081200000002", email: "" }
  ]));
}

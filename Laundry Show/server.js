// Backend CuciKiloan: menyajikan website dan menyimpan data di database.json.
// Jalankan: node server.js  lalu buka http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const FILE_DATA = path.join(__dirname, "database.json");
const TABEL = ["dataPesanan", "dataPelanggan", "dataLayanan"];
const TIPE = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4"
};

function baca() {
  if (!fs.existsSync(FILE_DATA)) return null;
  return JSON.parse(fs.readFileSync(FILE_DATA, "utf8"));
}

function tulis(data) {
  fs.writeFileSync(FILE_DATA, JSON.stringify(data, null, 2));
}

function kirimJSON(res, status, isi) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(isi));
}

// API: GET /laundry.json, PUT /laundry.json, PATCH /laundry/<tabel>.json
function api(req, res, alamat) {
  if (req.method === "GET" && alamat === "/laundry.json") return kirimJSON(res, 200, baca());

  let badan = "";
  req.setEncoding("utf8");
  req.on("data", (potongan) => {
    badan += potongan;
    if (badan.length > 1000000) req.destroy();
  });
  req.on("end", () => {
    try {
      const isi = JSON.parse(badan);

      if (req.method === "PUT" && alamat === "/laundry.json") {
        tulis(isi);
        return kirimJSON(res, 200, isi);
      }

      const tabel = alamat.slice("/laundry/".length, -".json".length);
      if (req.method === "PATCH" && TABEL.includes(tabel)) {
        const data = baca() || { siap: true };
        data[tabel] = data[tabel] || {};
        for (const [kode, item] of Object.entries(isi)) {
          if (item === null) delete data[tabel][kode];
          else data[tabel][kode] = item;
        }
        tulis(data);
        return kirimJSON(res, 200, isi);
      }

      kirimJSON(res, 404, { pesan: "Alamat tidak ditemukan" });
    } catch (error) {
      kirimJSON(res, 400, { pesan: "Data tidak valid" });
    }
  });
}

// Menyajikan file website (HTML, JS, gambar, video).
function sajikan(req, res, alamat) {
  const file = path.join(__dirname, alamat === "/" ? "index.html" : alamat);
  const tipe = TIPE[path.extname(file)];
  const terlarang = !file.startsWith(__dirname + path.sep) || file === __filename;

  if (terlarang || !tipe || !fs.existsSync(file)) {
    res.writeHead(404);
    return res.end("Tidak ditemukan");
  }

  const isi = fs.readFileSync(file);
  const rentang = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
  if (rentang && Number(rentang[1]) < isi.length) {
    const awal = Number(rentang[1]);
    const akhir = Math.min(rentang[2] ? Number(rentang[2]) : isi.length - 1, isi.length - 1);
    res.writeHead(206, {
      "Content-Type": tipe, "Accept-Ranges": "bytes",
      "Content-Range": `bytes ${awal}-${akhir}/${isi.length}`
    });
    return res.end(isi.subarray(awal, akhir + 1));
  }

  res.writeHead(200, { "Content-Type": tipe });
  res.end(isi);
}

http.createServer((req, res) => {
  try {
    const alamat = decodeURIComponent(req.url.split("?")[0]);
    if (alamat === "/laundry.json" || alamat.startsWith("/laundry/")) api(req, res, alamat);
    else sajikan(req, res, alamat);
  } catch (error) {
    res.writeHead(400);
    res.end("Permintaan tidak valid");
  }
}).listen(PORT, () => console.log("CuciKiloan berjalan di http://localhost:" + PORT));

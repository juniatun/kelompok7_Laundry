// Pendaftaran akun pelanggan sederhana (prototype: disimpan di localStorage).
document.getElementById("formDaftar").addEventListener("submit", function (event) {
  event.preventDefault();
  const nama = document.getElementById("nama").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const daftarAkun = JSON.parse(localStorage.getItem("dataAkun") || "[]");

  if (email === "admin@cucikiloan.com" || daftarAkun.some((akun) => akun.email === email)) {
    alert("Email sudah terdaftar.");
    return;
  }

  daftarAkun.push({ nama, email, password });
  localStorage.setItem("dataAkun", JSON.stringify(daftarAkun));
  alert("Pendaftaran berhasil. Silakan masuk.");
  window.location.href = "login.html";
});

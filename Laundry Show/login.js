// Pemeriksaan login sederhana untuk halaman admin.

const formLogin = document.getElementById("formLogin");

formLogin.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;

  // Akun demo untuk keperluan prototype tugas.
  if (email === "admin@cucikiloan.com" && password === "admin123") {
    sessionStorage.setItem("login", "ya");
    window.location.href = "dashboard.html";
  } else if (JSON.parse(localStorage.getItem("dataAkun") || "[]").some((akun) => akun.email === email && akun.password === password)) {
    // Akun pelanggan hasil pendaftaran.
    window.location.href = "layanan.html";
  } else {
    alert("Email atau password salah.");
  }
});

// Mengatur tombol geser pada bagian promo di halaman beranda.

const carouselPromo = document.getElementById("promoCarousel");

if (carouselPromo) {
  const daftarSlide = Array.from(carouselPromo.children);
  let slideAktif = 0;

  function tampilkanSlide() {
    daftarSlide.forEach((slide, index) => {
      slide.hidden = index !== slideAktif;
    });
  }

  document.getElementById("slidePrev").addEventListener("click", function () {
    slideAktif = (slideAktif - 1 + daftarSlide.length) % daftarSlide.length;
    tampilkanSlide();
  });

  document.getElementById("slideNext").addEventListener("click", function () {
    slideAktif = (slideAktif + 1) % daftarSlide.length;
    tampilkanSlide();
  });

  tampilkanSlide();
}

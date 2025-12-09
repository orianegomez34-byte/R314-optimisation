(function () {
  // Ajout de la classe "loaded" aux images dès qu'elles sont prêtes
  function markImagesLoaded() {
    const imgs = document.querySelectorAll('.card img');
    imgs.forEach(img => {
      if (img.complete) {
        img.classList.add('loaded');
      } else {
        img.addEventListener('load', () => img.classList.add('loaded'));
      }
    });
  }

  window.addEventListener('load', markImagesLoaded);
})();


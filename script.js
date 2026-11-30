(() => {
  const pages = [...document.querySelectorAll('.page')];
  const fill = document.getElementById('progressFill');
  const count = document.getElementById('currentPage');
  const back = document.getElementById('back');
  const forward = document.getElementById('forward');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const photos = [...document.querySelectorAll('.zoomable')];
  let current = 0;
  let lightboxIndex = 0;
  let touchStartX = 0;

  function showPage(next) {
    if (next < 0 || next >= pages.length || next === current) return;
    const oldPage = pages[current];
    oldPage.classList.add('leaving');
    oldPage.classList.remove('active');
    current = next;
    pages[current].classList.remove('leaving');
    requestAnimationFrame(() => pages[current].classList.add('active'));
    count.textContent = String(current + 1).padStart(2, '0');
    fill.style.width = `${((current + 1) / pages.length) * 100}%`;
    back.disabled = current === 0;
    forward.disabled = current === pages.length - 1;
    if (current === pages.length - 1) celebrate(28);
  }

  function celebrate(amount = 48) {
    const colors = ['#d77c65', '#e3b96e', '#d9a0a1', '#b7c3a0', '#f0d8ac'];
    for (let i = 0; i < amount; i++) {
      const bit = document.createElement('i');
      bit.className = 'confetti';
      bit.style.left = `${Math.random() * 100}vw`;
      bit.style.background = colors[i % colors.length];
      bit.style.animationDuration = `${3 + Math.random() * 3}s`;
      bit.style.animationDelay = `${Math.random() * .8}s`;
      bit.style.transform = `rotate(${Math.random() * 180}deg)`;
      document.body.append(bit);
      window.setTimeout(() => bit.remove(), 7000);
    }
  }

  function openPhoto(index) {
    lightboxIndex = (index + photos.length) % photos.length;
    const figure = photos[lightboxIndex];
    const img = figure.querySelector('img');
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt;
    lightboxCaption.textContent = figure.querySelector('figcaption')?.innerText.replace(/↗/g, '').trim() || img.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-active');
    document.getElementById('closeLightbox').focus();
  }

  function closePhoto() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-active');
  }

  photos.forEach((photo, index) => {
    photo.addEventListener('click', () => openPhoto(index));
    photo.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openPhoto(index); }
    });
  });
  document.getElementById('closeLightbox').addEventListener('click', closePhoto);
  document.getElementById('lightboxPrev').addEventListener('click', () => openPhoto(lightboxIndex - 1));
  document.getElementById('lightboxNext').addEventListener('click', () => openPhoto(lightboxIndex + 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closePhoto(); });
  lightbox.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].screenX; }, {passive:true});
  lightbox.addEventListener('touchend', event => {
    const distance = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(distance) > 55) openPhoto(lightboxIndex + (distance < 0 ? 1 : -1));
  }, {passive:true});
  document.getElementById('revealNote').addEventListener('click', event => {
    const note = document.getElementById('secretNote');
    note.hidden = !note.hidden;
    event.currentTarget.innerHTML = note.hidden ? 'Open your little surprise <span>✦</span>' : 'Your surprise is open <span>♥</span>';
    if (!note.hidden) celebrate(72);
  });
  back.addEventListener('click', () => showPage(current - 1));
  forward.addEventListener('click', () => showPage(current + 1));
  document.querySelectorAll('.next').forEach(button => button.addEventListener('click', () => showPage(current + 1)));
  document.getElementById('replay').addEventListener('click', () => showPage(0));
  document.addEventListener('keydown', event => {
    if (lightbox.classList.contains('open')) {
      if (event.key === 'Escape') closePhoto();
      if (event.key === 'ArrowRight') openPhoto(lightboxIndex + 1);
      if (event.key === 'ArrowLeft') openPhoto(lightboxIndex - 1);
      return;
    }
    if (event.key === 'ArrowRight') showPage(current + 1);
    if (event.key === 'ArrowLeft') showPage(current - 1);
  });
  document.getElementById('scene').addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].screenX; }, {passive:true});
  document.getElementById('scene').addEventListener('touchend', event => {
    const distance = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(distance) > 55) showPage(current + (distance < 0 ? 1 : -1));
  }, {passive:true});
})();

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
  const matchEmojis = ['💛', '💌', '🌸', '💛', '🌸', '💌'];
  const coupleQuestions = [
    'Who is more likely to start dancing when a favorite song comes on?',
    'Who usually makes everyone laugh first?',
    'Who is more likely to suggest one more cup of chai?',
    'Who takes the best family photos?',
    'Who is the first to say, “Let’s have something sweet?”'
  ];
  const familyWishes = [
    'Everyone share one favorite memory with Mama and Mami.',
    'Tell Mama and Mami one thing you love about them.',
    'Take a big family selfie together!',
    'Give the anniversary couple a three-cheer celebration!',
    'Ask the couple for their best advice for a happy life together.'
  ];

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

  function setupMatchGame() {
    const board = document.getElementById('matchBoard');
    if (!board) return;
    let deck = [];
    let chosen = [];
    let matched = new Set();
    let locked = false;
    const status = document.getElementById('matchStatus');
    function drawBoard() {
      board.replaceChildren();
      deck = [...matchEmojis].sort(() => Math.random() - .5);
      chosen = [];
      matched = new Set();
      locked = false;
      status.textContent = '0 of 3 pairs found';
      deck.forEach((emoji, index) => {
        const card = document.createElement('button');
        card.className = 'match-card';
        card.type = 'button';
        card.setAttribute('aria-label', `Hidden memory card ${index + 1}`);
        card.innerHTML = '<span class="card-back">♥</span><span class="card-face">' + emoji + '</span>';
        card.addEventListener('click', () => {
          if (locked || chosen.includes(index) || matched.has(index)) return;
          card.classList.add('flipped');
          card.setAttribute('aria-label', emoji);
          chosen.push(index);
          if (chosen.length === 2) {
            locked = true;
            const [first, second] = chosen;
            if (deck[first] === deck[second]) {
              matched.add(first); matched.add(second);
              board.querySelectorAll('.match-card.flipped').forEach(el => el.classList.add('matched'));
              status.textContent = `${matched.size / 2} of 3 pairs found`;
              chosen = []; locked = false;
              if (matched.size === 6) { status.textContent = 'You found every pair! 🎉'; celebrate(18); }
            } else {
              window.setTimeout(() => {
                [first, second].forEach(i => {
                  const tile = board.children[i];
                  tile.classList.remove('flipped');
                  tile.setAttribute('aria-label', `Hidden memory card ${i + 1}`);
                });
                chosen = []; locked = false;
              }, 850);
            }
          }
        });
        board.append(card);
      });
    }
    document.getElementById('resetMatch').addEventListener('click', drawBoard);
    drawBoard();
  }

  const pageUrl = window.location.href;
  const canShareUrl = window.location.protocol === 'https:' || (window.location.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(window.location.hostname));
  const qr = document.getElementById('shareQr');
  const qrPlaceholder = document.getElementById('qrPlaceholder');
  if (canShareUrl && qr) {
    qr.src = `https://quickchart.io/qr?text=${encodeURIComponent(pageUrl)}&size=300&margin=2&dark=9b68ff&finderColor=ff5ca8&dotStyle=rounded&finderStyle=circle&ecLevel=Q`;
    qr.hidden = false;
    qrPlaceholder.hidden = true;
    document.getElementById('qrCaption').textContent = 'Scan to open this page';
    document.getElementById('shareHint').textContent = 'Send this page to the family or scan the QR code together.';
  }
  document.getElementById('shareLink').addEventListener('click', async () => {
    if (!canShareUrl) {
      document.getElementById('shareHint').textContent = 'This preview is on your device only. Put the page online first, then its share link and QR code will work for everyone.';
      return;
    }
    if (navigator.share) {
      try { await navigator.share({ title: 'A Little Anniversary Surprise', text: 'A little family surprise for Mama and Mami', url: pageUrl }); }
      catch (error) { if (error.name !== 'AbortError') document.getElementById('shareHint').textContent = 'Copy the page link below to share it.'; }
    } else {
      try { await navigator.clipboard.writeText(pageUrl); document.getElementById('shareHint').textContent = 'Link copied! Send it to the family 💛'; }
      catch { document.getElementById('shareHint').textContent = 'Copy the page address from your browser to share it.'; }
    }
  });
  document.getElementById('copyLink').addEventListener('click', async () => {
    if (!canShareUrl) {
      document.getElementById('shareHint').textContent = 'This preview is on your device only. Put the page online first, then copy its shareable link here.';
      return;
    }
    try { await navigator.clipboard.writeText(pageUrl); document.getElementById('shareHint').textContent = 'Link copied! Send it to the family 💛'; }
    catch { document.getElementById('shareHint').textContent = 'Copy the page address from your browser to share it.'; }
  });
  document.getElementById('newQuestion').addEventListener('click', () => {
    const question = coupleQuestions[Math.floor(Math.random() * coupleQuestions.length)];
    const el = document.getElementById('quizQuestion');
    el.classList.remove('question-pop');
    requestAnimationFrame(() => { el.textContent = question; el.classList.add('question-pop'); });
  });
  document.getElementById('drawWish').addEventListener('click', () => {
    const wish = familyWishes[Math.floor(Math.random() * familyWishes.length)];
    const el = document.getElementById('wishText');
    el.classList.remove('question-pop');
    requestAnimationFrame(() => { el.textContent = wish; el.classList.add('question-pop'); });
  });
  setupMatchGame();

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

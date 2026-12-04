(() => {
  'use strict';

  const screens = [...document.querySelectorAll('.screen')];
  const appShell = document.getElementById('appShell');
  const hearts = [...document.querySelectorAll('.progress-heart')];
  const previousButton = document.getElementById('previousButton');
  const nextButton = document.getElementById('nextButton');
  const stepCount = document.getElementById('stepCount');
  const navHint = document.getElementById('navHint');
  const bottomNav = document.getElementById('bottomNav');
  const confettiLayer = document.getElementById('confettiLayer');
  let currentStep = 0;
  let touchStartX = 0;
  let touchStartY = 0;

  const navLabels = [
    'YOUR LITTLE SURPRISE',
    'MAKE A WISH',
    'FOUR LITTLE REASONS',
    'A LETTER FROM BUBU',
    'OUR NEXT CHAPTER',
    'HAPPY BIRTHDAY, DUDU'
  ];

  function showStep(index) {
    currentStep = Math.max(0, Math.min(screens.length - 1, index));
    appShell.classList.toggle('cover-active', currentStep === 0);
    screens.forEach((screen, i) => {
      const active = i === currentStep;
      screen.hidden = !active;
      screen.classList.toggle('active', active);
      screen.setAttribute('aria-hidden', String(!active));
    });
    hearts.forEach((heart, i) => heart.classList.toggle('active', i <= currentStep));
    stepCount.textContent = `${String(currentStep + 1).padStart(2, '0')} / 06`;
    previousButton.disabled = currentStep === 0;
    nextButton.disabled = currentStep === screens.length - 1;
    navHint.textContent = navLabels[currentStep];
    bottomNav.classList.toggle('at-start', currentStep === 0);
    bottomNav.classList.toggle('at-end', currentStep === screens.length - 1);
    if (currentStep === 5) burstConfetti(72);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Start the supplied MP3 on the first deliberate interaction. Browsers block
  // audible autoplay until the visitor taps or clicks; after that it loops across all screens.
  const backgroundMusic = document.getElementById('backgroundMusic');
  const musicPlayToggle = document.getElementById('musicPlayToggle');
  const musicMuteToggle = document.getElementById('musicMuteToggle');
  const musicStatus = document.getElementById('musicStatus');
  let musicHasStarted = false;

  function refreshMusicControls() {
    const playing = !backgroundMusic.paused && !backgroundMusic.ended;
    musicPlayToggle.textContent = playing ? 'Ⅱ Pause song' : '▶ Play song';
    musicPlayToggle.setAttribute('aria-pressed', String(playing));
    musicMuteToggle.textContent = backgroundMusic.muted ? 'Unmute' : 'Mute';
    musicMuteToggle.setAttribute('aria-pressed', String(backgroundMusic.muted));
    musicTrigger.querySelector('span:last-child').textContent = playing ? 'Song playing' : 'Our song';
  }

  async function startBackgroundMusic() {
    if (musicHasStarted && !backgroundMusic.paused) return;
    try {
      const playRequest = backgroundMusic.play();
      if (playRequest && typeof playRequest.then === 'function') await playRequest;
      musicHasStarted = true;
      musicStatus.textContent = 'Playing for you, from Bubu ♡';
      refreshMusicControls();
    } catch (error) {
      musicStatus.textContent = 'Tap “Play song” to start the music.';
      refreshMusicControls();
    }
  }

  function pauseBackgroundMusic() {
    backgroundMusic.pause();
    musicStatus.textContent = 'Song paused.';
    refreshMusicControls();
  }

  backgroundMusic.addEventListener('play', refreshMusicControls);
  backgroundMusic.addEventListener('pause', refreshMusicControls);
  backgroundMusic.addEventListener('ended', refreshMusicControls);
  musicPlayToggle.addEventListener('click', () => {
    if (backgroundMusic.paused) startBackgroundMusic();
    else pauseBackgroundMusic();
  });
  musicMuteToggle.addEventListener('click', () => {
    backgroundMusic.muted = !backgroundMusic.muted;
    musicStatus.textContent = backgroundMusic.muted ? 'The song is muted.' : (backgroundMusic.paused ? 'Song ready to play.' : 'Playing for you, from Bubu ♡');
    refreshMusicControls();
  });

  document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => {
    if (currentStep === 0) startBackgroundMusic();
    showStep(currentStep + 1);
  }));
  previousButton.addEventListener('click', () => showStep(currentStep - 1));
  nextButton.addEventListener('click', () => showStep(currentStep + 1));
  document.getElementById('replayButton').addEventListener('click', () => {
    resetWish();
    document.querySelectorAll('.balloon').forEach(b => b.classList.remove('used'));
    document.getElementById('reasonCard').hidden = true;
    showStep(0);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' && currentStep < screens.length - 1) showStep(currentStep + 1);
    if (event.key === 'ArrowLeft' && currentStep > 0) showStep(currentStep - 1);
    if (event.key === 'Escape') {
      const dialog = document.getElementById('letterDialog');
      if (dialog.open) dialog.close();
      closeMusic();
    }
  });

  // A light horizontal swipe makes the experience comfortable on mobile.
  const stage = document.querySelector('.stage');
  stage.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0 && currentStep < screens.length - 1) showStep(currentStep + 1);
      if (dx > 0 && currentStep > 0) showStep(currentStep - 1);
    }
  }, { passive: true });

  // Birthday wish: tapping the candles puts them out and starts a small celebration.
  const blowButton = document.getElementById('blowButton');
  const wishMessage = document.getElementById('wishMessage');
  let wishMade = false;
  function resetWish() {
    wishMade = false;
    document.getElementById('wishScene').classList.remove('candles-out');
    blowButton.disabled = false;
    blowButton.innerHTML = 'Blow the candles <span aria-hidden="true">✧</span>';
    wishMessage.textContent = 'Make it a good one, Dudu.';
  }
  blowButton.addEventListener('click', () => {
    if (wishMade) return;
    wishMade = true;
    document.getElementById('wishScene').classList.add('candles-out');
    blowButton.textContent = 'Wish made! Happy birthday, Dudu ♡';
    blowButton.disabled = true;
    wishMessage.textContent = 'May this year bring you so much joy.';
    burstConfetti(42);
  });

  // The four balloons reveal one short, personal note each.
  const reasons = {
    heart: { icon: '♡', title: 'Your heart', copy: 'I love how much you care, and how you make the people around you feel important.' },
    patience: { icon: '✿', title: 'Your patience', copy: 'Thank you for being patient with me, even on the days when I am a little difficult.' },
    support: { icon: '✧', title: 'Your support', copy: 'You keep showing up in the little things. That means more to me than you know.' },
    faith: { icon: '＋', title: 'Our faith', copy: 'I am grateful that we get to keep God at the center of the life we are building.' }
  };
  const reasonCard = document.getElementById('reasonCard');
  document.querySelectorAll('.balloon').forEach(balloon => {
    balloon.addEventListener('click', () => {
      const reason = reasons[balloon.dataset.reason];
      if (!reason) return;
      document.getElementById('reasonIcon').textContent = reason.icon;
      document.getElementById('reasonTitle').textContent = reason.title;
      document.getElementById('reasonCopy').textContent = reason.copy;
      reasonCard.hidden = false;
      document.querySelectorAll('.balloon').forEach(item => item.classList.toggle('selected', item === balloon));
    });
  });
  document.getElementById('closeReason').addEventListener('click', () => {
    reasonCard.hidden = true;
    document.querySelectorAll('.balloon').forEach(item => item.classList.remove('selected'));
  });

  // Letter dialog.
  const letterDialog = document.getElementById('letterDialog');
  document.getElementById('openLetter').addEventListener('click', () => {
    if (typeof letterDialog.showModal === 'function') letterDialog.showModal();
    else letterDialog.setAttribute('open', '');
  });
  document.getElementById('closeLetter').addEventListener('click', () => letterDialog.close());
  letterDialog.addEventListener('click', event => {
    if (event.target === letterDialog) letterDialog.close();
  });

  // Countdown to the wedding date in Western Indonesia time.
  const weddingTime = new Date('2027-01-30T09:00:00+07:00').getTime();
  function updateCountdown() {
    let diff = Math.max(0, weddingTime - Date.now());
    const units = [['days', 86400000], ['hours', 3600000], ['minutes', 60000], ['seconds', 1000]];
    for (const [id, unit] of units) {
      const element = document.getElementById(id);
      const value = Math.floor(diff / unit);
      element.textContent = String(value).padStart(2, '0');
      diff -= value * unit;
    }
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Music is user-initiated so the page never forces autoplay.
  const musicDrawer = document.getElementById('musicDrawer');
  const musicTrigger = document.getElementById('musicTrigger');
  function openMusic() {
    musicDrawer.classList.add('open');
    musicDrawer.setAttribute('aria-hidden', 'false');
    musicTrigger.setAttribute('aria-expanded', 'true');
  }
  function closeMusic() {
    musicDrawer.classList.remove('open');
    musicDrawer.setAttribute('aria-hidden', 'true');
    musicTrigger.setAttribute('aria-expanded', 'false');
  }
  musicTrigger.addEventListener('click', () => musicDrawer.classList.contains('open') ? closeMusic() : openMusic());
  document.getElementById('closeMusic').addEventListener('click', closeMusic);
  refreshMusicControls();

  function burstConfetti(amount) {
    const colors = ['#f2c979', '#f3a6b6', '#b8cbed', '#d1b8e9', '#fff0ce', '#ffffff'];
    confettiLayer.innerHTML = '';
    for (let i = 0; i < amount; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--delay', `${Math.random() * .75}s`);
      piece.style.setProperty('--duration', `${2.6 + Math.random() * 1.8}s`);
      piece.style.setProperty('--drift', `${Math.random() * 160 - 80}px`);
      piece.style.setProperty('--spin', `${360 + Math.random() * 900}deg`);
      piece.style.transform = `rotate(${Math.random() * 180}deg)`;
      confettiLayer.appendChild(piece);
    }
    window.setTimeout(() => { confettiLayer.innerHTML = ''; }, 5600);
  }
})();

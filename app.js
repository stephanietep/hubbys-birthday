(() => {
  'use strict';
  const screens = [...document.querySelectorAll('.screen')];
  const nav = document.getElementById('storyNav');
  const prev = document.getElementById('prevButton');
  const next = document.getElementById('nextButton');
  const progressFill = document.getElementById('progressFill');
  const progressTitle = document.getElementById('progressTitle');
  const progressCount = document.getElementById('progressCount');
  const chapterCount = 13;
  let current = 0;
  let soundOn = false;

  function showScreen(index) {
    current = Math.max(0, Math.min(screens.length - 1, index));
    screens.forEach((screen, i) => {
      screen.classList.toggle('active', i === current);
      screen.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });
    nav.hidden = current === 0;
    prev.disabled = current <= 1;
    next.disabled = current >= screens.length - 1;
    const chapter = Math.max(1, current);
    progressFill.style.width = `${(chapter / chapterCount) * 100}%`;
    progressTitle.textContent = current === 13 ? 'THE FINAL SURPRISE' : `CHAPTER ${String(chapter).padStart(2, '0')}`;
    progressCount.textContent = `${String(chapter).padStart(2, '0')} / ${chapterCount}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('startButton').addEventListener('click', () => showScreen(1));
  prev.addEventListener('click', () => showScreen(current - 1));
  next.addEventListener('click', () => showScreen(current + 1));
  document.getElementById('restartButton').addEventListener('click', () => showScreen(0));
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && current > 0 && current < screens.length - 1) showScreen(current + 1);
    if (e.key === 'ArrowLeft' && current > 1) showScreen(current - 1);
    if (e.key === 'Escape') closeLetter();
  });

  // Chapter 1: playful swipe reveal.
  document.getElementById('swipeButton').addEventListener('click', () => {
    const stamp = document.getElementById('swipeStamp');
    stamp.classList.add('show');
    document.getElementById('swipeButton').innerHTML = 'A little match, a big story ♡';
    setTimeout(() => showScreen(2), 1050);
  });

  // Chapter 2: call transition.
  document.getElementById('callButton').addEventListener('click', () => {
    const bubbles = document.getElementById('chatBubbles');
    bubbles.innerHTML = '<div class="bubble them">Can I call you? ♡</div><div class="bubble me">Okay... just for a little while!</div><div class="bubble them">Two hours later... ☺</div>';
    document.getElementById('callButton').textContent = 'Oops, we talked for hours ♡';
  });

  // Proposal ring box.
  const ringBox = document.getElementById('ringBox');
  function openRing() {
    ringBox.classList.add('open');
    document.getElementById('proposalHint').textContent = 'A little question. A lifetime answer. YES! ♡';
  }
  ringBox.addEventListener('click', openRing);
  ringBox.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRing(); } });

  // Letter reveal.
  const envelope = document.getElementById('envelope');
  const letterFull = document.getElementById('letterFull');
  function openLetter() {
    envelope.classList.add('open');
    document.getElementById('letterHint').textContent = 'A letter from Bubu, just for you ♡';
    letterFull.classList.add('open');
    letterFull.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLetter() {
    letterFull.classList.remove('open');
    letterFull.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  window.closeLetter = closeLetter;
  envelope.addEventListener('click', openLetter);
  envelope.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLetter(); } });
  document.getElementById('closeLetter').addEventListener('click', closeLetter);
  letterFull.addEventListener('click', e => { if (e.target === letterFull) closeLetter(); });

  // Birthday cake: extinguish candles and celebrate.
  const blowButton = document.getElementById('blowButton');
  blowButton.addEventListener('click', () => {
    document.querySelector('.cake').classList.add('candles-out');
    blowButton.textContent = 'Wish made! Happy birthday, Dudu! ♡';
    launchConfetti();
  });
  function launchConfetti() {
    const layer = document.getElementById('confetti');
    layer.innerHTML = '';
    const colors = ['#d98eaa','#eac0cf','#d4b6df','#f2cf91','#f9e9ef','#ad8cae'];
    for (let i = 0; i < 52; i++) {
      const piece = document.createElement('i');
      piece.style.setProperty('--x', `${Math.random() * 100}%`);
      piece.style.setProperty('--r', `${Math.random() * 180}deg`);
      piece.style.setProperty('--c', colors[i % colors.length]);
      piece.style.animationDelay = `${Math.random() * .8}s`;
      layer.appendChild(piece);
    }
  }

  // Live wedding countdown: 30 January 2027, Indonesia western time.
  const weddingDate = new Date('2027-01-30T00:00:00+07:00').getTime();
  function updateCountdown() {
    let diff = Math.max(0, weddingDate - Date.now());
    const units = [
      ['days', 86400000], ['hours', 3600000], ['minutes', 60000], ['seconds', 1000]
    ];
    for (const [id, size] of units) {
      const el = document.getElementById(id);
      if (!el) continue;
      const value = Math.floor(diff / size);
      el.textContent = String(value).padStart(2, '0');
      diff -= value * size;
    }
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Load selected photo files only when present; otherwise keep the designed placeholders.
  document.querySelectorAll('.photo-slot img').forEach(img => {
    img.addEventListener('load', () => img.closest('.photo-slot').classList.add('has-photo'));
    img.addEventListener('error', () => img.closest('.photo-slot').classList.remove('has-photo'));
  });

  // Spotify player is revealed on user action. Browser autoplay is intentionally not forced.
  const musicPanel = document.getElementById('musicPanel');
  document.getElementById('musicButton').addEventListener('click', () => musicPanel.classList.toggle('open'));
  document.getElementById('musicClose').addEventListener('click', () => musicPanel.classList.remove('open'));
  document.getElementById('soundToggle').addEventListener('click', e => {
    soundOn = !soundOn;
    e.currentTarget.style.background = soundOn ? '#f6e3eb' : '#fff';
    e.currentTarget.setAttribute('aria-pressed', String(soundOn));
    e.currentTarget.title = soundOn ? 'Sound effects enabled (visual interactions only)' : 'Sound effects off';
  });
})();

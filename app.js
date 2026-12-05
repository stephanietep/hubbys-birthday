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

  // Use the live visual viewport so Page 3 fits the visible phone area,
  // including changes when the mobile browser address bar expands/collapses.
  function syncReasonsViewport() {
    const viewport = window.visualViewport;
    const width = viewport && viewport.width ? viewport.width : window.innerWidth;
    const height = viewport && viewport.height ? viewport.height : window.innerHeight;
    const widthValue = `${Math.round(width * 100) / 100}px`;
    const heightValue = `${Math.round(height * 100) / 100}px`;
    document.documentElement.style.setProperty('--reasons-viewport-width', widthValue);
    document.documentElement.style.setProperty('--reasons-viewport-height', heightValue);
    appShell.style.setProperty('--reasons-viewport-width', widthValue);
    appShell.style.setProperty('--reasons-viewport-height', heightValue);
  }

  function syncLetterViewport() {
    const viewport = window.visualViewport;
    const width = viewport && viewport.width ? viewport.width : window.innerWidth;
    const height = viewport && viewport.height ? viewport.height : window.innerHeight;
    const widthValue = `${Math.round(width * 100) / 100}px`;
    const heightValue = `${Math.round(height * 100) / 100}px`;
    document.documentElement.style.setProperty('--letter-viewport-width', widthValue);
    document.documentElement.style.setProperty('--letter-viewport-height', heightValue);
    appShell.style.setProperty('--letter-viewport-width', widthValue);
    appShell.style.setProperty('--letter-viewport-height', heightValue);
  }

  function syncChapterViewport() {
    const viewport = window.visualViewport;
    const width = viewport && viewport.width ? viewport.width : window.innerWidth;
    const height = viewport && viewport.height ? viewport.height : window.innerHeight;
    const widthValue = `${Math.round(width * 100) / 100}px`;
    const heightValue = `${Math.round(height * 100) / 100}px`;
    document.documentElement.style.setProperty('--chapter-viewport-width', widthValue);
    document.documentElement.style.setProperty('--chapter-viewport-height', heightValue);
    appShell.style.setProperty('--chapter-viewport-width', widthValue);
    appShell.style.setProperty('--chapter-viewport-height', heightValue);
  }

  window.addEventListener('resize', () => {
    if (currentStep === 2) syncReasonsViewport();
    if (currentStep === 3) syncLetterViewport();
    if (currentStep === 4) syncChapterViewport();
  }, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      if (currentStep === 2) syncReasonsViewport();
      if (currentStep === 3) syncLetterViewport();
      if (currentStep === 4) syncChapterViewport();
    }, { passive: true });
  }

  const navLabels = [
    'YOUR LITTLE SURPRISE',
    'MAKE A WISH',
    'FOUR REASONS I LOVE YOU',
    'A LETTER FROM BUBU',
    'OUR NEXT CHAPTER',
    'HAPPY BIRTHDAY, DUDU'
  ];

  function showStep(index) {
    const requestedStep = Math.max(0, Math.min(screens.length - 1, index));
    if (currentStep === 1 && requestedStep > 1 && !wishMade) {
      if (wishStatus) { wishStatus.hidden = false; wishStatus.textContent = 'Make your wish first. Blow the candles to continue ♡'; }
      return;
    }
    if (currentStep === 1 && requestedStep !== 1) stopWishMicrophone();
    currentStep = requestedStep;
    appShell.classList.toggle('cover-active', currentStep === 0);
    appShell.classList.toggle('wish-active', currentStep === 1);
    appShell.classList.toggle('reasons-active', currentStep === 2);
    document.documentElement.classList.toggle('reasons-fullscreen', currentStep === 2);
    appShell.classList.toggle('letter-active', currentStep === 3);
    document.documentElement.classList.toggle('letter-fullscreen', currentStep === 3);
    appShell.classList.toggle('chapter-active', currentStep === 4);
    document.documentElement.classList.toggle('chapter-fullscreen', currentStep === 4);
    if (currentStep === 2) {
      syncReasonsViewport();
      requestAnimationFrame(syncReasonsViewport);
    }
    if (currentStep === 3) {
      syncLetterViewport();
      requestAnimationFrame(syncLetterViewport);
    }
    if (currentStep === 4) {
      syncChapterViewport();
      requestAnimationFrame(syncChapterViewport);
    }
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
    resetReasons();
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

  // Birthday wish: the same visible button starts microphone listening,
  // then becomes the continue button when the candles are extinguished.
  // Microphone audio is analysed locally in the browser and is never recorded.
  const wishScene = document.getElementById('wishScene');
  const wishActionButton = document.getElementById('wishActionButton');
  const wishStatus = document.getElementById('wishStatus');
  const wishWind = document.getElementById('wishWind');
  let wishMade = false;
  let wishMode = 'ready'; // ready | listening | fallback | done
  let micStream = null;
  let wishAudioContext = null;
  let wishAnalyser = null;
  let wishTimeData = null;
  let wishFrequencyData = null;
  let wishRaf = 0;
  let wishListeningStarted = 0;
  let ambientRms = 0;
  let ambientSamples = 0;
  let blowDuration = 0;
  let previousFrameTime = 0;

  function setWishStatus(message, visible = true) {
    wishStatus.textContent = message;
    wishStatus.hidden = !visible;
  }

  function stopWishMicrophone() {
    if (wishRaf) cancelAnimationFrame(wishRaf);
    wishRaf = 0;
    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
      micStream = null;
    }
    if (wishAudioContext) {
      const oldContext = wishAudioContext;
      wishAudioContext = null;
      try { oldContext.close(); } catch (error) { /* already closed */ }
    }
    wishAnalyser = null;
    wishTimeData = null;
    wishFrequencyData = null;
    if (wishMode === 'listening' && !wishMade) {
      wishMode = 'ready';
      wishActionButton.disabled = false;
      wishActionButton.classList.remove('listening');
      wishActionButton.textContent = 'Blow to make the candles go out! ♡';
      wishActionButton.setAttribute('aria-label', 'Start microphone listening and blow out the candles');
    }
  }

  function showManualFallback(message) {
    wishMode = 'fallback';
    wishActionButton.disabled = false;
    wishActionButton.classList.remove('listening');
    wishActionButton.textContent = 'Tap to put out the candles ♡';
    wishActionButton.setAttribute('aria-label', 'Tap to put out the birthday candles');
    setWishStatus(message);
  }

  function finishWish(method) {
    if (wishMade) return;
    wishMade = true;
    wishMode = 'done';
    stopWishMicrophone();
    wishScene.classList.add('candles-out');
    wishWind.classList.add('active');
    wishActionButton.disabled = false;
    wishActionButton.classList.remove('listening');
    wishActionButton.textContent = 'Wish made! Continue ♡';
    wishActionButton.setAttribute('aria-label', 'Wish made. Continue to the next page');
    setWishStatus(method === 'microphone'
      ? 'I heard that lovely blow! Your wish is on its way ♡'
      : 'Wish made! Sending all your birthday wishes to the stars ♡');
    wishActionButton.focus({ preventScroll: true });
    burstConfetti(method === 'microphone' ? 54 : 36);
  }

  function monitorWishMicrophone() {
    if (!wishAnalyser || wishMade || wishMode !== 'listening') return;
    const now = performance.now();
    const frameDelta = previousFrameTime ? Math.min(40, now - previousFrameTime) : 16;
    previousFrameTime = now;
    wishAnalyser.getFloatTimeDomainData(wishTimeData);
    wishAnalyser.getByteFrequencyData(wishFrequencyData);

    let squares = 0;
    let zeroCrossings = 0;
    for (let i = 0; i < wishTimeData.length; i++) {
      const sample = wishTimeData[i];
      squares += sample * sample;
      if (i > 0 && ((wishTimeData[i - 1] < 0 && sample >= 0) || (wishTimeData[i - 1] >= 0 && sample < 0))) zeroCrossings++;
    }
    const rms = Math.sqrt(squares / wishTimeData.length);
    const zeroRate = zeroCrossings / wishTimeData.length;
    const binHz = wishAudioContext.sampleRate / wishAnalyser.fftSize;
    const firstBin = Math.max(1, Math.floor(850 / binHz));
    const lastBin = Math.min(wishFrequencyData.length - 1, Math.floor(5200 / binHz));
    let highBand = 0;
    for (let i = firstBin; i <= lastBin; i++) highBand += wishFrequencyData[i];
    highBand = highBand / Math.max(1, lastBin - firstBin + 1) / 255;

    const elapsed = now - wishListeningStarted;
    if (elapsed < 900) {
      ambientRms += rms;
      ambientSamples++;
      setWishStatus('Listening… take a breath, then blow toward your phone ♡');
    } else {
      const noiseFloor = ambientSamples ? ambientRms / ambientSamples : 0.012;
      const levelThreshold = Math.max(0.045, noiseFloor * 2.7);
      // A breath is a sustained broadband noise burst, unlike a quick tap or click.
      const soundsLikeBlow = rms > levelThreshold && highBand > 0.055 && zeroRate > 0.08;
      blowDuration = soundsLikeBlow ? blowDuration + frameDelta : Math.max(0, blowDuration - frameDelta * 0.8);
      if (soundsLikeBlow) setWishStatus('That sounds like a wish… keep blowing! ♡');
      else setWishStatus('Listening… blow gently toward your phone ♡');
      if (blowDuration >= 260) {
        finishWish('microphone');
        return;
      }
    }

    if (elapsed > 22000) {
      stopWishMicrophone();
      showManualFallback('I couldn’t hear a blow. Tap this button to put out the candles ♡');
      return;
    }
    wishRaf = requestAnimationFrame(monitorWishMicrophone);
  }

  async function startWishMicrophone() {
    if (wishMade || micStream || wishMode === 'listening') return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showManualFallback('Microphone isn’t available here. Tap the button to put out the candles ♡');
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showManualFallback('This browser can’t listen for a blow. Tap the button to put out the candles ♡');
      return;
    }

    wishMode = 'listening';
    wishActionButton.disabled = true;
    wishActionButton.classList.add('listening');
    wishActionButton.textContent = 'Listening… blow now ♡';
    wishActionButton.setAttribute('aria-label', 'Listening for a blowing sound');
    setWishStatus('Please allow microphone access, then blow toward your phone ♡');
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (currentStep !== 1 || wishMade) {
        micStream.getTracks().forEach(track => track.stop());
        micStream = null;
        stopWishMicrophone();
        return;
      }
      wishAudioContext = new AudioContextClass();
      await wishAudioContext.resume();
      const source = wishAudioContext.createMediaStreamSource(micStream);
      wishAnalyser = wishAudioContext.createAnalyser();
      wishAnalyser.fftSize = 2048;
      wishAnalyser.smoothingTimeConstant = 0.28;
      source.connect(wishAnalyser);
      wishTimeData = new Float32Array(wishAnalyser.fftSize);
      wishFrequencyData = new Uint8Array(wishAnalyser.frequencyBinCount);
      wishListeningStarted = performance.now();
      ambientRms = 0;
      ambientSamples = 0;
      blowDuration = 0;
      previousFrameTime = 0;
      wishRaf = requestAnimationFrame(monitorWishMicrophone);
    } catch (error) {
      stopWishMicrophone();
      const message = error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')
        ? 'Microphone permission was not granted. Tap this button to put out the candles ♡'
        : 'I can’t access the microphone right now. Tap this button to put out the candles ♡';
      showManualFallback(message);
    }
  }

  function resetWish() {
    stopWishMicrophone();
    wishMade = false;
    wishMode = 'ready';
    wishScene.classList.remove('candles-out');
    wishWind.classList.remove('active');
    wishActionButton.hidden = false;
    wishActionButton.disabled = false;
    wishActionButton.classList.remove('listening');
    wishActionButton.textContent = 'Blow to make the candles go out! ♡';
    wishActionButton.setAttribute('aria-label', 'Start microphone listening and blow out the candles');
    setWishStatus('', false);
  }

  wishActionButton.addEventListener('click', () => {
    if (wishMade) {
      showStep(2);
    } else if (wishMode === 'fallback') {
      finishWish('tap');
    } else {
      startWishMicrophone();
    }
  });
  window.addEventListener('pagehide', stopWishMicrophone);

  // Page 3: personal notes written by Bubu for Dudu.
  const reasons = {
    heart: {
      icon: '♥',
      title: 'Your Heart',
      copy: 'I love your loving & caring heart, sayangku. Terima kasih udah selalu berusaha mendahulukan/mengutamakan kebahagiaanku meski itu ngga selalu mudah buatmu.'
    },
    patience: {
      icon: '♡',
      title: 'Your Patience',
      copy: 'Aku kagum akan kebesaran hatimu dan kesabaranmu dalam menghadapi masalah, termasuk ketantrumanku 🤭 Thank you udah selalu sabar menghadapi segala jenis moodku & memahami sisi rumitku, bahkan di tengah kerumitan pikiranmu sendiri.'
    },
    support: {
      icon: '✧',
      title: 'Your Support',
      copy: 'Thank you for being my #1 supporter in everything and always believing in me, sayang. Thank you juga udah melibatkanku dalam impian²mu di masa depan. Aku percaya Tuhan udah menyiapkan banyak hal indah buat kita berdua.'
    },
    generosity: {
      icon: '♡',
      title: 'Your Generosity',
      copy: "I love the way you always say 'yes' to everything I asked, dan ngga pernah ragu keluarin dana buat orang² yang penting buatmu. Aku ngga pernah ragu menjalani hidupku bersamamu, my provider man."
    }
  };
  const reasonOverlay = document.getElementById('reasonOverlay');
  const reasonCard = document.getElementById('reasonCard');
  const balloons = [...document.querySelectorAll('.reason-balloon-grid .balloon')];
  const reasonsNextButton = document.getElementById('reasonsNextHitarea');
  const closeReasonButtons = [document.getElementById('closeReason'), document.getElementById('closeReasonBottom')];

  function closeReasonMessage(returnFocus = true) {
    reasonOverlay.hidden = true;
    if (!returnFocus) return;
    const nextBalloon = balloons.find(item => !item.classList.contains('popped') && !item.classList.contains('pop-fly'));
    (nextBalloon || reasonsNextButton).focus({ preventScroll: true });
  }

  function openReasonMessage(reason) {
    document.getElementById('reasonIcon').textContent = reason.icon;
    document.getElementById('reasonTitle').textContent = reason.title;
    document.getElementById('reasonCopy').textContent = reason.copy;
    reasonOverlay.hidden = false;
    document.getElementById('closeReason').focus({ preventScroll: true });
  }

  function resetReasons() {
    balloons.forEach(balloon => {
      balloon.classList.remove('pop-fly', 'popped');
      balloon.disabled = false;
      balloon.removeAttribute('aria-hidden');
    });
    reasonOverlay.hidden = true;
  }

  balloons.forEach(balloon => {
    balloon.addEventListener('click', () => {
      const reason = reasons[balloon.dataset.reason];
      if (!reason || balloon.classList.contains('pop-fly') || balloon.classList.contains('popped')) return;

      balloon.disabled = true;
      balloon.classList.add('pop-fly');

      // Let the visitor see the whole pop-and-float animation before the message card appears.
      let popFinished = false;
      const finishPop = () => {
        if (popFinished) return;
        popFinished = true;
        balloon.classList.add('popped');
        balloon.classList.remove('pop-fly');
        openReasonMessage(reason);
      };
      balloon.addEventListener('animationend', event => {
        if (event.animationName === 'reasonBalloonPop') finishPop();
      });
      window.setTimeout(finishPop, 980);
    });
  });

  closeReasonButtons.forEach(button => button.addEventListener('click', () => closeReasonMessage(true)));
  reasonOverlay.addEventListener('click', event => {
    if (event.target === reasonOverlay) closeReasonMessage(true);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !reasonOverlay.hidden) closeReasonMessage(true);
  });
  reasonsNextButton.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    // The printed artwork has a transparent, accessible hit target directly over its Continue pill.
    // Continue is intentionally available at any time; opening all four balloons is optional.
    if (currentStep !== 2) return;
    closeReasonMessage(false);
    showStep(3);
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
  document.getElementById('continueAfterLetter').addEventListener('click', () => {
    if (letterDialog.open) letterDialog.close();
    showStep(4);
  });

  // Continue from the wedding countdown to the birthday finale.
  document.getElementById('continueToFinale').addEventListener('click', () => showStep(5));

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

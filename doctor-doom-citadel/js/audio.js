/* DOOM Citadel — Doctor Doom theme (Ayhan Music) via HTMLAudioElement */
(function () {
  'use strict';
  var btn = document.getElementById('audioToggle');
  var stateEl = document.getElementById('audioState');
  if (!btn) return;

  var audio = new Audio('audio/doom-theme.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0;
  var playing = false, fadeTimer = null;

  function fadeTo(target, ms, done) {
    if (fadeTimer) clearInterval(fadeTimer);
    var start = audio.volume;
    var t0 = Date.now();
    fadeTimer = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / ms);
      audio.volume = start + (target - start) * p;
      if (p >= 1) { clearInterval(fadeTimer); fadeTimer = null; if (done) done(); }
    }, 40);
  }

  function toggle() {
    playing = !playing;
    btn.classList.toggle('is-on', playing);
    btn.setAttribute('aria-pressed', String(playing));
    if (playing) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () {
        playing = false;
        btn.classList.remove('is-on');
        btn.setAttribute('aria-pressed', 'false');
        stateEl.textContent = 'ERR';
      });
      fadeTo(0.85, 900);
      stateEl.textContent = 'ON';
    } else {
      stateEl.textContent = 'OFF';
      fadeTo(0, 700, function () { audio.pause(); });
    }
  }

  audio.addEventListener('error', function () { stateEl.textContent = 'ERR'; });

  btn.addEventListener('click', toggle);
})();

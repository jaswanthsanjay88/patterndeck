/* DOOM Citadel — custom reticle cursor + energy trail */
(function () {
  'use strict';
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (!fine) return;

  var cursor = document.getElementById('cursor');
  var ring = document.getElementById('cursor-ring');
  var canvas = document.getElementById('particle-canvas');
  if (!cursor || !ring || !canvas) return;
  var ctx = canvas.getContext('2d');

  var mx = innerWidth / 2, my = innerHeight / 2;
  var rx = mx, ry = my;
  var particles = [];
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    for (var i = 0; i < 2; i++) {
      particles.push({
        x: mx + (Math.random() - 0.5) * 8,
        y: my + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7 - 0.3,
        life: 1,
        size: Math.random() * 2.2 + 0.6
      });
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220);
  }, { passive: true });

  addEventListener('mousedown', function () { cursor.classList.add('is-down'); });
  addEventListener('mouseup', function () { cursor.classList.remove('is-down'); });

  var hoverSel = 'a,button,.hotspot,.tl-item,.term-tab,.tilt-card,.redact,input,[tabindex]';
  document.addEventListener('mouseover', function (e) {
    if (e.target.closest && e.target.closest(hoverSel)) {
      cursor.classList.add('is-hover'); ring.classList.add('is-hover');
    }
  });
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest && e.target.closest(hoverSel)) {
      cursor.classList.remove('is-hover'); ring.classList.remove('is-hover');
    }
  });

  function loop() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    ctx.clearRect(0, 0, W, H);
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy -= 0.012; p.life -= 0.022;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life * 0.85;
      ctx.fillStyle = '#00FF66';
      ctx.shadowColor = '#00FF66'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* DOOM Citadel — main interactions */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Preloader ── */
  var pre = $('#preloader'), fill = $('#preBarFill'), pct = $('#prePct');
  var p = 0;
  var iv = setInterval(function () {
    p += Math.random() * 14 + 4;
    if (p >= 100) {
      p = 100; clearInterval(iv);
      fill.style.width = '100%'; pct.textContent = '100%';
      setTimeout(function () {
        pre.classList.add('open');
        document.body.classList.add('loaded');
        setTimeout(function () { pre.style.display = 'none'; }, 1000);
      }, 260);
    } else {
      fill.style.width = p + '%'; pct.textContent = Math.floor(p) + '%';
    }
  }, 90);

  /* ── Header state ── */
  var head = $('#siteHead');
  addEventListener('scroll', function () {
    head.classList.toggle('scrolled', scrollY > 40);
  }, { passive: true });

  /* ── Reveal on scroll (metallic clank) ── */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.14 });
  $$('.reveal').forEach(function (el) { io.observe(el); });

  /* ── Scroll-linked arcane rings + hero parallax ── */
  var rings = $$('.arcane-ring');
  var maskWrap = $('#heroMaskWrap');
  var ticking = false;
  function onScrollFx() {
    var y = scrollY;
    rings.forEach(function (r) {
      var f = parseFloat(r.getAttribute('data-arcane')) || 0;
      r.style.transform = 'translate(-50%,-50%) rotate(' + (y * f) + 'deg)';
    });
    if (maskWrap && y < innerHeight * 1.2) {
      maskWrap.style.transform = 'translateY(' + y * 0.22 + 'px) scale(' + (1 - Math.min(y / innerHeight, 1) * 0.08) + ')';
    }
    ticking = false;
  }
  addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); }
  }, { passive: true });
  onScrollFx();

  /* ── Hero mask mouse parallax ── */
  var hero = $('#hero');
  if (hero && maskWrap && !reduced) {
    hero.addEventListener('mousemove', function (e) {
      var nx = (e.clientX / innerWidth - 0.5), ny = (e.clientY / innerHeight - 0.5);
      maskWrap.style.translate = (nx * 22) + 'px ' + (ny * 14) + 'px';
    });
  }

  /* ── Magnetic buttons ── */
  if (!reduced && window.matchMedia('(hover:hover)').matches) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.28 + 'px,' + y * 0.28 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ── Embers canvas ── */
  var ec = $('#ember-canvas');
  if (ec) {
    var ectx = ec.getContext('2d'), embers = [], EW = 0, EH = 0;
    var EDPR = Math.min(window.devicePixelRatio || 1, 2);
    function eresize() {
      EW = innerWidth; EH = innerHeight;
      ec.width = EW * EDPR; ec.height = EH * EDPR;
      ec.style.width = EW + 'px'; ec.style.height = EH + 'px';
      ectx.setTransform(EDPR, 0, 0, EDPR, 0, 0);
    }
    eresize(); addEventListener('resize', eresize);
    function spawn() {
      return {
        x: Math.random() * EW, y: EH + 10,
        r: Math.random() * 2 + 0.5,
        vy: -(Math.random() * 0.9 + 0.35),
        vx: (Math.random() - 0.5) * 0.4,
        sway: Math.random() * Math.PI * 2,
        gold: Math.random() < 0.3
      };
    }
    for (var i = 0; i < 55; i++) { var e0 = spawn(); e0.y = Math.random() * EH; embers.push(e0); }
    (function elo() {
      ectx.clearRect(0, 0, EW, EH);
      embers.forEach(function (e, idx) {
        e.sway += 0.02;
        e.x += e.vx + Math.sin(e.sway) * 0.35;
        e.y += e.vy;
        if (e.y < -12) embers[idx] = spawn();
        var tw = 0.55 + Math.sin(e.sway * 2.4) * 0.45;
        ectx.globalAlpha = Math.max(tw, 0.08);
        ectx.fillStyle = e.gold ? '#D4AF37' : '#00FF66';
        ectx.shadowColor = ectx.fillStyle; ectx.shadowBlur = 7;
        ectx.beginPath(); ectx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ectx.fill();
      });
      ectx.globalAlpha = 1; ectx.shadowBlur = 0;
      requestAnimationFrame(elo);
    })();
  }

  /* ── Timeline ── */
  var ERAS = [
    { mode: 'accident', label: 'SCHEMATIC // ACCIDENT', title: 'The Accident',
      body: 'A brilliant student at Empire State University, Victor Von Doom built a machine to contact the dead — to speak with his mother, Cynthia, lost to Mephisto\u2019s bargain. The device exploded. His face was scarred, his pride shattered, and Reed Richards \u2014 the rival who had warned him \u2014 became the target of a hatred that would outlive empires.',
      stats: [['EVENT', 'DEVICE DETONATION'], ['CAUSE', 'HUBRIS + GRIEF'], ['RESULT', 'THE SCAR']] },
    { mode: 'forging', label: 'SCHEMATIC // THE FORGING', title: 'Forging the Armor',
      body: 'Exiled and humbled, Doom wandered the Earth until he found the monks of a Himalayan monastery. There he forged his first suit of armor from molten steel — and, in the act that defines him, heated his own mask until it glowed red-hot before pressing it to his ruined face. The mask was not put on. It was sealed.',
      stats: [['MATERIAL', 'MOLTEN STEEL'], ['LOCATION', 'HIMALAYAN MONASTERY'], ['ACT', 'THE SEALING']] },
    { mode: 'conquest', label: 'SCHEMATIC // THE CONQUEST', title: 'Conquering Latveria',
      body: 'Armored and educated in both science and sorcery, Doom returned to his homeland. He overthrew the tyrant who ruled Latveria, was crowned its sovereign, and transformed a poor Balkan nation into a technological superpower — its people fed, its borders feared, its monarch absolute. Under Doom, Latveria thrived. Under Doom, Latveria obeyed.',
      stats: [['THRONE', 'LATVERIA'], ['DOCTRINE', 'ORDER ABSOLUTE'], ['LEGACY', 'A NATION REBORN']] },
    { mode: 'god', label: 'SCHEMATIC // GOD EMPEROR', title: 'God Emperor Doom',
      body: 'When the multiverse died, Doom alone survived it — having stolen the Beyonders\u2019 power with the help of Molecule Man. He remade reality as Battleworld, a patchwork planet ruled from his throne, with sheriffs, barons, and a single law: Doom is God. Even gods, however, can be deposed — and Reed Richards was waiting.',
      stats: [['REALM', 'BATTLEWORLD'], ['TITLE', 'GOD EMPEROR'], ['FALL', 'BY RICHARDS\u2019 HAND']] }
  ];
  var tlItems = $$('.tl-item'), tlVisual = $('#tlVisual'), tlLabel = $('#tlModeLabel');
  var tlTitle = $('#tlTitle'), tlBody = $('#tlBody'), tlStats = $('#tlStats');
  function setEra(i) {
    var d = ERAS[i]; if (!d) return;
    tlItems.forEach(function (b, bi) {
      b.classList.toggle('is-active', bi === i);
      b.setAttribute('aria-selected', String(bi === i));
    });
    tlVisual.classList.remove('switching'); void tlVisual.offsetWidth;
    tlVisual.classList.add('switching');
    tlVisual.dataset.mode = d.mode;
    tlLabel.textContent = d.label;
    tlTitle.textContent = d.title;
    tlBody.textContent = d.body;
    tlStats.innerHTML = d.stats.map(function (s) {
      return '<span>' + s[0] + ' ▸ <b>' + s[1] + '</b></span>';
    }).join('');
    setTimeout(function () { tlVisual.classList.remove('switching'); }, 750);
  }
  tlItems.forEach(function (b, i) {
    b.addEventListener('click', function () { setEra(i); });
    b.addEventListener('mouseenter', function () { setEra(i); });
  });
  setEra(0);

  /* ── Armor HUD ── */
  var PARTS = {
    mask: { kicker: 'SYSTEM 01 // IDENTITY', title: 'The Iron Mask',
      body: 'Forged from molten steel and sealed to his face in fire, the mask is Doom\u2019s signature and his prison. Its lenses filter radiation and sorcerous glare; its surface is etched with protective runes. To Latveria, it is the face of the state. To Doom, it is the only face that matters.',
      meters: [['ARMOR', 92], ['ARCANE WARD', 88], ['INTIMIDATION', 100]],
      foot: 'STATUS ▸ SEALED · NEVER REMOVED IN PUBLIC' },
    chest: { kicker: 'SYSTEM 02 // POWER CORE', title: 'Arc-Tech Chestplate',
      body: 'At the heart of the armor sits a power source blending Latverian reactor technology with mystic circuitry. It sustains the suit\u2019s force fields, life support, and weapons — and hums with a faint green light that Doom\u2019s enemies have learned to fear.',
      meters: [['OUTPUT', 96], ['SHIELDING', 90], ['EFFICIENCY', 84]],
      foot: 'STATUS ▸ CORE AT 98% · FIELD NOMINAL' },
    gauntlet: { kicker: 'SYSTEM 03 // WEAPONRY', title: 'Titanium Gauntlets',
      body: 'Woven with micro-circuitry and enchanted titanium, the gauntlets channel energy blasts, force fields, and hypnotic suggestion. A gesture can crush steel or compel a crowd. Doom rarely needs to raise his voice — the gauntlets speak for him.',
      meters: [['FORCE', 94], ['PRECISION', 89], ['ARCANE FLOW', 91]],
      foot: 'STATUS ▸ CHARGED · LETHAL FORCE AUTHORIZED' },
    cloak: { kicker: 'SYSTEM 04 // SORCERY', title: 'Mystic Cloak',
      body: 'Heavy, dark, and lined with spellwork gathered from a hundred stolen grimoires, the cloak is both ceremonial and functional — deflecting mystical attack, concealing devices, and announcing, before Doom says a word, that a sovereign has entered the room.',
      meters: [['WARDING', 93], ['CONCEALMENT', 86], ['PRESENCE', 100]],
      foot: 'STATUS ▸ WARDS ACTIVE · 47 GLYPHS CHARGED' }
  };
  var spots = $$('.hotspot'), hudCard = $('#hudCard');
  var hudKicker = $('#hudKicker'), hudTitle = $('#hudTitle'), hudBody = $('#hudBody');
  var hudMeters = $('#hudMeters'), hudFoot = $('#hudFoot');
  function setPart(key) {
    var d = PARTS[key]; if (!d) return;
    spots.forEach(function (s) { s.classList.toggle('is-active', s.dataset.part === key); });
    hudCard.classList.remove('swap'); void hudCard.offsetWidth; hudCard.classList.add('swap');
    hudKicker.textContent = d.kicker; hudTitle.textContent = d.title;
    hudBody.textContent = d.body; hudFoot.textContent = d.foot;
    hudMeters.innerHTML = d.meters.map(function (m) {
      return '<div class="meter"><span>' + m[0] + '</span><span class="track"><span class="fill" data-w="' + m[1] + '"></span></span><b>' + m[1] + '%</b></div>';
    }).join('');
    requestAnimationFrame(function () {
      $$('.fill', hudMeters).forEach(function (f) { f.style.width = f.dataset.w + '%'; });
    });
  }
  spots.forEach(function (s) {
    s.addEventListener('click', function () { setPart(s.dataset.part); });
    s.addEventListener('mouseenter', function () { setPart(s.dataset.part); });
  });
  setPart('mask');

  /* ── Arsenal cards ── */
  var ARSENAL = [
    { title: 'Doombots', desc: 'Perfect android replicas of Doom himself, indistinguishable in voice, face, and arrogance. They govern provinces, fight his wars, and occasionally embarrass him on television — all while the real Doom watches from the Citadel.',
      meta: 'UNITS ▸ 10,000+', tag: 'ANDROID ARMY',
      icon: '<path d="M32 6 L52 16 V34 C52 48 44 56 32 60 C20 56 12 48 12 34 V16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 30 L28 33 L20 37 Z M44 30 L36 33 L44 37 Z" fill="currentColor"/>' },
    { title: 'Time Platform', desc: 'A machine that rides the timestream like a river. With it Doom has visited his own past, stolen secrets from dying futures, and returned with weapons history never invented. Time, to Doom, is merely another territory.',
      meta: 'RANGE ▸ ALL ERAS', tag: 'TEMPORAL DRIVE',
      icon: '<circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 14 V32 L46 40" stroke="currentColor" stroke-width="3" fill="none"/>' },
    { title: 'Cosmic Power Siphon', desc: 'Built to drink the energies of gods. Doom has used siphons and sorcery alike to drain the Power Cosmic, the Odinforce, and the Beyonders\u2019 own might. The pattern is always the same: Doom reaches up, and heaven comes down.',
      meta: 'YIELD ▸ GOD-TIER', tag: 'ENERGY HARVEST',
      icon: '<path d="M32 6 L52 50 H12 Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="34" r="7" fill="currentColor"/>' },
    { title: 'Force Shield Array', desc: 'A dome of interlocking energy fields that has turned aside orbital bombardment and the combined might of the Avengers. Latveria\u2019s skies are green because Doom decided they would be.',
      meta: 'COVERAGE ▸ NATIONAL', tag: 'PLANETARY DEFENSE',
      icon: '<path d="M8 34 A24 24 0 0 1 56 34 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 34 H56 M32 10 V34" stroke="currentColor" stroke-width="3"/>' },
    { title: 'Doom\u2019s Hover Throne', desc: 'Part chariot, part command platform, part statement of intent. It carries the Sovereign above his armies and his enemies alike — because Doom does not walk among lesser men when he can descend upon them.',
      meta: 'ALTITUDE ▸ CLASSIFIED', tag: 'COMMAND VEHICLE',
      icon: '<path d="M10 22 H54 L46 40 H18 Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="22" cy="50" r="4" fill="currentColor"/><circle cx="42" cy="50" r="4" fill="currentColor"/>' },
    { title: 'Arcane Grimoire Vault', desc: 'Stolen, traded, and conquered books of black magic — including volumes even the Vishanti would burn. The vault is Doom\u2019s library, laboratory, and arsenal of last resort, guarded by spells that guard themselves.',
      meta: 'VOLUMES ▸ 4,096', tag: 'SORCERY ARCHIVE',
      icon: '<path d="M14 8 H50 V56 H14 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 20 H42 M22 30 H42 M22 40 H34" stroke="currentColor" stroke-width="3"/>' }
  ];
  var grid = $('#arsenalGrid');
  grid.innerHTML = ARSENAL.map(function (a) {
    return '<article class="tilt-card reveal" tabindex="0">' +
      '<svg class="trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="98" height="98"/></svg>' +
      '<svg class="tilt-icon" viewBox="0 0 64 64" aria-hidden="true">' + a.icon + '</svg>' +
      '<h3>' + a.title + '</h3><p>' + a.desc + '</p>' +
      '<div class="tilt-meta"><span>' + a.meta + '</span><b>' + a.tag + '</b></div></article>';
  }).join('');
  $$('.tilt-card', grid).forEach(function (card) { io.observe(card); });
  if (!reduced && window.matchMedia('(hover:hover)').matches) {
    $$('.tilt-card', grid).forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
        card.style.transform = 'perspective(900px) rotateY(' + ((px - 0.5) * 14) + 'deg) rotateX(' + ((0.5 - py) * 12) + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });
  }

  /* ── Dossier terminal ── */
  var DOSSIERS = {
    reed: { name: 'REED RICHARDS', threat: 'OMEGA — PERSONAL', status: 'ACTIVE RIVALRY', pct: 96,
      text: 'Subject: leader of the Fantastic Four. The only man whose intellect Doom respects — and therefore the only man Doom must destroy. Their feud began in a university laboratory and has since spanned dimensions, timelines, and the death of the multiverse itself.\n\nAssessment: Richards has beaten Doom more than any foe alive. He has also, on one occasion, been saved by him. This contradiction is classified. Hover to declassify: [REDACTED: Doom once spared Richards out of professional courtesy] — an entry Doom would deny under any interrogation.' },
    avengers: { name: 'THE AVENGERS', threat: 'HIGH — COLLECTIVE', status: 'RECURRING CONFLICT', pct: 82,
      text: 'Subject: Earth\u2019s premier superhuman response team. Individually manageable; collectively, a recurring administrative problem. Doom has infiltrated their ranks, stolen their victories, and on one memorable occasion simply replaced their roster with Doombots.\n\nAssessment: treat as weather — inevitable, loud, and survivable with preparation. Declassified note: [REDACTED: Doom keeps a contingency file on each Avenger, updated weekly, in his own handwriting].' },
    mephisto: { name: 'MEPHISTO', threat: 'COSMIC — SPIRITUAL', status: 'ETERNAL DEBT', pct: 100,
      text: 'Subject: lord of a hell-dimension, holder of Cynthia Von Doom\u2019s soul. The demon who took everything from Victor Von Doom before he became Doom — and who has regretted it ever since. Doom has invaded Mephisto\u2019s realm, fought him for his mother\u2019s soul, and walked out with both his prize and his pride.\n\nAssessment: the only enemy Doom fears losing to. Declassified note: [REDACTED: the bargain can still be renegotiated — at a price Doom refuses to name].' }
  };
  var dName = $('#dName'), dThreat = $('#dThreat'), dStatus = $('#dStatus');
  var dText = $('#dText'), dHint = $('#dHint'), threatFill = $('#threatFill');
  var typeTimer = null;
  function typewrite(raw) {
    clearInterval(typeTimer);
    var withMarks = raw.replace(/\[REDACTED:([^\]]+)\]/g, '\u0001$1\u0002');
    var plain = withMarks.replace(/[\u0001\u0002]/g, '');
    var marks = [];
    var idx = 0, out = '', i = 0;
    while (i < withMarks.length) {
      if (withMarks[i] === '\u0001') {
        var end = withMarks.indexOf('\u0002', i);
        marks.push({ at: out.length, len: end - i - 1 });
        i = end + 1;
      } else { out += withMarks[i]; i++; }
    }
    var shown = 0;
    dText.innerHTML = '';
    typeTimer = setInterval(function () {
      shown += 3;
      var slice = out.slice(0, shown);
      var html = slice.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      marks.forEach(function (m) {
        if (shown > m.at) {
          var seg = slice.slice(m.at, m.at + m.len);
          var esc = seg.replace(/&/g, '&amp;').replace(/</g, '&lt;');
          html = html.slice(0, m.at) + '<span class="redact" tabindex="0" title="Declassified on hover">' + esc + '</span>' + html.slice(m.at + esc.length);
        }
      });
      dText.innerHTML = html + '<span class="caret">▌</span>';
      if (shown >= out.length) {
        clearInterval(typeTimer);
        dText.innerHTML = html.replace('<span class="caret">▌</span>', '');
        dHint.textContent = 'TRANSMISSION COMPLETE — HOVER REDACTIONS TO DECLASSIFY';
      }
    }, reduced ? 1 : 14);
  }
  function setDossier(key) {
    var d = DOSSIERS[key]; if (!d) return;
    $$('.term-tab').forEach(function (t) {
      var on = t.dataset.dossier === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    dName.textContent = d.name; dThreat.textContent = d.threat; dStatus.textContent = d.status;
    threatFill.style.width = '0%';
    requestAnimationFrame(function () { threatFill.style.width = d.pct + '%'; });
    dHint.textContent = 'DECRYPTING DOSSIER…';
    typewrite(d.text);
  }
  $$('.term-tab').forEach(function (t) {
    t.addEventListener('click', function () { setDossier(t.dataset.dossier); });
  });
  var termIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { setDossier('reed'); termIO.disconnect(); }
    });
  }, { threshold: 0.25 });
  var termEl = $('.terminal');
  if (termEl) termIO.observe(termEl);
})();

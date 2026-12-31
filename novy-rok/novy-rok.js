/* The New Year page speaks the language of the e-mail that led here (?lang=), Slovak otherwise.
   The three films stand in a ring: the one in the middle plays, the other two wait at the sides. Drag, arrows, arrow
   keys or a click on a side film turn the ring. Without this script the films stand next to each other with plain controls. */
(function () {
  document.documentElement.classList.add('js');       // before the first paint, the rest once the page is there
  var T = {
    "cs": [
      "Všechno nejlepší do roku 2027",
      "Tři krátká videa o předsevzetí, které si mnozí z nás přenášejí z roku na rok. Videa jsou ve slovenštině.",
      "Sledovat @bytyp6 na Instagramu",
      "Ilustrační vizualizace",
      "Rodina",
      "V dětském pokoji u rodičů",
      "Spolubydlící"
    ],
    "en": [
      "All the best for 2027",
      "Three short videos about a resolution many of us carry over from year to year. The videos are in Slovak.",
      "Follow @bytyp6 on Instagram",
      "Illustrative visualisation",
      "A family",
      "Still at the parents’ place",
      "Flatmates"
    ],
    "de": [
      "Alles Gute für 2027",
      "Drei kurze Videos über einen Vorsatz, den viele von uns von Jahr zu Jahr mitnehmen. Die Videos sind auf Slowakisch.",
      "@bytyp6 auf Instagram folgen",
      "Illustrative Visualisierung",
      "Eine Familie",
      "Noch bei den Eltern",
      "Mitbewohner"
    ],
    "uk": [
      "Усього найкращого у 2027 році",
      "Три короткі відео про обіцянку, яку багато хто з нас переносить із року в рік. Відео словацькою мовою.",
      "Стежити за @bytyp6 в Instagram",
      "Ілюстративна візуалізація",
      "Родина",
      "Ще у батьків",
      "Співмешканці"
    ]
  };
  var UI = {"sk": ["Prehrať", "Vybrať", "Predchádzajúce video", "Ďalšie video"], "cs": ["Přehrát", "Vybrat", "Předchozí video", "Další video"], "en": ["Play", "Choose", "Previous video", "Next video"], "de": ["Abspielen", "Auswählen", "Vorheriges Video", "Nächstes Video"], "uk": ["Відтворити", "Вибрати", "Попереднє відео", "Наступне відео"]};

  document.addEventListener('DOMContentLoaded', function () {
    var lang = new URLSearchParams(location.search).get('lang');
    if (T[lang]) {
      document.documentElement.lang = lang;
      document.title = 'P6 · ' + T[lang][0];
      document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = T[lang][Number(el.dataset.t)]; });
    } else lang = 'sk';
    var ui = UI[lang];

    var stage = document.querySelector('main'), name = document.getElementById('name');
    var prev = document.getElementById('prev'), next = document.getElementById('next');
    prev.setAttribute('aria-label', ui[2]); next.setAttribute('aria-label', ui[3]);
    var glow = document.querySelectorAll('.glow img');
    var cards = Array.prototype.map.call(document.querySelectorAll('figure'), function (el) {
      return { el: el, video: el.querySelector('video'), hit: el.querySelector('.hit'), shade: el.querySelector('.shade'), play: el.querySelector('.play'), title: el.querySelector('figcaption').textContent };
    });
    var n = cards.length, still = matchMedia('(prefers-reduced-motion: reduce)');
    var pos = 0, goal = 0, speed = 0, spread = still.matches ? 1 : 0, last = 0, frame = 0, active = -1, shown = -1;
    var mod = function (i) { return ((i % n) + n) % n; };

    function draw() {
      var width = cards[0].el.offsetWidth, step = Math.min(width * 1.02, Math.max(width * .8, innerWidth * .2));
      cards.forEach(function (c, i) {
        var d = mod(i - pos + n / 2) - n / 2, far = Math.abs(d);           // -1.5 to 1.5, 0 is the middle
        var out = far > 1 ? Math.max(0, 1 - (far - 1) * 2) : 1;            // on the way round the back a card fades
        c.el.style.transform = 'translateX(' + (d * step * spread) + 'px) translateZ(' + (-150 * far) + 'px) rotateY(' + (-22 * d * spread) + 'deg)';
        c.el.style.zIndex = String(100 - Math.round(far * 20));
        c.el.style.opacity = String(out);
        c.shade.style.opacity = String(Math.min(.45, far * .45));
        c.play.style.opacity = String(Math.max(0, 1 - far * 2.5));
        glow[i].style.opacity = String(Math.max(0, 1 - far));
      });
      var near = mod(Math.round(pos));
      if (near !== shown) { shown = near; name.textContent = cards[near].title; }
      name.style.opacity = String(Math.max(0, 1 - 2.2 * Math.abs(pos - Math.round(pos))));
    }

    function tick(now) {
      var dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
      if (!drag || !drag.moved) {                                           // a spring without a bounce, it takes over the speed of the hand
        speed += (150 * (goal - pos) - 24.5 * speed) * dt; pos += speed * dt;
      }
      spread += (1 - spread) * Math.min(1, dt * 6);
      var done = !drag && Math.abs(goal - pos) < .0005 && Math.abs(speed) < .005 && spread > .999;
      if (done) { pos = goal; speed = 0; spread = 1; }
      draw();
      frame = done ? 0 : requestAnimationFrame(tick);
    }
    function run() {
      if (still.matches && !drag) { pos = goal; speed = 0; spread = 1; draw(); return; }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }

    function stop(c) { c.video.pause(); c.video.controls = false; c.el.classList.remove('playing'); }
    function choose(to) {
      goal = to;
      var i = mod(to);
      if (i !== active) {
        active = i;
        cards.forEach(function (c, k) {
          if (k !== i) stop(c);
          c.el.classList.toggle('on', k === i);
          c.hit.setAttribute('aria-label', ui[k === i ? 0 : 1] + ': ' + c.title);
        });
      }
      run();
    }
    function start(c) {
      c.el.classList.add('playing'); c.video.controls = true;
      var p = c.video.play();
      if (p) p.catch(function () { if (c.video.paused) stop(c); });
      c.video.focus({ preventScroll: true });
    }

    var drag = null, dragged = false;
    stage.addEventListener('pointerdown', function (e) {
      dragged = false;
      if (e.button || !e.isPrimary) return;
      var playing = e.target.closest('.playing');                           // the player's own controls at its lower edge stay the player's
      if (playing && e.clientY > playing.getBoundingClientRect().bottom - 90) return;
      drag = { id: e.pointerId, x: e.clientX, from: pos, at: goal, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
    });
    addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, unit = cards[0].el.offsetWidth;
      if (!drag.moved) {
        if (Math.abs(dx) < 8) return;
        drag.moved = dragged = true; drag.x = e.clientX; drag.from = pos; dx = 0; speed = 0;
        stage.classList.add('drag'); run();
      }
      var dt = Math.max(1, e.timeStamp - drag.lastT);
      drag.v = .6 * drag.v + .4 * (-(e.clientX - drag.lastX) / unit / dt * 1000);
      drag.lastX = e.clientX; drag.lastT = e.timeStamp;
      pos = drag.from - Math.max(-1.2, Math.min(1.2, dx / unit));
    });
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      stage.classList.remove('drag');
      if (!d.moved) return;
      speed = e.timeStamp - d.lastT > 80 ? 0 : Math.max(-6, Math.min(6, d.v));
      var to = Math.round(pos + speed * .18);
      choose(Math.max(d.at - 1, Math.min(d.at + 1, to)));                   // one swipe, one film
    }
    addEventListener('pointerup', release); addEventListener('pointercancel', release);
    stage.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    cards.forEach(function (c, i) {
      c.hit.addEventListener('click', function () {
        if (i === active) return start(c);
        var d = mod(i - goal); choose(goal + (d > n / 2 ? d - n : d));
      });
      c.video.controls = false;
      c.video.addEventListener('ended', function () { stop(c); c.video.load(); });   // back to the cover
    });
    prev.addEventListener('click', function () { choose(goal - 1); });
    next.addEventListener('click', function () { choose(goal + 1); });
    addEventListener('keydown', function (e) {
      if (e.target.tagName === 'VIDEO' || e.altKey || e.ctrlKey || e.metaKey) return;   // in the player the arrows seek
      if (e.key === 'ArrowLeft') choose(goal - 1); else if (e.key === 'ArrowRight') choose(goal + 1);
    });
    addEventListener('resize', draw);
    choose(0); draw();
  });
})();

(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  /* Menu mobile */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  function closeMenu() {
    header.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = !header.classList.contains('is-open');
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.site-header nav a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* Mode nuit / jour */
  var themeBtn = document.querySelector('.theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Activer le mode jour' : 'Activer le mode nuit');
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#121418' : '#faf8f4');
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* Ombre de l'en-tête au défilement */
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Filtre des projets + affichage progressif */
  var LIMIT = 6;
  var buttons = document.querySelectorAll('.filter');
  var projects = Array.prototype.slice.call(document.querySelectorAll('.project'));
  var more = document.getElementById('more-projects');
  var current = 'all';
  var expanded = false;

  buttons.forEach(function (b) {
    var f = b.dataset.filter;
    var n = f === 'all' ? projects.length : projects.filter(function (p) { return p.dataset.cat === f; }).length;
    var c = b.querySelector('.count');
    if (c) c.textContent = n;
  });

  function render() {
    var shown = 0;
    var matching = 0;
    projects.forEach(function (p) {
      var match = current === 'all' || p.dataset.cat === current;
      if (match) matching++;
      var visible = match && (expanded || current !== 'all' || shown < LIMIT);
      if (visible) shown++;
      p.hidden = !visible;
      if (visible) p.classList.add('is-visible');
    });
    if (more) {
      more.hidden = current !== 'all' || matching <= LIMIT;
      more.textContent = expanded ? 'Afficher moins de projets' : 'Afficher les ' + matching + ' projets';
      more.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      current = button.dataset.filter;
      buttons.forEach(function (b) {
        var active = b === button;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      render();
    });
  });

  if (more) {
    more.addEventListener('click', function () {
      var wasExpanded = expanded;
      expanded = !expanded;
      render();
      if (wasExpanded) document.getElementById('projets').scrollIntoView();
    });
  }
  render();

  /* Apparition au défilement */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Lien actif dans la navigation */
  var links = {};
  document.querySelectorAll('.site-header nav a[href^="#"]').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = links[e.target.id];
        if (!a || !e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.remove('is-current'); });
        a.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* Lecteur de l'extrait TTS */
  document.querySelectorAll('[data-player]').forEach(function (card) {
    var audio = card.querySelector('audio');
    var btn = card.querySelector('.play');
    var seek = card.querySelector('.wave-seek');
    var bars = card.querySelectorAll('.wave span');
    var cur = card.querySelector('[data-current]');
    var dur = card.querySelector('[data-duration]');
    if (!audio || !btn) return;
    function fmt(t) {
      t = Math.max(0, Math.floor(t || 0));
      return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    }
    function paint() {
      var d = audio.duration || Number(seek.max) || 1;
      var ratio = audio.currentTime / d;
      var lit = Math.round(ratio * bars.length);
      bars.forEach(function (b, i) { b.classList.toggle('is-played', i < lit); });
      cur.textContent = fmt(audio.currentTime);
      seek.value = audio.currentTime;
    }
    function setPlaying(on) {
      card.classList.toggle('is-playing', on);
      btn.setAttribute('aria-label', on ? "Mettre l'extrait en pause" : "Écouter l'extrait généré");
    }
    btn.addEventListener('click', function () {
      if (audio.paused) {
        document.querySelectorAll('audio').forEach(function (a) { if (a !== audio) a.pause(); });
        audio.play();
      } else {
        audio.pause();
      }
    });
    audio.addEventListener('play', function () { setPlaying(true); });
    audio.addEventListener('pause', function () { setPlaying(false); });
    audio.addEventListener('ended', function () { setPlaying(false); audio.currentTime = 0; paint(); });
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('loadedmetadata', function () {
      seek.max = audio.duration;
      dur.textContent = fmt(audio.duration);
    });
    seek.addEventListener('input', function () {
      audio.currentTime = Number(seek.value);
      paint();
    });
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

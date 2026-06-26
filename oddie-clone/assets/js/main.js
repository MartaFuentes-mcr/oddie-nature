/* ODDIE NATURE - replica interactions
   sticky nav + scroll-progress, pinned hero (LIVE longer / THRIVE more),
   reveal-on-scroll, stat count-up, before/after slider, FAQ, smooth anchors.
   Respects prefers-reduced-motion. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var smallScreen = window.matchMedia('(max-width: 980px)');
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  var nav = document.getElementById('nav');
  var progress = document.getElementById('scrollProgress');

  function onScrollChrome() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) { nav.classList.toggle('is-stuck', y > 40); }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? clamp(y / max, 0, 1) : 0;
      progress.style.transform = 'scaleX(' + ratio + ')';
    }
  }

  var heroPin = document.getElementById('heroPin');
  var heroBottle = document.getElementById('heroBottle');
  var words = Array.prototype.slice.call(document.querySelectorAll('#heroWords .hero__word'));

  function heroEnabled() {
    return heroPin && !reduceMotion && !smallScreen.matches;
  }

  function setWord(idx) {
    for (var i = 0; i < words.length; i++) {
      var on = i === idx;
      words[i].classList.toggle('is-active', on);
      words[i].setAttribute('aria-hidden', on ? 'false' : 'true');
    }
  }

  function updateHero() {
    if (!heroEnabled()) { return; }
    var top = heroPin.offsetTop;
    var travel = heroPin.offsetHeight - window.innerHeight;
    var p = travel > 0 ? clamp((window.scrollY - top) / travel, 0, 1) : 0;
    setWord(p < 0.5 ? 0 : 1);
    if (heroBottle) {
      var rise = -46 * (p - 0.5);
      if (heroBottle.classList.contains('is-3d')) {
        heroBottle.style.transform = 'translateY(' + rise.toFixed(1) + 'px)';
      } else {
        var scale = 1 + 0.12 * Math.sin(p * Math.PI);
        var rot = 10 * (p - 0.5);
        heroBottle.style.transform = 'translateY(' + rise.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
      }
      window.__heroProgress = p;
    }
  }

  function resetHeroInline() {
    if (heroBottle) { heroBottle.style.transform = ''; }
    setWord(0);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) { return; }
    ticking = true;
    requestAnimationFrame(function () {
      onScrollChrome();
      updateHero();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (!heroEnabled()) { resetHeroInline(); }
    onScroll();
  });
  if (!heroEnabled()) { resetHeroInline(); }
  onScrollChrome();
  updateHero();

  function animateCount(strong) {
    if (strong.getAttribute('data-done')) { return; }
    strong.setAttribute('data-done', '1');
    var num = strong.querySelector('.stat__num') || strong;
    var target = parseFloat(strong.getAttribute('data-count'));
    var dec = parseInt(strong.getAttribute('data-dec') || '0', 10);
    var prefix = strong.getAttribute('data-prefix') || '';
    if (reduceMotion) {
      num.textContent = prefix + target.toFixed(dec);
      return;
    }
    var startTime = performance.now();
    var duration = 1100;
    function tick(now) {
      var t = clamp((now - startTime) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      num.textContent = prefix + (target * eased).toFixed(dec);
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        num.textContent = prefix + target.toFixed(dec);
      }
    }
    requestAnimationFrame(tick);
  }

  function runCountUp(el) {
    var list = el.hasAttribute('data-count') ? [el] : Array.prototype.slice.call(el.querySelectorAll('[data-count]'));
    for (var i = 0; i < list.length; i++) { animateCount(list[i]); }
  }

  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    for (var r = 0; r < revealEls.length; r++) {
      revealEls[r].classList.add('is-in');
      runCountUp(revealEls[r]);
    }
  } else {
    var io = new IntersectionObserver(function (entries) {
      for (var k = 0; k < entries.length; k++) {
        var e = entries[k];
        if (!e.isIntersecting) { continue; }
        var el = e.target;
        var sibs = Array.prototype.slice.call(el.parentNode.children);
        var idx = sibs.indexOf(el);
        el.style.transitionDelay = Math.min(idx * 60, 320) + 'ms';
        el.classList.add('is-in');
        runCountUp(el);
        io.unobserve(el);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    for (var m = 0; m < revealEls.length; m++) { io.observe(revealEls[m]); }
  }

  var ba = document.getElementById('ba');
  if (ba) {
    var before = document.getElementById('baBefore');
    var handle = document.getElementById('baHandle');
    var dragging = false;

    function setPos(pct) {
      pct = clamp(pct, 0, 100);
      before.style.width = pct + '%';
      handle.style.left = pct + '%';
      handle.setAttribute('aria-valuenow', Math.round(pct));
    }
    function fromX(clientX) {
      var rect = ba.getBoundingClientRect();
      setPos(((clientX - rect.left) / rect.width) * 100);
    }
    function startDrag(ev) { dragging = true; moveDrag(ev); }
    function endDrag() { dragging = false; }
    function moveDrag(ev) {
      if (!dragging) { return; }
      var x = ev.touches ? ev.touches[0].clientX : ev.clientX;
      fromX(x);
      if (ev.cancelable) { ev.preventDefault(); }
    }

    ba.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', moveDrag);
    window.addEventListener('mouseup', endDrag);
    ba.addEventListener('touchstart', startDrag, { passive: true });
    window.addEventListener('touchmove', moveDrag, { passive: false });
    window.addEventListener('touchend', endDrag);

    handle.setAttribute('tabindex', '0');
    handle.setAttribute('role', 'slider');
    handle.setAttribute('aria-label', 'Compare before and after');
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', '100');
    handle.setAttribute('aria-valuenow', '50');
    handle.addEventListener('keydown', function (ev) {
      var cur = parseFloat(handle.style.left) || 50;
      if (ev.key === 'ArrowLeft') { setPos(cur - 4); ev.preventDefault(); }
      if (ev.key === 'ArrowRight') { setPos(cur + 4); ev.preventDefault(); }
    });
  }

  var opts = Array.prototype.slice.call(document.querySelectorAll('.formula-opt'));
  for (var o = 0; o < opts.length; o++) {
    opts[o].addEventListener('click', function () {
      for (var j = 0; j < opts.length; j++) {
        opts[j].classList.remove('is-active');
        opts[j].setAttribute('aria-pressed', 'false');
      }
      this.classList.add('is-active');
      this.setAttribute('aria-pressed', 'true');
    });
  }

  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq__item'));
  for (var f = 0; f < faqItems.length; f++) {
    faqItems[f].addEventListener('toggle', function () {
      if (!this.open) { return; }
      for (var q = 0; q < faqItems.length; q++) {
        if (faqItems[q] !== this) { faqItems[q].open = false; }
      }
    });
  }

  var anchors = Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]'));
  for (var a = 0; a < anchors.length; a++) {
    anchors[a].addEventListener('click', function (ev) {
      var id = this.getAttribute('href');
      if (id.length < 2) { return; }
      var target = document.querySelector(id);
      if (!target) { return; }
      ev.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
})();

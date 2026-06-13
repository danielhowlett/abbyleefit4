/* abbyleefit — shared site behavior */
(function () {
  'use strict';

  // Mark JS active before first paint (sync script at end of body) so reveal
  // base-hidden styles apply without a flash.
  document.documentElement.classList.add('has-js');

  /* ---- mobile drawer ---- */
  function initDrawer() {
    var burger = document.querySelector('[data-burger]');
    var drawer = document.querySelector('[data-drawer]');
    if (!burger || !drawer) return;
    var close = drawer.querySelector('[data-drawer-close]');
    function open() { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function shut() { drawer.classList.remove('open'); document.body.style.overflow = ''; }
    burger.addEventListener('click', open);
    if (close) close.addEventListener('click', shut);
    drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', shut); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  }

  /* ---- FAQ accordion ---- */
  function initFaq() {
    document.querySelectorAll('.faq-item').forEach(function (item) {
      var q = item.querySelector('.faq-q');
      var a = item.querySelector('.faq-a');
      if (!q || !a) return;
      q.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        // close siblings within same accordion
        var parent = item.parentElement;
        parent.querySelectorAll('.faq-item.open').forEach(function (other) {
          if (other !== item) { other.classList.remove('open'); other.querySelector('.faq-a').style.height = '0px'; }
        });
        if (isOpen) { item.classList.remove('open'); a.style.height = '0px'; }
        else { item.classList.add('open'); a.style.height = a.firstElementChild.offsetHeight + 'px'; }
      });
    });
  }

  /* ---- reveal on scroll (staggered, capture-safe) ---- */
  function initReveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    function show(e) { e.classList.add('in'); }
    if (!els.length) return;
    // auto-stagger: delay by index within parent group
    var groups = new Map();
    els.forEach(function (e) {
      if (e.style.getPropertyValue('--rd')) return;
      var p = e.parentElement; var i = groups.get(p) || 0;
      e.style.setProperty('--rd', Math.min(i * 90, 360) + 'ms');
      groups.set(p, i + 1);
    });
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    function sweep() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      els.forEach(function (e) {
        if (e.classList.contains('in')) return;
        var r = e.getBoundingClientRect();
        if (r.top < vh * 0.9) show(e);
      });
    }
    els.forEach(function (e) { io.observe(e); });
    sweep(); // reveal above-the-fold synchronously (no blank hero on capture)
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('resize', sweep);
    // Last-resort safety: never leave content invisible in offscreen/headless renders
    setTimeout(function () { els.forEach(show); }, 1600);
  }

  /* ---- scroll progress bar ---- */
  function initProgress() {
    var bar = document.createElement('div');
    bar.className = 'scroll-prog';
    document.body.appendChild(bar);
    function upd() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = p + '%';
    }
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ---- parallax ---- */
  function initParallax() {
    var els = document.querySelectorAll('[data-parallax]');
    if (!els.length) return;
    var ticking = false;
    function frame() {
      var vh = window.innerHeight;
      els.forEach(function (e) {
        var speed = parseFloat(e.getAttribute('data-parallax')) || 12;
        var r = e.getBoundingClientRect();
        var center = r.top + r.height / 2;
        var prog = (center - vh / 2) / vh; // -1..1 across viewport
        e.style.transform = 'translate3d(0,' + (prog * -speed).toFixed(1) + 'px,0)';
      });
      ticking = false;
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();
  }

  /* ---- count-up stats ---- */
  function initCounters() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    function run(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var dur = 1400, start = performance.now();
      function step(now) {
        var t = Math.min((now - start) / dur, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        var val = target % 1 === 0 ? Math.round(target * eased) : (target * eased).toFixed(1);
        el.textContent = val + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.5 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { if (e.textContent.trim() === '' || e.textContent === '0') run(e); }); }, 1600);
  }

  /* ---- magnetic buttons ---- */
  function initMagnetic() {
    if (matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.25 + 'px,' + y * 0.35 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---- horizontal rail (drag / wheel / buttons) ---- */
  function initRails() {
    document.querySelectorAll('[data-rail]').forEach(function (rail) {
      var prev = document.querySelector('[data-rail-prev="' + rail.dataset.rail + '"]');
      var next = document.querySelector('[data-rail-next="' + rail.dataset.rail + '"]');
      function step() {
        var card = rail.querySelector('.rail-card');
        return card ? card.offsetWidth + 26 : 360;
      }
      function updateBtns() {
        var max = rail.scrollWidth - rail.clientWidth - 2;
        if (prev) prev.disabled = rail.scrollLeft <= 2;
        if (next) next.disabled = rail.scrollLeft >= max;
      }
      if (prev) prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
      if (next) next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
      rail.addEventListener('scroll', updateBtns, { passive: true });
      // wheel -> horizontal
      rail.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { rail.scrollLeft += e.deltaY; e.preventDefault(); }
      }, { passive: false });
      // pointer drag
      var down = false, startX = 0, startScroll = 0, moved = 0;
      rail.addEventListener('pointerdown', function (e) {
        down = true; moved = 0; startX = e.clientX; startScroll = rail.scrollLeft;
        rail.setPointerCapture(e.pointerId);
      });
      rail.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - startX; moved = Math.abs(dx);
        if (moved > 4) rail.classList.add('dragging');
        rail.scrollLeft = startScroll - dx;
      });
      function end() { down = false; rail.classList.remove('dragging'); }
      rail.addEventListener('pointerup', end);
      rail.addEventListener('pointercancel', end);
      updateBtns();
      window.addEventListener('resize', updateBtns);
    });
  }

  /* ---- chip groups (single-select) ---- */
  function initChips() {
    document.querySelectorAll('[data-chip-group]').forEach(function (group) {
      var hidden = group.parentElement.querySelector('input[type="hidden"]');
      group.querySelectorAll('.chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          group.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
          chip.classList.add('active');
          if (hidden) hidden.value = chip.dataset.value || chip.textContent.trim();
        });
      });
    });
  }

  /* ---- toast ---- */
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 600); }, 3400);
  }
  window.alfToast = toast;

  /* ---- form validation ---- */
  function initForms() {
    document.querySelectorAll('form[data-validate]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        form.querySelectorAll('[data-required]').forEach(function (input) {
          var field = input.closest('.field');
          var val = (input.value || '').trim();
          var valid = !!val;
          if (input.type === 'email') valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val);
          if (field) field.classList.toggle('invalid', !valid);
          if (!valid) ok = false;
        });
        if (ok) {
          form.reset();
          form.querySelectorAll('.chip.active').forEach(function (c) { c.classList.remove('active'); });
          toast('Inquiry sent — Abby will be in touch soon ✦');
        } else {
          var first = form.querySelector('.field.invalid');
          if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      });
      form.querySelectorAll('[data-required]').forEach(function (input) {
        input.addEventListener('input', function () {
          var field = input.closest('.field');
          if (field && field.classList.contains('invalid')) field.classList.remove('invalid');
        });
      });
    });
  }

  /* ---- fake add-to-cart counter ---- */
  function initCart() {
    var count = 0;
    document.querySelectorAll('[data-buy]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        count++;
        document.querySelectorAll('.cart-dot').forEach(function (d) { d.style.setProperty('--c', count); d.dataset.count = count; });
        document.querySelectorAll('.cart-dot').forEach(function (d) {
          d.style.position = 'relative';
        });
        updateCartDots(count);
        toast(btn.dataset.buy + ' added to cart');
      });
    });
  }
  function updateCartDots(n) {
    var style = document.getElementById('cart-style') || (function () {
      var s = document.createElement('style'); s.id = 'cart-style'; document.head.appendChild(s); return s;
    })();
    style.textContent = '.cart-dot::after{content:"' + n + '";}';
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDrawer(); initFaq(); initReveal(); initChips(); initForms(); initCart();
    initProgress(); initParallax(); initCounters(); initMagnetic(); initRails();
  });
})();

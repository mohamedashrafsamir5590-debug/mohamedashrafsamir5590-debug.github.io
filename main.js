/* ==========================================================================
   التفاعل: ترويسة عند التمرير، شريط الموبايل، ظهور العناصر، وتحديد القسم الحالي
   لا يعتمد على أي مكتبة خارجية.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 1. الترويسة: خلفية بعد التمرير ---- */
  var head = document.getElementById('head');
  var bar = document.getElementById('mobileBar');
  var lastState = false;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var stuck = y > 12;
    if (stuck !== lastState) {
      head.classList.toggle('is-stuck', stuck);
      lastState = stuck;
    }
    if (bar) bar.classList.toggle('is-shown', y > 520);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- 2. ظهور العناصر عند دخولها الشاشة ---- */
  var items = document.querySelectorAll('.reveal, .rule');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- 3. الأكورديون: عنصر واحد مفتوح في كل مرة ---- */
  var details = Array.prototype.slice.call(document.querySelectorAll('.svc'));
  details.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      details.forEach(function (other) {
        if (other !== d && other.open) other.open = false;
      });
    });
  });

  /* ---- 4. تحديد القسم الحالي في القائمة ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = links.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---- 4b. شبكة أمان: لا يبقى أي عنصر مخفيًا لو تعطل المراقب ---- */
  setTimeout(function () {
    document.querySelectorAll('.reveal:not(.in), .rule:not(.in)').forEach(function (el) {
      el.classList.add('in');
    });
  }, 1800);

  /* ---- 5. فتح أول بند من الخدمة افتراضيًا ---- */
  if (details.length && window.innerWidth >= 0) {
    // يُترك مفتوحًا ليرى الزائر عمق الخدمة دون نقر
    details[0].open = true;
  }
})();

/* zamok·vrn — interactions: nav, tear-off strips, service photo preview,
   zigzag edges, reveal entrances, mailto forms */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile nav ---------- */
  var burger = document.getElementById('navBurger');
  var nav = document.getElementById('siteNav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  /* ---------- zigzag torn edges ---------- */
  var TEETH = 60, W = 1200, H = 14, T = W / TEETH;
  document.querySelectorAll('.zig[data-zig]').forEach(function (el) {
    var up = el.getAttribute('data-zig') === 'up';
    var d = up ? 'M0 ' + H : 'M0 0';
    for (var x = 0; x < W; x += T) {
      if (up) d += ' L' + (x + T / 2) + ' 0 L' + (x + T) + ' ' + H;
      else d += ' L' + (x + T / 2) + ' ' + H + ' L' + (x + T) + ' 0';
    }
    d += up ? ' L' + W + ' ' + H + ' L' + W + ' 0 L0 0 Z' : ' L' + W + ' ' + H + ' L0 ' + H + ' Z';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + d + '" fill="' + (el.getAttribute('data-fill') || '#f2ead6') + '"/></svg>';
  });

  /* ---------- tear-off strips ---------- */
  var stripsNote = document.querySelector('.strips-note');
  var noteDefault = stripsNote ? stripsNote.textContent : '';
  document.querySelectorAll('.strip').forEach(function (strip) {
    strip.addEventListener('click', function (e) {
      if (strip.classList.contains('torn')) return;
      e.preventDefault();
      var num = strip.getAttribute('data-copy') || strip.textContent.trim();
      strip.classList.add('torn');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(num).catch(function () { fallbackCopy(num); });
      } else {
        fallbackCopy(num);
      }
      if (stripsNote) {
        stripsNote.innerHTML = 'Полоска оторвана — номер <a href="tel:+79610311690" style="color:inherit;border-bottom:2px solid currentColor;">+7 961 031-16-90</a> скопирован, можно звонить.';
      }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(ta);
  }

  /* ---------- services: photograph preview ---------- */
  var svcPhoto = document.getElementById('svcPhoto');
  var svcCap = document.getElementById('svcPhotoCap');
  var rows = document.querySelectorAll('.svc-row');
  if (svcPhoto && rows.length) {
    var swap = function (row) {
      rows.forEach(function (r) { r.classList.toggle('active', r === row); });
      svcPhoto.src = row.getAttribute('data-img');
      if (svcCap) svcCap.textContent = row.getAttribute('data-cap') || '';
    };
    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { swap(row); });
      row.addEventListener('focus', function () { swap(row); });
    });
    // touch: tapping a row still navigates; thumbnails are shown inline by CSS
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- mailto forms ---------- */
  function wireForm(formId, statusId, subjectPrefix) {
    var form = document.getElementById(formId);
    var status = document.getElementById(statusId);
    if (!form) return;
    form.addEventListener('submit', function (e) {
      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim();
      var phone = (data.get('phone') || '').toString().trim();
      var service = (data.get('service') || '').toString().trim();
      if (!phone) { e.preventDefault(); if (status) status.textContent = 'Укажите номер телефона — без него не перезвоним.'; return; }
      var body = 'Имя: ' + (name || '—') + '\nТелефон: ' + phone + '\nУслуга: ' + service + '\n\n— заявка с сайта zamok·vrn';
      var mailto = 'mailto:rusproductionshow@gmail.com?subject=' + encodeURIComponent(subjectPrefix + service) + '&body=' + encodeURIComponent(body);
      e.preventDefault();
      if (status) status.textContent = 'Открываем почтовый клиент — письмо уже заполнено.';
      window.location.href = mailto;
    });
  }
  wireForm('callbackForm', 'cbStatus', 'Заявка на звонок: ');
  wireForm('contactForm', 'ctStatus', 'Заявка с сайта: ');
})();

/* zamok·vrn — interactions: nav, reveal entrances, price picker, mailto forms */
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

  /* ---------- price picker ---------- */
  var picker = document.getElementById('pricePicker');
  var out = document.getElementById('pickerOut');
  if (picker && out) {
    picker.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      picker.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === btn); });
      out.innerHTML = btn.getAttribute('data-price') + '<small>' + btn.getAttribute('data-note') + '</small>';
    });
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

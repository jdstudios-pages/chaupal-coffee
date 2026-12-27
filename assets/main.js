(function () {
  'use strict';

  /* ---- header state ---- */
  var head = document.querySelector('.site-head');
  var onScroll = function () {
    if (!head) return;
    head.classList.toggle('is-stuck', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- mobile menu ---- */
  var btn = document.querySelector('.menu-btn');
  var panel = document.querySelector('.nav-panel');
  var setMenu = function (open) {
    document.body.classList.toggle('menu-open', open);
    document.body.classList.toggle('is-locked', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
  };
  if (btn) {
    btn.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('menu-open'));
    });
  }
  if (panel) {
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---- reveal on scroll ---- */
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- opening hours (Asia/Kolkata) ---- */
  /* 0 Sun, 1 Mon ... 6 Sat. Closed Tuesdays. */
  var HOURS = {
    0: [8, 22], 1: [7.5, 21], 2: null, 3: [7.5, 21],
    4: [7.5, 21], 5: [7.5, 21], 6: [8, 22]
  };
  var fmt = function (h) {
    var hr = Math.floor(h), min = Math.round((h - hr) * 60);
    var suffix = hr >= 12 ? 'pm' : 'am';
    var h12 = hr % 12 === 0 ? 12 : hr % 12;
    return h12 + (min ? ':' + String(min).padStart(2, '0') : '') + ' ' + suffix;
  };
  var nowIST = function () {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    var get = function (t) {
      var p = parts.find(function (x) { return x.type === t; });
      return p ? p.value : '';
    };
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      day: days[get('weekday')],
      hour: parseInt(get('hour'), 10) + parseInt(get('minute'), 10) / 60
    };
  };
  var stamp = nowIST();
  var today = HOURS[stamp.day];
  var open = !!(today && stamp.hour >= today[0] && stamp.hour < today[1]);

  document.querySelectorAll('[data-open-status]').forEach(function (el) {
    el.dataset.open = String(open);
    if (open) {
      el.textContent = 'Open now · till ' + fmt(today[1]);
    } else if (stamp.day === 2) {
      el.textContent = 'Closed today · roasting day';
    } else {
      var next = HOURS[(stamp.day + 1) % 7];
      el.textContent = 'Closed now · opens ' + (next ? fmt(next[0]) + ' tomorrow' : 'soon');
    }
  });

  var rows = document.querySelectorAll('.hours tr[data-day]');
  rows.forEach(function (row) {
    row.classList.toggle('is-today', Number(row.dataset.day) === stamp.day);
  });

  /* ---- contact form -> mail client ---- */
  var form = document.querySelector('form[data-mailto]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim();
      var email = (data.get('email') || '').toString().trim();
      var message = (data.get('message') || '').toString().trim();
      var subject = encodeURIComponent('Website enquiry — ' + (name || 'hello'));
      var body = encodeURIComponent(
        message + '\n\n—\n' + name + (email ? '\n' + email : '')
      );
      window.location.href = 'mailto:hello@chaupalcoffee.in?subject=' + subject + '&body=' + body;
      var note = form.querySelector('.form-note');
      if (note) note.textContent = 'This is a concept demo — the form does not send.';
    });
  }

  /* ---- year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

/* ---------- concept demo: forms do not send ---------- */
document.addEventListener('submit', function (e) {
  var form = e.target;
  if (!form || form.tagName !== 'FORM') return;
  e.preventDefault();
  e.stopImmediatePropagation();
  var note = form.querySelector('.concept-note');
  if (!note) {
    note = document.createElement('div');
    note.className = 'concept-note';
    note.setAttribute('role', 'status');
    note.innerHTML = '<strong>This is a concept demo.</strong> The form is not connected and nothing is sent. ' +
      'If you want a site like this for your business, <a href="https://jdstudios-pages.github.io/" target="_blank" rel="noopener">talk to JD Studios &#8599;</a>.';
    form.appendChild(note);
  }
  note.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}, true);

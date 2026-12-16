(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. STICKY HEADER SCROLL STATE & DARK DROPDOWNS ---------- */
  var headerShell = document.getElementById('v3-header') || document.querySelector('.v3-header-shell');
  var dropdownItems = Array.prototype.slice.call(document.querySelectorAll('.v3-nav-item[data-dropdown]'));

  function closeAllDropdowns(exceptItem) {
    dropdownItems.forEach(function (item) {
      if (item === exceptItem) return;
      item.classList.remove('is-open');
      var link = item.querySelector('.v3-nav-link');
      if (link) link.setAttribute('aria-expanded', 'false');
    });
  }

  dropdownItems.forEach(function (item) {
    var link = item.querySelector('.v3-nav-link');
    item.addEventListener('mouseenter', function () {
      closeAllDropdowns(item);
      item.classList.add('is-open');
      if (link) link.setAttribute('aria-expanded', 'true');
    });
    item.addEventListener('mouseleave', function () {
      item.classList.remove('is-open');
      if (link) link.setAttribute('aria-expanded', 'false');
    });
    item.addEventListener('focusin', function () {
      closeAllDropdowns(item);
      item.classList.add('is-open');
      if (link) link.setAttribute('aria-expanded', 'true');
    });
    item.addEventListener('focusout', function (e) {
      if (!item.contains(e.relatedTarget)) {
        item.classList.remove('is-open');
        if (link) link.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('click', function (e) {
    if (headerShell && !headerShell.contains(e.target)) {
      closeAllDropdowns(null);
    }
  });

  /* ---------- 2. MOBILE SLIDE-OVER DRAWER ---------- */
  var drawerBtn = document.getElementById('v3-drawer-toggle');
  var drawerClose = document.getElementById('v3-drawer-close');
  var drawer = document.getElementById('v3-drawer');
  var backdrop = document.getElementById('v3-drawer-backdrop');

  function setDrawer(open) {
    if (!drawer || !drawerBtn) return;
    drawer.classList.toggle('is-open', open);
    if (backdrop) backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    drawerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (drawerBtn) {
    drawerBtn.addEventListener('click', function () {
      setDrawer(!drawer.classList.contains('is-open'));
    });
  }
  if (drawerClose) {
    drawerClose.addEventListener('click', function () { setDrawer(false); });
  }
  if (backdrop) {
    backdrop.addEventListener('click', function () { setDrawer(false); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAllDropdowns(null);
      if (drawer && drawer.classList.contains('is-open')) {
        setDrawer(false);
      }
    }
  });

  /* ---------- 4. INTERACTIVE DAY 1 / DAY 2 AGENDA TABS + FILTERS ---------- */
  var dayTabs = Array.prototype.slice.call(document.querySelectorAll('[data-day-tab]'));
  var dayPanels = Array.prototype.slice.call(document.querySelectorAll('[data-day-panel]'));
  var agendaFilterState = { format: 'all', pillar: 'all', query: '' };

  function applyAgendaFilters() {
    if (!dayPanels.length) return;
    var q = agendaFilterState.query.trim().toLowerCase();
    dayPanels.forEach(function (panel) {
      var rows = Array.prototype.slice.call(panel.querySelectorAll('[data-session-row]'));
      var visibleCount = 0;
      rows.forEach(function (row) {
        var fmt = (row.getAttribute('data-format') || '').toLowerCase();
        var pil = (row.getAttribute('data-pillar') || '').toLowerCase();
        var txt = (row.textContent || '').toLowerCase();

        var matchFmt = agendaFilterState.format === 'all' || fmt === agendaFilterState.format;
        var matchPil = agendaFilterState.pillar === 'all' || pil.indexOf(agendaFilterState.pillar) !== -1 || pil === 'all';
        var matchQ = !q || txt.indexOf(q) !== -1;

        var show = matchFmt && matchPil && matchQ;
        row.hidden = !show;
        if (show) visibleCount++;
      });

      var emptyEl = panel.querySelector('[data-agenda-empty]');
      if (emptyEl) {
        emptyEl.hidden = visibleCount > 0;
      }
    });
  }

  function activateDay(dayKey, updateHash) {
    if (!dayTabs.length || !dayPanels.length) return;
    var normalized = (dayKey === 'day2' || dayKey === 'day-2') ? 'day-2' : 'day-1';
    dayTabs.forEach(function (btn) {
      var selected = btn.getAttribute('data-day-tab') === normalized;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    dayPanels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-day-panel') !== normalized;
    });
    Array.prototype.slice.call(document.querySelectorAll('.v3-subbar-link')).forEach(function (sub) {
      var href = sub.getAttribute('href') || '';
      if (href.indexOf('#day-') !== -1) {
        sub.classList.toggle('is-active', href.indexOf('#' + normalized) !== -1);
      }
    });
    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + normalized);
    }
    applyAgendaFilters();
  }

  dayTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () {
      activateDay(tab.getAttribute('data-day-tab'), true);
    });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var next = e.key === 'ArrowRight' ? (idx + 1) % dayTabs.length : (idx - 1 + dayTabs.length) % dayTabs.length;
        dayTabs[next].focus();
        activateDay(dayTabs[next].getAttribute('data-day-tab'), true);
      }
    });
  });

  function syncDayFromHash() {
    var h = (window.location.hash || '').toLowerCase();
    if (h === '#day-2' || h === '#day2') {
      activateDay('day-2', false);
    } else if (h === '#day-1' || h === '#day1') {
      activateDay('day-1', false);
    }
  }
  syncDayFromHash();
  window.addEventListener('hashchange', syncDayFromHash);

  Array.prototype.slice.call(document.querySelectorAll('[data-filter-format]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      agendaFilterState.format = btn.getAttribute('data-filter-format');
      document.querySelectorAll('[data-filter-format]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      applyAgendaFilters();
    });
  });

  Array.prototype.slice.call(document.querySelectorAll('[data-filter-pillar]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      agendaFilterState.pillar = btn.getAttribute('data-filter-pillar');
      document.querySelectorAll('[data-filter-pillar]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      applyAgendaFilters();
    });
  });

  var agendaSearch = document.getElementById('v3-agenda-search');
  if (agendaSearch) {
    agendaSearch.addEventListener('input', function () {
      agendaFilterState.query = agendaSearch.value || '';
      applyAgendaFilters();
    });
  }

  /* ---------- 5. SPEAKERS FILTER CHIPS & SEARCH ---------- */
  var speakerGrid = document.getElementById('v3-speakers-grid');
  var speakerSearch = document.getElementById('v3-speaker-search');
  var speakerEmpty = document.getElementById('v3-speakers-empty');
  var speakerFilterState = { category: 'all', query: '' };

  function applySpeakerFilters() {
    if (!speakerGrid) return;
    var cards = Array.prototype.slice.call(speakerGrid.querySelectorAll('[data-speaker-card]'));
    var q = speakerFilterState.query.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var cat = (card.getAttribute('data-category') || '').toLowerCase();
      var txt = (card.textContent || '').toLowerCase();
      var matchCat = speakerFilterState.category === 'all' || cat === speakerFilterState.category;
      var matchQ = !q || txt.indexOf(q) !== -1;
      var show = matchCat && matchQ;
      card.hidden = !show;
      if (show) visible++;
    });
    if (speakerEmpty) {
      speakerEmpty.hidden = visible > 0;
    }
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-speaker-filter]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      speakerFilterState.category = btn.getAttribute('data-speaker-filter');
      document.querySelectorAll('[data-speaker-filter]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      applySpeakerFilters();
    });
  });

  if (speakerSearch) {
    speakerSearch.addEventListener('input', function () {
      speakerFilterState.query = speakerSearch.value || '';
      applySpeakerFilters();
    });
  }

  /* ---------- 6. MEDIA KIT CLICK-TO-COPY BUTTONS ---------- */
  Array.prototype.slice.call(document.querySelectorAll('[data-copy-target]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-copy-target');
      var targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      var text = (targetEl.innerText || targetEl.textContent || '').trim();
      var origLabel = btn.getAttribute('data-copy-label') || btn.textContent;
      function markCopied() {
        btn.classList.add('is-copied');
        btn.textContent = 'Copied';
        window.setTimeout(function () {
          btn.classList.remove('is-copied');
          btn.textContent = origLabel;
        }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {
          fallbackCopy(text);
          markCopied();
        });
      } else {
        fallbackCopy(text);
        markCopied();
      }
    });
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(ta);
  }

  /* ---------- 7. MASTER FAQ ACCORDION ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.v3-faq-item'));
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.v3-faq-trigger');
    var ico = item.querySelector('.v3-faq-icon');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = item.getAttribute('data-open') === 'true';
      faqItems.forEach(function (other) {
        other.setAttribute('data-open', 'false');
        var ob = other.querySelector('.v3-faq-trigger');
        var oi = other.querySelector('.v3-faq-icon');
        if (ob) ob.setAttribute('aria-expanded', 'false');
        if (oi) oi.textContent = '+';
      });
      if (!isOpen) {
        item.setAttribute('data-open', 'true');
        btn.setAttribute('aria-expanded', 'true');
        if (ico) ico.innerHTML = '&minus;';
      }
    });
  });

  /* ---------- 8. YOUTUBE SERIES PROOF CLICK-TO-LOAD EMBED ---------- */
  var videoTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-yt-id]'));
  videoTriggers.forEach(function (el) {
    function loadVideo() {
      var vid = el.getAttribute('data-yt-id');
      if (!vid) return;
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(vid) + '?autoplay=1&rel=0';
      frame.title = 'World AI Show Series Video Proof';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      frame.allowFullscreen = true;
      el.parentNode.replaceChild(frame, el);
    }
    el.addEventListener('click', loadVideo);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        loadVideo();
      }
    });
  });

  /* ---------- 9. HUBSPOT PORTAL 2953901 ENQUIRY FORM HANDLER ---------- */
  var topicParam = null;
  if (window.URLSearchParams) {
    topicParam = new URLSearchParams(window.location.search).get('topic');
  }
  if (topicParam) {
    var topicSelect = document.querySelector('select[name="topic"]');
    if (topicSelect) {
      Array.prototype.slice.call(topicSelect.options).forEach(function (opt) {
        if (opt.value.toLowerCase() === topicParam.toLowerCase()) {
          topicSelect.value = opt.value;
        }
      });
    }
  }

  var enquiryForms = Array.prototype.slice.call(document.querySelectorAll('[data-hubspot-form]'));
  enquiryForms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = form.querySelector('.v3-form-status');
      var formScope = form.getAttribute('data-form-title') || 'Dubai 2027 Enquiry';
      var thankYou = form.getAttribute('data-thank-you') || 'Thank you. We will be in touch shortly.';
      var fd = new FormData(form);
      var lines = ['Enquiry Type: ' + formScope, 'HubSpot Portal: 2953901 (na1)'];
      fd.forEach(function (val, key) {
        if (String(val).trim()) {
          lines.push(key + ': ' + val);
        }
      });
      var mailtoHref = 'mailto:vinay@worldaishow.com?subject=' + encodeURIComponent(formScope + ' — World AI Show Sovereign AI & Cloud Dubai 2027') + '&body=' + encodeURIComponent(lines.join('\n'));

      if (statusEl) {
        statusEl.innerHTML = '<strong>' + thankYou + '</strong> <a href="' + mailtoHref + '" style="color:#33B1BD;text-decoration:underline;font-weight:700;margin-left:8px;">Send copy via email &#8599;</a>';
        statusEl.classList.add('is-visible');
      }
      form.reset();
    });
  });

  /* ---------- 10. HEADER SCROLL STATE, BACK TO TOP & SCROLL REVEAL ---------- */
  var topBtn = document.getElementById('v3-top-btn');
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (headerShell) {
      headerShell.classList.toggle('is-scrolled', y > 24);
    }
    if (topBtn) {
      topBtn.classList.toggle('is-visible', y > 240);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  var reveals = Array.prototype.slice.call(document.querySelectorAll('.v3-reveal'));
  function revealNearViewport() {
    var thresholdY = (window.innerHeight || 900) + 280;
    reveals.forEach(function (el) {
      if (el.classList.contains('in-view')) return;
      var rect = el.getBoundingClientRect();
      if (rect.top <= thresholdY) {
        el.classList.remove('is-pending');
        el.classList.add('in-view');
      }
    });
  }

  if ('IntersectionObserver' in window && !reducedMotion) {
    var vh = window.innerHeight || 900;
    reveals.forEach(function (el) {
      if (el.getBoundingClientRect().top > vh + 120) {
        el.classList.add('is-pending');
      } else {
        el.classList.add('in-view');
      }
    });
    var obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '220px 0px 220px 0px' });
    reveals.forEach(function (el) {
      if (el.classList.contains('is-pending')) obs.observe(el);
    });
    window.addEventListener('scroll', revealNearViewport, { passive: true });
  } else {
    reveals.forEach(function (el) { el.classList.add('in-view'); });
  }
})();

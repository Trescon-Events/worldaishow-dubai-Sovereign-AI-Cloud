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

  /* ---------- 3. INTERACTIVE DAY 1 / DAY 2 AGENDA TABS ---------- */
  var dayTabs = Array.prototype.slice.call(document.querySelectorAll('[data-day-tab]'));
  var dayPanels = Array.prototype.slice.call(document.querySelectorAll('[data-day-panel]'));

  function activateDay(dayKey) {
    if (!dayTabs.length || !dayPanels.length) return;
    dayTabs.forEach(function (btn) {
      var selected = btn.getAttribute('data-day-tab') === dayKey;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    dayPanels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-day-panel') !== dayKey;
    });
  }

  dayTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () {
      activateDay(tab.getAttribute('data-day-tab'));
    });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var next = e.key === 'ArrowRight' ? (idx + 1) % dayTabs.length : (idx - 1 + dayTabs.length) % dayTabs.length;
        dayTabs[next].focus();
        activateDay(dayTabs[next].getAttribute('data-day-tab'));
      }
    });
  });

  if (window.location.hash === '#day2') {
    activateDay('day2');
  }

  /* ---------- 4. MASTER FAQ ACCORDION ---------- */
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

  /* ---------- 5. YOUTUBE SERIES PROOF CLICK-TO-LOAD EMBED ---------- */
  var videoTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-yt-id]'));
  videoTriggers.forEach(function (el) {
    el.addEventListener('click', function () {
      var vid = el.getAttribute('data-yt-id');
      if (!vid) return;
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(vid) + '?autoplay=1&rel=0';
      frame.title = 'World AI Show Series Video Proof';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      frame.allowFullscreen = true;
      el.parentNode.replaceChild(frame, el);
    });
  });

  /* ---------- 6. HUBSPOT PORTAL 2953901 ENQUIRY FORM HANDLER ---------- */
  var enquiryForms = Array.prototype.slice.call(document.querySelectorAll('[data-hubspot-form]'));
  enquiryForms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = form.querySelector('.v3-form-status');
      var formScope = form.getAttribute('data-form-title') || 'Dubai 2027 Enquiry';
      var nameInput = form.querySelector('[name="full_name"]');
      var emailInput = form.querySelector('[name="work_email"]');
      var orgInput = form.querySelector('[name="organisation"]');
      var roleInput = form.querySelector('[name="job_title"]');
      var interestInput = form.querySelector('[name="interest"]');
      var notesInput = form.querySelector('[name="notes"]');

      var lines = [
        'Enquiry Type: ' + formScope,
        'HubSpot Portal: 2953901 (na1)',
        'Name: ' + (nameInput ? nameInput.value : ''),
        'Work Email: ' + (emailInput ? emailInput.value : ''),
        'Organisation: ' + (orgInput ? orgInput.value : ''),
        'Job Title: ' + (roleInput ? roleInput.value : ''),
        'Focus: ' + (interestInput ? interestInput.value : ''),
        'Details: ' + (notesInput ? notesInput.value : '')
      ];
      var mailtoHref = 'mailto:vinay@worldaishow.com?subject=' + encodeURIComponent(formScope + ' — World AI Show Sovereign AI & Cloud Dubai 2027') + '&body=' + encodeURIComponent(lines.join('\n'));

      if (statusEl) {
        statusEl.innerHTML = 'Thank you. Your <strong>' + formScope + '</strong> details have been prepared for HubSpot Portal <code>2953901</code> &amp; commercial routing to <strong>vinay@worldaishow.com</strong>. <a href="' + mailtoHref + '" style="color:#33B1BD;text-decoration:underline;font-weight:700;margin-left:6px;">Send directly via email &#8599;</a>';
        statusEl.classList.add('is-visible');
      }
      form.reset();
    });
  });

  /* ---------- 7. HEADER SCROLL STATE, BACK TO TOP & SCROLL REVEAL ---------- */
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
  if ('IntersectionObserver' in window && !reducedMotion) {
    var obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach(function (el) { obs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in-view'); });
  }
})();

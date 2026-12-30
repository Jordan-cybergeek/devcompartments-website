/* DevCompartments — site interactions */
(function () {
  'use strict';

  /* Sticky header state */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile menu */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobile-menu');
  if (toggle && menu) {
    var setMenu = function (open) {
      toggle.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      document.body.classList.toggle('no-scroll', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () {
      setMenu(!menu.classList.contains('open'));
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1020 && menu.classList.contains('open')) setMenu(false);
    });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* Work filters (work.html) */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var workCards = document.querySelectorAll('.work-card[data-category]');
  if (filterBtns.length && workCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        workCards.forEach(function (card) {
          var show = cat === 'all' || card.getAttribute('data-category') === cat;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  /* Contact form — sends the message straight to the DevCompartments inbox (Web3Forms) */
  var form = document.getElementById('contact-form');
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var interest = form.querySelector('#interest');
    var plan = params.get('plan');
    var allowed = ['free', 'starter', 'business', 'growth', 'other'];
    if (interest && plan && allowed.indexOf(plan) !== -1) interest.value = plan;

    var status = document.getElementById('form-status');
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.innerHTML : '';
    var accessKeyInput = form.querySelector('input[name="access_key"]');
    var errorText = 'Sorry, your message could not be sent. Please email info@devcompartments.co.za or WhatsApp +27 65 353 6220.';

    var showStatus = function (text, isError) {
      if (!status) return;
      status.textContent = text;
      status.classList.add('show');
      status.classList.toggle('error', !!isError);
    };

    var resetButton = function () {
      if (!submitBtn) return;
      submitBtn.disabled = false;
      submitBtn.innerHTML = submitLabel;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var accessKey = accessKeyInput ? String(accessKeyInput.value || '').trim() : '';
      if (!accessKey) { showStatus(errorText, true); return; }

      var data = new FormData(form);
      var name = String(data.get('name') || '').trim();
      var business = String(data.get('business') || '').trim();
      var email = String(data.get('email') || '').trim();
      var phone = String(data.get('phone') || '').trim();
      var message = String(data.get('message') || '').trim();
      var interestText = interest && interest.selectedOptions[0] ? interest.selectedOptions[0].text : '';

      var payload = {
        access_key: accessKey,
        from_name: 'DevCompartments website',
        subject: 'Website enquiry — ' + (business || name || 'New enquiry'),
        name: name,
        business: business || '—',
        email: email,
        phone: phone || '—',
        interest: interestText,
        message: message || 'I would like to find out more about getting my business online.',
        botcheck: String(data.get('botcheck') || '')
      };

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json(); })
        .then(function (result) {
          if (result && result.success) {
            form.reset();
            if (interest && plan && allowed.indexOf(plan) !== -1) interest.value = plan;
            if (accessKeyInput) accessKeyInput.value = accessKey;
            showStatus('Thank you. Your message has been sent and we will reply within one business day.', false);
          } else {
            showStatus(errorText, true);
          }
          resetButton();
        })
        .catch(function () {
          showStatus(errorText, true);
          resetButton();
        });
    });
  }

  /* Hero device parallax (fine pointer, motion allowed) */
  var scene = document.querySelector('.scene');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (scene && !reduceMotion && finePointer) {
    var sceneRect = null;
    var setParallax = function (x, y) {
      scene.style.setProperty('--px', x.toFixed(3));
      scene.style.setProperty('--py', y.toFixed(3));
    };
    scene.addEventListener('pointermove', function (e) {
      if (!sceneRect) sceneRect = scene.getBoundingClientRect();
      var rx = (e.clientX - sceneRect.left) / sceneRect.width - 0.5;
      var ry = (e.clientY - sceneRect.top) / sceneRect.height - 0.5;
      setParallax(rx * -1.8, ry * -1.4);
    });
    scene.addEventListener('pointerleave', function () { setParallax(0, 0); });
    window.addEventListener('scroll', function () { sceneRect = null; }, { passive: true });
    window.addEventListener('resize', function () { sceneRect = null; });
  }

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

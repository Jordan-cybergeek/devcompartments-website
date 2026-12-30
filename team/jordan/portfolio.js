(() => {
  'use strict';
  const root = document.querySelector('.jp');
  if (!root) return;
  const revealItems = root.querySelectorAll('.jp-reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('jp-enhanced');
    const reveal = new IntersectionObserver((entries, observer) => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
    }), { threshold: .07, rootMargin: '0px 0px 35px 0px' });
    revealItems.forEach(el => reveal.observe(el));
  }
  const demos = {
    property: { address:'haven.demo', title:'Haven interactive real estate concept', guide:'Try filtering by property type, price range, and saving a listing.' },
    coffee: { address:'grounded.demo', title:'Grounded interactive café concept', guide:'Browse menu categories, add an item to your basket, and try the demo checkout.' },
    fitness: { address:'pulse.demo', title:'Pulse interactive fitness studio concept', guide:'Filter classes by day, pick a session, and try the simulated booking.' }
  };
  const tabs = [...root.querySelectorAll('[data-demo]')];
  const frame = root.querySelector('#jp-demo-frame');
  const panel = root.querySelector('#jp-demo-panel');
  const open = root.querySelector('#jp-open-demo');
  const address = root.querySelector('#jp-demo-address');
  const guide = root.querySelector('#jp-demo-guide');
  function selectDemo(id, focus) {
    const data = demos[id];
    if (!data) return;
    tabs.forEach(tab => {
      const active = tab.dataset.demo === id;
      tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
      if (active) { panel.setAttribute('aria-labelledby',tab.id); if (focus) tab.focus(); }
    });
    const url = 'demos/index.html?demo='+id;
    if (frame.getAttribute('src') !== url) frame.src = url;
    frame.title = data.title; open.href = url; address.textContent = data.address; guide.textContent = data.guide;
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => selectDemo(tab.dataset.demo,false));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index+1)%tabs.length;
      else if (event.key === 'ArrowLeft') next = (index-1+tabs.length)%tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length-1;
      if (next !== undefined) { event.preventDefault(); selectDemo(tabs[next].dataset.demo,true); }
    });
  });
  const stage = root.querySelector('#jp-demo-stage');
  const devices = [...root.querySelectorAll('[data-device]')];
  devices.forEach(btn => btn.addEventListener('click', () => {
    const mode = btn.dataset.device;
    stage.classList.toggle('mobile',mode==='mobile');
    devices.forEach(item => {const active = item===btn; item.classList.toggle('active',active); item.setAttribute('aria-pressed', String(active));});
  }));
})();/* Personal enquiry form and photography lightbox. */
(() => {
  'use strict';
  const root = document.querySelector('.jp');
  if (!root) return;
  const form = root.querySelector('#jp-enquiry-form');
  const service = root.querySelector('#jp-service');
  root.querySelectorAll('[data-service-choice]').forEach(link => {
    link.addEventListener('click', () => {
      if (service) service.value = link.dataset.serviceChoice;
    });
  });
  const dialog = root.querySelector('#jp-photo-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    const image = dialog.querySelector('#jp-lightbox-image');
    const title = dialog.querySelector('#jp-lightbox-title');
    let trigger;
    root.querySelectorAll('[data-photo]').forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();
        trigger = link;
        image.src = link.getAttribute('href');
        image.alt = link.querySelector('img')?.alt || link.dataset.photo;
        title.textContent = link.dataset.photo;
        dialog.showModal();
        dialog.querySelector('.jp-lightbox-close').focus();
      });
    });
    dialog.querySelector('.jp-lightbox-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => trigger?.focus());
  }
  if (!form) return;
  const status = form.querySelector('#jp-form-status');
  const submit = form.querySelector('button[type="submit"]');
  const initial = submit.innerHTML;
  function show(message, type) { status.textContent = message; status.dataset.state = type; }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity() || submit.disabled) return;
    const data = new FormData(form);
    if (data.get('botcheck')) { show('Please refresh the page and try again.', 'error'); return; }
    const payload = Object.fromEntries(data.entries());
    payload.subject = 'Personal enquiry - Jordan portfolio | ' + payload.service;
    payload.replyto = String(payload.email || '').trim();
    payload.name = String(payload.name || '').trim();
    payload.message = String(payload.message || '').trim();
    if (!payload.name || !payload.message || !payload.service) { show('Please complete all required fields.', 'error'); return; }
    submit.disabled = true;
    submit.textContent = 'Sending enquiry...';
    show('Sending your message. Please wait.', 'pending');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('Email service did not accept the message');
      form.reset();
      show('Thank you! Your enquiry was sent to Jordan.', 'success');
    } catch (_) {
      show('Your enquiry could not be sent. Your details are still here. Please try again or email me directly.', 'error');
    } finally {
      clearTimeout(timeout);
      submit.disabled = false;
      submit.innerHTML = initial;
    }
  });
})();

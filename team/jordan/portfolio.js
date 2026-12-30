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
})();
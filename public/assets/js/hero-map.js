// Home hero: draws the market map (accounts, expert voices, links to engaged buyers).
// Seeded, so the map looks the same on every load.
(function () {
  const map = document.getElementById('market-map');
  if (!map) return;
  const svg = map.querySelector('svg');
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Placeholder faces (free Pexels stock photos), not real Splendid experts. No names or company logos.
  const voices = [
    { x: 140, y: 140, img: 'voice-1.jpg' },
    { x: 440, y: 110, img: 'voice-2.jpg' },
    { x: 300, y: 285, img: 'voice-3.jpg' },
    { x: 130, y: 410, img: 'voice-4.jpg' },
    { x: 470, y: 395, img: 'voice-5.jpg' },
  ];
  let s = 11;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const accts = [];
  let guard = 0;
  while (accts.length < 44 && guard++ < 5000) {
    const a = { x: 30 + r() * 540, y: 30 + r() * 490 };
    if (voices.some(v => Math.hypot(v.x - a.x, (v.y + 18) - a.y) < 72)) continue;
    if (accts.some(b => Math.hypot(b.x - a.x, b.y - a.y) < 30)) continue;
    accts.push(a);
  }
  const g = document.createElementNS(NS, 'g');
  svg.appendChild(g);
  let i = 0;
  accts.forEach(a => {
    const near = voices.map(v => [Math.hypot(v.x - a.x, v.y - a.y), v]).sort((p, q) => p[0] - q[0])[0];
    a.hot = near[0] < 175 && r() > .4;
    if (!a.hot) return;
    const mx = (a.x + near[1].x) / 2 + (r() - .5) * 40, my = (a.y + near[1].y) / 2 + (r() - .5) * 40;
    const d = `M${near[1].x},${near[1].y} Q${mx},${my} ${a.x},${a.y}`;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('class', 'link');
    g.appendChild(p);
    if (!reduce && i++ % 4 === 0) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', 2.2); c.setAttribute('class', 'pulse');
      const m = document.createElementNS(NS, 'animateMotion');
      m.setAttribute('dur', (6 + r() * 4).toFixed(1) + 's');
      m.setAttribute('repeatCount', 'indefinite');
      m.setAttribute('path', d);
      m.setAttribute('begin', (r() * 3).toFixed(1) + 's');
      c.appendChild(m);
      g.appendChild(c);
    }
  });
  accts.forEach(a => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', a.x); c.setAttribute('cy', a.y);
    c.setAttribute('r', a.hot ? 6 : 5);
    c.setAttribute('class', 'acct' + (a.hot ? ' hot' : ''));
    svg.appendChild(c);
  });
  voices.forEach((v, k) => {
    const d = document.createElement('div');
    d.className = 'mm-voice';
    d.style.setProperty('--d', k);
    d.style.left = (v.x / 6) + '%';
    d.style.top = (v.y / 5.52) + '%';
    d.innerHTML = `<div class="ph"><img class="face" src="/assets/img/experts/${v.img}" alt=""></div>`;
    map.appendChild(d);
  });
})();

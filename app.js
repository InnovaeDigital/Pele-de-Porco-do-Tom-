// Scroll Reveal Direcional
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
);
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Seleção Pedido vs Revenda
let kind = 'pedido';
function selectKind(value) {
  kind = value;
  document.querySelectorAll('[data-kind]').forEach((b) => {
    const active = b.dataset.kind === value;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  const storeWrap = document.querySelector('#store-wrap');
  if (storeWrap) storeWrap.hidden = value !== 'revenda';
}

document.querySelectorAll('[data-kind]').forEach((b) => {
  b.addEventListener('click', () => selectKind(b.dataset.kind));
});

const resellBtn = document.querySelector('#resell');
if (resellBtn) {
  resellBtn.addEventListener('click', () => selectKind('revenda'));
}

document.querySelectorAll('[data-preset]').forEach((link) => {
  link.addEventListener('click', () => {
    selectKind(link.dataset.preset);
  });
});

// Envio direto para WhatsApp
const orderForm = document.querySelector('#order-form');
if (orderForm) {
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.querySelector('#name').value.trim();
    const store = document.querySelector('#store').value.trim();
    const details = document.querySelector('#details').value.trim();

    const message =
      `Olá! ${name ? 'Meu nome é ' + name + '. ' : ''}` +
      `${
        kind === 'revenda'
          ? 'Quero uma cotação para vender Pele de Porco do Tomé no meu comércio.'
          : 'Quero fazer um pedido de Pele de Porco do Tomé.'
      }` +
      `${kind === 'revenda' && store ? '
Comércio: ' + store : ''}` +
      `${details ? '
' + details : ''}`;

    window.open(
      'https://wa.me/5561985214030?text=' + encodeURIComponent(message),
      '_blank',
      'noopener,noreferrer'
    );
  });
}

// Mascote Interativo com frases dinâmicas
const mascotPhrases = [
  'Opa! Bora de petisco crocante? ✦',
  'Abriu, provou, crocou! Chama no Zap! ↗',
  'Tem comércio? Coloca Tomé no balcão! ★',
  'Sequinha, temperada e irresistível! ✦'
];
let phraseIdx = 0;
let bubbleTimer = null;

const helloBtn = document.querySelector('.hello');
if (helloBtn) {
  helloBtn.addEventListener('click', () => {
    const pig = document.querySelector('.mascot');
    const bubble = document.querySelector('.bubble');
    if (!pig || !bubble) return;

    bubble.textContent = mascotPhrases[phraseIdx % mascotPhrases.length];
    phraseIdx += 1;

    pig.classList.remove('party');
    void pig.offsetWidth;
    pig.classList.add('party');
    bubble.classList.add('show');

    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 3200);
  });
}

// Barra de progresso no scroll
window.addEventListener(
  'scroll',
  () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const bar = document.querySelector('.progress');
    if (bar) {
      bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }
  },
  { passive: true }
);

// Parallax suave na arte do Hero (Desktop)
const heroParallax = document.querySelector('#hero-parallax');
if (heroParallax && window.matchMedia('(pointer: fine)').matches) {
  heroParallax.addEventListener('mousemove', (e) => {
    const rect = heroParallax.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    heroParallax.querySelectorAll('[data-depth]').forEach((el) => {
      const depth = Number(el.dataset.depth || 12);
      el.style.transform = `translate3d(${(nx * depth).toFixed(1)}px, ${(ny * depth).toFixed(1)}px, 0)`;
    });
  });

  heroParallax.addEventListener('mouseleave', () => {
    heroParallax.querySelectorAll('[data-depth]').forEach((el) => {
      el.style.transform = '';
    });
  });
}

// Partículas douradas sutis no fundo do site
(function initAmbientParticles() {
  const canvas = document.getElementById('crunch-ambient');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const count = window.innerWidth < 768 ? 18 : 34;
  const dots = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1.2,
    vy: -(Math.random() * 0.45 + 0.15),
    vx: (Math.random() - 0.5) * 0.3,
    alpha: Math.random() * 0.32 + 0.08,
    gold: Math.random() > 0.35
  }));

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -12) {
        d.y = canvas.height + 12;
        d.x = Math.random() * canvas.width;
      }
      if (d.x < -12) d.x = canvas.width + 12;
      if (d.x > canvas.width + 12) d.x = -12;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.gold
        ? `rgba(243, 174, 67, ${d.alpha})`
        : `rgba(190, 67, 23, ${d.alpha * 0.85})`;
      ctx.fill();
    }
    requestAnimationFrame(loop);
  }
  loop();
})();

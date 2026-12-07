document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.querySelector('.progress');
  function updateProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  const helloBtn = document.querySelector('.hello');
  const bubble = document.querySelector('.bubble');
  const mascot = document.querySelector('.mascot');
  const greetings = [
    'Opa! Bora de petisco? ✦',
    'Crocância garantida em cada pacote! ✦',
    'Vai uma gelada pra acompanhar? ✦',
    'Chama no Zap que o Tomé separa o seu! ✦'
  ];
  let greetingIndex = 0;
  let bubbleTimer = null;

  if (helloBtn && bubble) {
    helloBtn.addEventListener('click', () => {
      bubble.textContent = greetings[greetingIndex % greetings.length];
      greetingIndex += 1;
      bubble.classList.add('show');

      if (mascot) {
        mascot.classList.remove('party');
        void mascot.offsetWidth;
        mascot.classList.add('party');
      }

      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => {
        bubble.classList.remove('show');
      }, 3600);
    });
  }

  let kind = 'pedido';
  const kindTabs = document.querySelectorAll('.tabs button[data-kind]');
  const storeWrap = document.querySelector('#store-wrap');
  const storeInput = document.querySelector('#store');
  const resellBtn = document.querySelector('#resell');

  function setOrderKind(newKind) {
    kind = newKind === 'revenda' ? 'revenda' : 'pedido';
    kindTabs.forEach((btn) => {
      const active = btn.dataset.kind === kind;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (storeWrap) {
      storeWrap.hidden = kind !== 'revenda';
    }
    if (storeInput && kind !== 'revenda') {
      storeInput.value = '';
    }
  }

  kindTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      setOrderKind(btn.dataset.kind);
    });
  });

  if (resellBtn) {
    resellBtn.addEventListener('click', () => {
      setOrderKind('revenda');
      setTimeout(() => {
        if (storeInput) storeInput.focus();
      }, 350);
    });
  }

  const orderForm = document.querySelector('#order-form');
  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.querySelector('#name')?.value || '').trim();
      const store = (document.querySelector('#store')?.value || '').trim();
      const details = (document.querySelector('#details')?.value || '').trim();

      const message =
        `Olá! ${name ? 'Meu nome é ' + name + '. ' : ''}` +
        (kind === 'revenda'
          ? 'Quero uma cotação para vender Pele de Porco do Tomé no meu comércio.'
          : 'Quero fazer um pedido de Pele de Porco do Tomé.') +
        (kind === 'revenda' && store ? '\nComércio: ' + store : '') +
        (details ? '\n' + details : '');

      window.open(
        'https://wa.me/5561985214030?text=' + encodeURIComponent(message),
        '_blank',
        'noopener,noreferrer'
      );
    });
  }
});

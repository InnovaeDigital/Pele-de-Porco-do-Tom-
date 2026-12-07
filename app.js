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

  const itemsContainer = document.querySelector('#customer-items-list');
  const addItemBtn = document.querySelector('#btn-add-customer-item');
  let customerItemSeq = 0;

  function createCustomerItemRow(defaultWeight = '50g', defaultQty = '10') {
    customerItemSeq += 1;
    const id = customerItemSeq;
    const row = document.createElement('div');
    row.className = 'customer-item-row';
    row.dataset.itemId = String(id);

    const qtyOptions = [1, 2, 3, 5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100]
      .map((q) => `<option value="${q}" ${String(q) === String(defaultQty) ? 'selected' : ''}>${q} ${q === 1 ? 'pacote' : 'pacotes'}</option>`)
      .join('');

    row.innerHTML = `
      <select class="customer-item-qty" aria-label="Quantidade de pacotes">
        ${qtyOptions}
      </select>
      <select class="customer-item-weight" aria-label="Tamanho do pacote">
        <option value="50g" ${defaultWeight === '50g' ? 'selected' : ''}>50g</option>
        <option value="100g" ${defaultWeight === '100g' ? 'selected' : ''}>100g</option>
      </select>
      <button type="button" class="customer-remove-item-btn" data-remove-customer-item="${id}" title="Remover pacote">×</button>
    `;

    return row;
  }

  function syncCustomerRemoveButtons() {
    if (!itemsContainer) return;
    const rows = itemsContainer.querySelectorAll('.customer-item-row');
    rows.forEach((r) => {
      const btn = r.querySelector('.customer-remove-item-btn');
      if (btn) btn.hidden = rows.length <= 1;
    });
  }

  function addCustomerItemRow(defaultWeight = '50g', defaultQty = '10') {
    if (!itemsContainer) return;
    itemsContainer.appendChild(createCustomerItemRow(defaultWeight, defaultQty));
    syncCustomerRemoveButtons();
  }

  if (itemsContainer && itemsContainer.children.length === 0) {
    addCustomerItemRow('50g', '10');
  }

  if (addItemBtn && itemsContainer) {
    addItemBtn.addEventListener('click', () => {
      const usedWeights = [...itemsContainer.querySelectorAll('.customer-item-weight')].map((s) => s.value);
      const nextWeight = usedWeights.includes('50g') && !usedWeights.includes('100g') ? '100g' : '50g';
      addCustomerItemRow(nextWeight, '10');
    });
  }

  if (itemsContainer) {
    itemsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-remove-customer-item]');
      if (!btn) return;
      const row = btn.closest('.customer-item-row');
      if (row) {
        row.remove();
        syncCustomerRemoveButtons();
      }
    });
  }

  const orderForm = document.querySelector('#order-form');
  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.querySelector('#name')?.value || '').trim();
      const store = (document.querySelector('#store')?.value || '').trim();
      const details = (document.querySelector('#details')?.value || '').trim();

      const selectedItems = [...(itemsContainer?.querySelectorAll('.customer-item-row') || [])]
        .map((row) => {
          const qty = Number(row.querySelector('.customer-item-qty')?.value || 0);
          const weight = row.querySelector('.customer-item-weight')?.value || '50g';
          return qty > 0 ? `${qty} ${qty === 1 ? 'pacote' : 'pacotes'} de ${weight}` : '';
        })
        .filter(Boolean);

      const itemsSummary = selectedItems.length > 0 ? '\nItens escolhidos: ' + selectedItems.join(' + ') : '';

      const message =
        `Olá! ${name ? 'Meu nome é ' + name + '. ' : ''}` +
        (kind === 'revenda'
          ? 'Quero uma cotação para vender Pele de Porco do Tomé no meu comércio.'
          : 'Quero fazer um pedido de Pele de Porco do Tomé.') +
        (kind === 'revenda' && store ? '\nComércio: ' + store : '') +
        itemsSummary +
        (details ? '\nObservações: ' + details : '');

      window.open(
        'https://wa.me/5561985214030?text=' + encodeURIComponent(message),
        '_blank',
        'noopener,noreferrer'
      );
    });
  }
});

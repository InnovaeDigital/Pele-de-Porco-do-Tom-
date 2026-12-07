const STORAGE_CLIENTES = 'app_clientes_v1';
const STORAGE_VENDAS = 'app_vendas_v1';

let clientes = JSON.parse(localStorage.getItem(STORAGE_CLIENTES) || '[]');
let vendas = JSON.parse(localStorage.getItem(STORAGE_VENDAS) || '[]');

function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));

  document.getElementById(`tab-${tab}`).classList.add('active');
  document.getElementById(`panel-${tab}`).classList.add('active');
  renderSelectClientes();
}

function renderSelectClientes(selectedId = '') {
  const select = document.getElementById('select-cliente');
  select.innerHTML = '<option value="">Selecione um cliente...</option>';

  clientes.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.telefone ? `${c.nome} (${c.telefone})` : c.nome;
    if (c.id === selectedId) opt.selected = true;
    select.appendChild(opt);
  });
}

function renderClientes() {
  const container = document.getElementById('lista-clientes');
  if (!clientes.length) {
    container.innerHTML = '<div class="list-item"><small>Nenhum cliente cadastrado ainda.</small></div>';
    return;
  }
  container.innerHTML = clientes
    .map(c => `<div class="list-item"><strong>${c.nome}</strong><small>${c.telefone || 'Sem telefone'}</small></div>`)
    .join('');
}

function renderVendas() {
  const container = document.getElementById('lista-vendas');
  if (!vendas.length) {
    container.innerHTML = '<div class="list-item"><small>Nenhuma venda registrada.</small></div>';
    return;
  }
  container.innerHTML = vendas
    .slice()
    .reverse()
    .map(v => {
      const cliente = clientes.find(c => c.id === v.clienteId);
      const nomeCliente = cliente ? cliente.nome : 'Cliente removido';
      return `<div class="list-item"><strong>${nomeCliente} — R$ ${Number(v.valor).toFixed(2)}</strong><small>${v.descricao}</small></div>`;
    })
    .join('');
}

document.getElementById('form-cliente').addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = document.getElementById('nome-cliente').value.trim();
  const telefone = document.getElementById('telefone-cliente').value.trim();
  if (!nome) return;

  const novo = { id: Date.now().toString(), nome, telefone };
  clientes.push(novo);
  localStorage.setItem(STORAGE_CLIENTES, JSON.stringify(clientes));

  e.target.reset();
  renderClientes();
  renderSelectClientes(novo.id);

  const fb = document.getElementById('feedback-cliente');
  fb.textContent = 'Cliente salvo e liberado para seleção na venda.';
  setTimeout(() => { fb.textContent = ''; }, 2500);
});

document.getElementById('form-venda').addEventListener('submit', (e) => {
  e.preventDefault();
  const clienteId = document.getElementById('select-cliente').value;
  const descricao = document.getElementById('descricao-venda').value.trim();
  const valor = document.getElementById('valor-venda').value;

  if (!clienteId) return;

  vendas.push({ id: Date.now().toString(), clienteId, descricao, valor });
  localStorage.setItem(STORAGE_VENDAS, JSON.stringify(vendas));

  e.target.reset();
  renderVendas();

  const fb = document.getElementById('feedback-venda');
  fb.textContent = 'Venda registrada com sucesso!';
  setTimeout(() => { fb.textContent = ''; }, 2500);
});

renderSelectClientes();
renderClientes();
renderVendas();

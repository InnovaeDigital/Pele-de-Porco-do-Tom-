// Envio para WhatsApp
const orderForm = document.querySelector('#order-form');
if (orderForm) {
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.querySelector('#name').value.trim();
    const store = document.querySelector('#store').value.trim();
    const details = document.querySelector('#details').value.trim();
    const message = `Olá! ${name ? 'Meu nome é ' + name + '. ' : ''}${
      kind === 'revenda'
        ? 'Quero uma cotação para vender Pele de Porco do Tomé no meu comércio.'
        : 'Quero fazer um pedido de Pele de Porco do Tomé.'
    }${kind === 'revenda' && store ? '\nComércio: ' + store : ''}${details ? '\n' + details : ''}`;

    window.open(
      'https://wa.me/5561985214030?text=' + encodeURIComponent(message),
      '_blank',
      'noopener,noreferrer'
    );
  });
}
// Panza Pizzería — interacciones

// 1. Menú hamburguesa (celular)
const header = document.getElementById('header');
const toggle = header.querySelector('.menu-toggle');

toggle.addEventListener('click', () => {
  const abierto = header.classList.toggle('abierto');
  toggle.setAttribute('aria-expanded', abierto);
  toggle.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
});

// Cierra el menú al tocar un link
header.querySelectorAll('.nav a').forEach((link) => {
  link.addEventListener('click', () => {
    header.classList.remove('abierto');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
  });
});

// 2. Pestañas del menú (Pizzas / Café & pan) — solo en celular
const tabs = document.querySelectorAll('.tab');
const paneles = document.querySelectorAll('.menu-col');
const esCelular = window.matchMedia('(max-width: 760px)');

function mostrarPanel(id) {
  tabs.forEach((tab) => tab.setAttribute('aria-selected', tab.getAttribute('aria-controls') === id));
  paneles.forEach((panel) => {
    panel.hidden = esCelular.matches && panel.id !== id;
  });
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => mostrarPanel(tab.getAttribute('aria-controls')));
});

// En computadora se ven las dos columnas; en celular, solo la pestaña activa
function actualizarMenu() {
  const activa = document.querySelector('.tab[aria-selected="true"]');
  mostrarPanel(activa ? activa.getAttribute('aria-controls') : 'panel-pizzas');
}
esCelular.addEventListener('change', actualizarMenu);
actualizarMenu();

// 3. Año del footer
document.getElementById('anio').textContent = new Date().getFullYear();

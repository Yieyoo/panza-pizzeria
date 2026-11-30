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

// 2. Año del footer
document.getElementById('anio').textContent = new Date().getFullYear();

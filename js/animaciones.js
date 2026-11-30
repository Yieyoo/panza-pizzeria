/* =========================================================
   PANZA PIZZERÍA — animaciones
   GSAP 3.13 + ScrollTrigger + SplitText (CDN).
   main.js conserva la lógica del sitio (menú, pestañas, año).

   Reglas:
   - Solo se anima transform, opacity, clip-path y stroke-dashoffset.
   - Los estados ocultos iniciales viven en CSS bajo html.js.
   - gsap.matchMedia separa computadora / celular / movimiento reducido;
     al cambiar de condición todo se revierte y se vuelve a armar.
   ========================================================= */
(() => {
  const html = document.documentElement;
  const { gsap, ScrollTrigger, SplitText } = window;

  // Si GSAP no cargó, se muestra la página tal cual.
  if (!gsap || !ScrollTrigger || !SplitText) {
    html.classList.remove('js', 'con-intro');
    document.querySelector('.intro')?.remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  html.classList.add('motion-ready');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // "Escrito a mano": clip-path de izquierda a derecha, con margen para los rasgos de la letra script.
  const OCULTO = 'inset(-30% 100% -30% 0%)';
  const ESCRITO = 'inset(-30% -10% -30% 0%)';
  const unaVez = (trigger, start = 'top 80%') => ({ trigger, start, once: true });
  // Los loops se pausan fuera de pantalla.
  const enPantalla = (trigger) => ({ trigger, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' });

  function trazos(elementos) {
    elementos.forEach((el) => {
      let largo = 200;
      try { largo = el.getTotalLength() || largo; } catch (e) { /* elemento sin geometría */ }
      gsap.set(el, { strokeDasharray: largo, strokeDashoffset: largo });
    });
    return elementos;
  }

  /* ---------------------------------------------------------
     Preparación del DOM (una sola vez, no depende del tamaño)
     --------------------------------------------------------- */
  function prepararDOM() {
    // Botones rojos: texto duplicado para el efecto "roll" (el duplicado es aria-hidden).
    $$('.btn--rojo').forEach((btn) => {
      const texto = btn.textContent.trim();
      btn.innerHTML = `<span class="btn__mask"><span class="btn__roll"><span>${texto}</span><span aria-hidden="true">${texto}</span></span></span>`;
    });

    // Flecha que se mueve en hover ("Pedir por WhatsApp →", "Abrir en Maps →").
    $$('.dato a').forEach((link) => {
      if (/→\s*$/.test(link.textContent)) {
        link.innerHTML = `${link.textContent.replace(/\s*→\s*$/, '')} <span class="btn-arrow" aria-hidden="true">→</span>`;
      }
    });

    // El logo se parte en letras: el nombre accesible queda en el link.
    $('.logo').setAttribute('aria-label', 'Panza Pizzería · Café');

    // Palomitas hechas a mano en las señales.
    const lista = $('.senales ol');
    lista.classList.add('con-palomitas');
    $$('li', lista).forEach((li) => li.insertAdjacentHTML('beforeend',
      '<svg class="senales__check" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><path d="M4 15.5c2.2.6 4.3 2.6 6.4 6.6C13.6 14 18 8.4 24.5 4.2"/></svg>'));

    // Vapor de la taza.
    $('.taza')?.insertAdjacentHTML('beforeend',
      '<svg class="cafe-vapor" viewBox="0 0 44 40" aria-hidden="true" focusable="false"><path d="M12 38c-6-7 6-11 0-18s5-11 1-18"/><path d="M22 38c-6-7 6-11 0-18s5-11 1-18"/><path d="M32 38c-6-7 6-11 0-18s5-11 1-18"/></svg>');

    // Indicador de puntos del carrusel de facts (celular).
    const facts = $$('.fact');
    const puntos = $('.facts-indicador');
    puntos.innerHTML = facts.map((_, i) => `<i${i ? '' : ' class="activo"'}></i>`).join('');
    const marcas = $$('i', puntos);
    const io = new IntersectionObserver((entradas) => {
      const visible = entradas.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) marcas.forEach((m, i) => m.classList.toggle('activo', facts[i] === visible.target));
    }, { root: $('.facts'), threshold: [0.55, 0.8] });
    facts.forEach((f) => io.observe(f));

    // Las imágenes llevan width/height en el HTML y reservan su espacio desde el inicio.
    // Así evitamos refrescar todos los triggers cada vez que termina una descarga lazy.
  }

  /* ---------------------------------------------------------
     Pantalla de carga (máx. 1.2 s, solo primera vez por sesión)
     --------------------------------------------------------- */
  function initIntro() {
    const intro = $('.intro');
    if (!html.classList.contains('con-intro')) { intro.remove(); return 0; }
    gsap.timeline({ onComplete: () => { intro.remove(); html.classList.remove('con-intro'); } })
      .fromTo('.intro__mascota', { rotation: -200, scale: 0.5 }, { rotation: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)' })
      .fromTo('.intro__texto', { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% -5% -20% 0%)', duration: 0.5, ease: 'power2.inOut' }, 0.2)
      .to(intro, { yPercent: -100, duration: 0.45, ease: 'power3.inOut' }, 0.75);
    return 0.8;
  }

  /* ---------------------------------------------------------
     1. Header
     --------------------------------------------------------- */
  function initHeader(c, retraso, limpiar) {
    const logo = $('.logo__nombre');
    const letras = SplitText.create(logo, { type: 'chars', aria: 'none' });
    gsap.set(logo, { visibility: 'visible' });
    gsap.from(letras.chars, { yPercent: 90, rotation: (i) => (i % 2 ? 10 : -10), autoAlpha: 0, duration: 0.7, stagger: 0.06, delay: retraso + 0.05, ease: 'back.out(2)' });
    // Se compacta al bajar (comparando la posición, para que no se "descompacte" al llegar al final).
    // En celular el header se queda quieto: moverlo con transform mientras Safari
    // esconde/muestra su barra lo hace parpadear y deja ver la página por arriba.
    if (!c.desktop) return;
    const header = $('.header');
    const compactar = (self) => header.classList.toggle('compacto', self.scroll() > 24);
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: compactar, onRefresh: compactar });
    limpiar(() => header.classList.remove('compacto'));
  }

  /* ---------------------------------------------------------
     2. Hero
     --------------------------------------------------------- */
  function initHero(c, retraso, limpiar) {
    const h1 = $('.hero h1');
    const lineas = SplitText.create(h1, { type: 'lines', mask: 'lines' });
    const pizza = $('.plato__pizza');
    const mascota = $('.plato__mascota');
    const aro = trazos([$('.plato__aro circle')]);
    const flecha = trazos($$('.plato__nota svg path'));
    gsap.set([h1, '.plato__aro', '.plato__nota svg'], { visibility: 'visible' });
    limpiar(() => h1.classList.remove('escrito'));

    const tl = gsap.timeline({ delay: retraso, defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero .kicker', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0)
      .from(lineas.lines, { yPercent: 105, duration: 1.1, stagger: 0.12 }, 0.1)
      // Al terminar, la máscara deja de recortar para que "panza." luzca sus rasgos.
      .set(lineas.masks, { overflow: 'visible' })
      .fromTo('.hero h1 .script', { clipPath: OCULTO }, { clipPath: ESCRITO, duration: 1, ease: 'power1.inOut' }, '-=0.25')
      .call(() => { h1.classList.add('escrito'); lineas.revert(); })
      .fromTo('.hero__lead, .hero__botones, .necesidades__titulo', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 }, 0.55)
      // Visual: círculo, pizza, mascota y nota.
      .to(aro, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.15)
      .fromTo(pizza, { autoAlpha: 0, scale: 0.86, rotation: -16 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.3, ease: 'back.out(1.3)' }, 0.35)
      .fromTo(mascota, { autoAlpha: 0, yPercent: 120, rotation: -22 }, { autoAlpha: 1, yPercent: 0, rotation: -6, duration: 0.9, ease: 'back.out(1.8)' }, 0.85)
      .fromTo('.plato__nota p', { autoAlpha: 0, y: 10, rotation: 12 }, { autoAlpha: 1, y: 0, rotation: 4, duration: 0.6, ease: 'back.out(2)' }, 1.25)
      .to(flecha, { strokeDashoffset: 0, duration: 0.45, stagger: 0.3, ease: 'power1.inOut' }, 1.6);

    // Giro idle muy lento + giro ligado al scroll (en el contenedor).
    gsap.to(pizza, { rotation: '+=360', duration: 180, ease: 'none', repeat: -1, delay: retraso + 1.7, scrollTrigger: enPantalla('#inicio') });
    if (c.desktop) gsap.to('.plato__pizza-rotacion', { rotation: 90, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });

    // La mascota saluda como muñeco: ±8° con pausas.
    gsap.to(mascota, {
      keyframes: [
        { rotation: -14, duration: 0.28, ease: 'power2.out' },   // -6 - 8
        { rotation: 2, duration: 0.32, ease: 'power2.inOut' },   // -6 + 8
        { rotation: -12, duration: 0.3, ease: 'power2.inOut' },
        { rotation: -6, duration: 0.45, ease: 'back.out(3)' },
      ],
      repeat: -1, repeatDelay: c.movil ? 3.6 : 2.4, delay: retraso + 2.1, scrollTrigger: enPantalla('#inicio'),
    });

    // Necesidades básicas: escritas a mano una por una; la pizza cae con rebote.
    const nec = gsap.timeline({ paused: true });
    nec.fromTo('.necesidades p.script', { clipPath: OCULTO }, { clipPath: ESCRITO, duration: 0.55, stagger: 0.42, ease: 'power1.inOut' })
      .fromTo('.necesidades__fila img', { autoAlpha: 0, y: -80, rotation: -34 }, { autoAlpha: 1, y: 0, rotation: -8, duration: 0.9, ease: 'bounce.out' }, '-=0.1');
    const inicio = performance.now();
    ScrollTrigger.create({
      trigger: '.necesidades', start: 'top 92%', once: true,
      onEnter: () => nec.delay(Math.max(0, retraso + 1.3 - (performance.now() - inicio) / 1000)).restart(true),
    });

    // Parallax leve con el mouse (máx. 10px), solo computadora.
    if (c.desktop && c.fino) {
      const pX = gsap.quickTo('.plato__pizza-rotacion', 'x', { duration: 0.9, ease: 'power3' });
      const pY = gsap.quickTo('.plato__pizza-rotacion', 'y', { duration: 0.9, ease: 'power3' });
      const mX = gsap.quickTo(mascota, 'x', { duration: 1.1, ease: 'power3' });
      const mY = gsap.quickTo(mascota, 'y', { duration: 1.1, ease: 'power3' });
      const hero = $('#inicio');
      const mover = (e) => {
        const x = (e.clientX / innerWidth - 0.5) * 2;
        const y = (e.clientY / innerHeight - 0.5) * 2;
        pX(x * 6); pY(y * 6); mX(x * -10); mY(y * -10);
      };
      hero.addEventListener('pointermove', mover);
      limpiar(() => hero.removeEventListener('pointermove', mover));
    }
  }

  /* ---------------------------------------------------------
     3. Banda roja: velocidad y dirección según el scroll
     --------------------------------------------------------- */
  function initBanda(c, limpiar) {
    const loop = gsap.to('.banda__track', { xPercent: -50, duration: c.movil ? 32 : 28, ease: 'none', repeat: -1, paused: true });
    loop.totalTime(loop.duration() * 100); // margen para poder ir en reversa
    let direccion = 1;
    let impulso = 0;
    let actual = 1;
    const velocidad = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => {
        direccion = self.direction;
        impulso = Math.max(impulso, gsap.utils.clamp(0, 5, Math.abs(self.getVelocity()) / 350));
      },
    });
    const tick = () => {
      impulso *= 0.93;
      actual += (direccion * (1 + impulso) - actual) * 0.08;
      loop.timeScale(actual);
    };
    const visibilidad = ScrollTrigger.create({
      trigger: '.banda', start: 'top bottom', end: 'bottom top',
      onToggle: (self) => {
        if (self.isActive) { loop.resume(); gsap.ticker.add(tick); }
        else { loop.pause(); gsap.ticker.remove(tick); }
      },
    });
    if (visibilidad.isActive) { loop.resume(); gsap.ticker.add(tick); }
    limpiar(() => { gsap.ticker.remove(tick); visibilidad.kill(); velocidad.kill(); loop.kill(); });
  }

  /* ---------------------------------------------------------
     4. Anatomía
     --------------------------------------------------------- */
  function initAnatomia(c) {
    const letras = SplitText.create('.anatomia__titulo h2', { type: 'chars' });
    gsap.from(letras.chars, { yPercent: 110, rotation: (i) => (i % 2 ? 9 : -9), autoAlpha: 0, duration: 0.6, stagger: 0.055, ease: 'back.out(1.8)', scrollTrigger: unaVez('.anatomia', 'top 75%') });
    gsap.from('.anatomia__titulo .kicker, .anatomia__titulo .sub', { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.12, delay: 0.4, ease: 'expo.out', scrollTrigger: unaVez('.anatomia', 'top 75%') });

    const izq = $$('.anatomia__col--izq .etiqueta');
    const der = $$('.anatomia__col--der .etiqueta');
    const orden = [izq[0], der[0], der[1], izq[1]]; // en el sentido del reloj

    const tl = gsap.timeline({ scrollTrigger: unaVez('.anatomia__grid', 'top 72%') });
    tl.from('.anatomia__pizza', { scale: 0.8, rotation: -20, autoAlpha: 0, duration: 1.2, ease: 'back.out(1.4)' });
    orden.forEach((etiqueta, i) => {
      const flechas = c.desktop ? trazos($$('.flecha path', etiqueta)) : [];
      const pos = i ? '-=0.2' : '-=0.5';
      if (flechas.length) tl.to(flechas, { strokeDashoffset: 0, duration: 0.32, stagger: 0.22, ease: 'power1.inOut' }, pos);
      tl.fromTo($('p', etiqueta), { clipPath: OCULTO }, { clipPath: ESCRITO, duration: 0.6, ease: 'power1.inOut' }, flechas.length ? '-=0.1' : pos);
    });
  }

  /* ---------------------------------------------------------
     5b. Proceso en celular: las fotos del carrusel entran en cascada
     --------------------------------------------------------- */
  function initProcesoMovil() {
    gsap.from('#proceso .paso', { x: 60, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: 'expo.out', scrollTrigger: unaVez('#proceso .pasos', 'top 85%') });
    gsap.from('#proceso .foto-ancha', { y: 30, autoAlpha: 0, duration: 0.8, ease: 'expo.out', scrollTrigger: unaVez('#proceso .foto-ancha', 'top 88%') });
  }

  /* ---------------------------------------------------------
     5. Del horno a tu mesa — scrollytelling con pin
     --------------------------------------------------------- */
  function initProceso(c, limpiar) {
    const seccion = $('#proceso');
    const cont = $('.contenedor', seccion);
    const encabezado = $('.encabezado', cont);
    const carrusel = $('.pasos', cont);
    const ancha = $('.foto-ancha', cont);
    const pasos = $$('.paso', carrusel);
    const textos = pasos.map((p) => $('.paso__txt', p).textContent.trim());

    // Se arma el escenario moviendo los nodos originales; al revertir vuelven a su lugar.
    const info = document.createElement('div');
    info.className = 'proceso-stage__info';
    info.innerHTML = `<div class="proceso-stage__reel" aria-hidden="true">
        <div class="proceso-stage__numero">${textos.map((_, i) => `<span>${i + 1}</span>`).join('')}</div>
        <div class="proceso-stage__texto">${textos.map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="proceso-stage__progreso"><b></b>${textos.map(() => '<i></i>').join('')}</div>
      </div>`;
    info.prepend(encabezado);
    const fotos = document.createElement('div');
    fotos.className = 'proceso-stage__fotos';
    fotos.append(...pasos, ancha);
    cont.prepend(info, fotos);
    seccion.classList.add('proceso-activo');

    const figuras = [...pasos, ancha];
    const imgs = figuras.map((f) => $('img', f));
    imgs.forEach((img) => img.removeAttribute('loading')); // se ven pronto: que carguen ya
    const numeros = $$('.proceso-stage__numero > span', info);
    const lineas = $$('.proceso-stage__texto > span', info);
    const relleno = $('.proceso-stage__progreso b', info);
    const marcas = $$('.proceso-stage__progreso i', info);
    const etiqueta = $('figcaption', ancha);

    // Alto del escenario = pantalla menos header (compacto) y barra inferior del celular.
    // Las variables van en <html>: ScrollTrigger guarda y restaura el style del elemento fijado.
    let pinTop = 0;
    const medir = () => {
      const encoge = parseFloat(getComputedStyle(html).getPropertyValue('--header-encoge')) || 0;
      pinTop = $('.header').offsetHeight - encoge;
      html.style.setProperty('--pin-top', `${pinTop}px`);
      html.style.setProperty('--pin-bottom', `${$('.barra-movil').offsetHeight}px`);
    };
    medir();
    ScrollTrigger.addEventListener('refreshInit', medir);

    // Escala y traslado para que la foto final cubra todo el escenario.
    const cubrir = () => {
      const s = seccion.getBoundingClientRect();
      const b = fotos.getBoundingClientRect();
      const escala = Math.max(s.width / b.width, s.height / b.height) * 1.02;
      return { escala, x: s.width / 2 - (b.left - s.left + b.width / 2), y: s.height / 2 - (b.top - s.top + b.height / 2) };
    };

    gsap.set(figuras.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set([...numeros.slice(1), ...lineas.slice(1)], { yPercent: 125 });
    gsap.set(etiqueta, { autoAlpha: 0 });

    let pasoAnterior = -1;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: seccion,
        start: () => `top ${pinTop}px`,
        end: () => `+=${innerHeight * (c.movil ? 1.6 : 2.4)}`,
        pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: () => {
          const paso = Math.min(3, Math.floor(tl.time() + 0.25));
          if (paso === pasoAnterior) return;
          pasoAnterior = paso;
          marcas.forEach((m, i) => m.classList.toggle('activo', i <= paso));
        },
      },
    });

    for (let i = 1; i < 4; i += 1) {
      const t = i - 0.5;
      tl.to(figuras[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.out' }, t)
        .fromTo(imgs[i], { scale: 1.15 }, { scale: 1, duration: 0.8, ease: 'expo.out' }, t)
        .to([numeros[i - 1], lineas[i - 1]], { yPercent: -125, duration: 0.3, ease: 'power2.in' }, t)
        .to([numeros[i], lineas[i]], { yPercent: 0, duration: 0.45, ease: 'expo.out' }, t + 0.2)
        .to(relleno, { scaleX: i / 3, duration: 0.6, ease: 'power1.inOut' }, t);
    }
    // Final: pizza-en-horno entra, crece a pantalla completa y aparece la etiqueta.
    tl.to(figuras[4], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.out' }, 3.5)
      .fromTo(imgs[4], { scale: 1.15 }, { scale: 1, duration: 0.6, ease: 'expo.out' }, 3.5)
      .to(info, { autoAlpha: 0, duration: 0.3 }, 4.1)
      .set(figuras[4], { clipPath: 'none' }, 4.1)
      .to(imgs[4], { scale: () => cubrir().escala, x: () => cubrir().x, y: () => cubrir().y, duration: 1, ease: 'power2.inOut' }, 4.1)
      .fromTo(etiqueta, { autoAlpha: 0, scale: 0.6, rotation: -14 }, { autoAlpha: 1, scale: 1, rotation: -2, duration: 0.35, ease: 'back.out(2.5)' }, 4.95)
      .to({}, { duration: 0.6 }); // pausa antes de soltar el pin

    limpiar(() => {
      ScrollTrigger.removeEventListener('refreshInit', medir);
      seccion.classList.remove('proceso-activo');
      html.style.removeProperty('--pin-top');
      html.style.removeProperty('--pin-bottom');
      cont.insertBefore(encabezado, carrusel);
      carrusel.append(...pasos);
      $('.desliza', cont).after(ancha);
      info.remove();
      fotos.remove();
    });
  }

  /* ---------------------------------------------------------
     6. Menú
     --------------------------------------------------------- */
  function initMenu(c, limpiar) {
    gsap.from('#menu .encabezado > *', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out', scrollTrigger: unaVez('#menu', 'top 75%') });

    // El trigger es la rejilla (siempre visible): en celular una columna está oculta por la pestaña.
    $$('.menu-col').forEach((col) => {
      gsap.from($$('.platillo', col), { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.09, ease: 'expo.out', scrollTrigger: unaVez('.menu-grid', 'top 78%') });
      gsap.fromTo($$('.platillo__puntos', col), { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.8, stagger: 0.09, delay: 0.25, ease: 'power2.out', scrollTrigger: unaVez('.menu-grid', 'top 78%') });
      const dibujo = $('.menu-col__head img', col);
      if (c.desktop) gsap.from(dibujo, { scale: 0.7, rotation: -14, autoAlpha: 0, duration: 0.8, ease: 'back.out(2)', scrollTrigger: unaVez(col, 'top 80%') });

      // Wiggle de la ilustración al pasar por un platillo.
      if (c.fino) {
        const wiggle = () => {
          if (gsap.isTweening(dibujo)) return;
          gsap.to(dibujo, { keyframes: [{ rotation: -7, duration: 0.1 }, { rotation: 6, duration: 0.12 }, { rotation: -3, duration: 0.12 }, { rotation: 0, duration: 0.2 }], ease: 'sine.inOut' });
        };
        $$('.platillo', col).forEach((p) => p.addEventListener('mouseenter', wiggle));
        limpiar(() => $$('.platillo', col).forEach((p) => p.removeEventListener('mouseenter', wiggle)));
      }
    });

    // Margherita: parallax interno + etiqueta que se pega como sticker.
    const marco = $('.menu-foto__marco');
    if (c.desktop) gsap.fromTo($('img', marco), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: marco, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.menu-foto figcaption', { autoAlpha: 0, scale: 1.6, rotation: -26 }, { autoAlpha: 1, scale: 1, rotation: -2, duration: 0.6, delay: 0.3, ease: 'back.out(2.4)', scrollTrigger: unaVez('.menu-foto', 'top 80%') });

    // Pestañas (celular): el fondo rojo se desliza y el panel entra de lado.
    const tabs = $('.tabs');
    const activa = () => ($('.tab[aria-selected="true"]', tabs)?.id === 'tab-cafe' ? 'cafe' : 'pizzas');
    tabs.dataset.activa = activa();
    const cambiar = (e) => {
      if (!e.target.closest('.tab')) return;
      const antes = tabs.dataset.activa;
      tabs.dataset.activa = activa();
      if (antes === tabs.dataset.activa) return;
      const panel = $(`#${$('.tab[aria-selected="true"]', tabs).getAttribute('aria-controls')}`);
      const dir = tabs.dataset.activa === 'cafe' ? 1 : -1;
      gsap.fromTo(panel, { x: 36 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
      ScrollTrigger.refresh(); // cambia el alto de la página
    };
    tabs.addEventListener('click', cambiar);
    limpiar(() => tabs.removeEventListener('click', cambiar));
  }

  /* ---------------------------------------------------------
     7. Café
     --------------------------------------------------------- */
  function initCafe(c) {
    gsap.fromTo('.cafe-intro h2', { clipPath: OCULTO }, { clipPath: ESCRITO, duration: 1.5, ease: 'power1.inOut', scrollTrigger: unaVez('.cafe-intro', 'top 72%') });
    gsap.from('.cafe-intro__txt > :not(h2)', { y: 22, autoAlpha: 0, duration: 0.8, stagger: 0.08, delay: 0.35, ease: 'expo.out', scrollTrigger: unaVez('.cafe-intro', 'top 72%') });

    const ilustracion = $('.cafe-intro__img img');
    gsap.from(ilustracion, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: unaVez('.cafe-intro__img', 'top 80%') });
    if (c.desktop) gsap.fromTo(ilustracion, { yPercent: 8 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.cafe-intro', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.cafe-intro__img p', { clipPath: OCULTO }, { clipPath: ESCRITO, duration: 1.1, delay: 0.5, ease: 'power1.inOut', scrollTrigger: unaVez('.cafe-intro__img', 'top 80%') });

    // Tarjetas en cascada (sin transición CSS mientras entran, para no pelear con el hover).
    const tarjetas = $$('.tarjeta');
    gsap.set(tarjetas, { transition: 'none' });
    gsap.from(tarjetas, { y: 40, rotation: (i) => [-1.5, 1, -1][i] || 0, autoAlpha: 0, duration: 0.8, stagger: 0.14, ease: 'expo.out', clearProps: 'transform,opacity,visibility,transition', scrollTrigger: unaVez('.tarjetas', 'top 80%') });
  }

  /* ---------------------------------------------------------
     8. Fun pizza facts
     --------------------------------------------------------- */
  function initFacts(c, limpiar) {
    const mascota = $('.facts-head img');
    gsap.timeline({ scrollTrigger: unaVez('.facts-head', 'top 82%') })
      .from(mascota, { scale: 0.7, rotation: -12, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.8)' })
      .from('.facts-head h2 > span', { y: 40, rotation: (i) => [-12, 9, -6][i], autoAlpha: 0, duration: 0.75, stagger: 0.14, ease: 'back.out(2.2)' }, 0.15);

    // Brinco idle de muñeco feliz.
    gsap.to(mascota, {
      keyframes: [
        { y: -14, scaleY: 1.03, duration: 0.34, ease: 'power2.out' },
        { y: 0, scaleY: 1, duration: 0.28, ease: 'power2.in' },
        { scaleY: 0.93, scaleX: 1.05, duration: 0.08 },
        { scaleY: 1, scaleX: 1, duration: 0.3, ease: 'back.out(3)' },
      ],
      repeat: -1, repeatDelay: c.movil ? 1.4 : 0.7, delay: 1, scrollTrigger: enPantalla('.facts-head'),
    });

    // Tarjetas en cascada diagonal.
    const facts = $$('.fact');
    gsap.from(facts, { y: 50, rotation: (i) => (i % 2 ? 1.5 : -1.5), autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: { each: 0.08, grid: 'auto', from: 'start' }, scrollTrigger: unaVez('.facts', 'top 78%') });

    // 1000+ cuenta desde 0.
    const mil = $('.fact__mil');
    const cuenta = { v: 0 };
    mil.textContent = '0+';
    gsap.to(cuenta, { v: 1000, duration: 1.8, ease: 'power2.out', onUpdate: () => { mil.textContent = `${Math.round(cuenta.v)}+`; }, scrollTrigger: unaVez(mil, 'top 85%') });
    limpiar(() => { mil.textContent = '1000+'; });

    // Pulso de "¿YA TE DIO HAMBRE?" cada pocos segundos.
    gsap.to('.fact--cta', { keyframes: [{ scale: 1.035, duration: 0.2, ease: 'power2.out' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }], repeat: -1, repeatDelay: 3.6, delay: 2, scrollTrigger: enPantalla('.facts') });

    // Micro-animaciones en hover (solo computadora).
    if (!c.fino) return;
    const micro = {
      'chef.png': (img) => gsap.to(img, { y: 6, scaleY: 0.95, transformOrigin: '50% 100%', duration: 0.14, yoyo: true, repeat: 5, ease: 'power1.inOut' }),
      'box.png': (img) => gsap.to(img, { keyframes: [{ rotation: -9, duration: 0.22, ease: 'back.out(3)' }, { rotation: 0, duration: 0.4, delay: 0.25, ease: 'power2.inOut' }], transformOrigin: '12% 90%' }),
      'datenight.png': (img) => gsap.fromTo(img, { clipPath: 'inset(-10% 100% -10% 0%)' }, { clipPath: 'inset(-10% -5% -10% 0%)', duration: 0.9, ease: 'power1.inOut' }),
      'pepperoni.png': (img) => gsap.to(img, { rotation: '+=360', duration: 1, ease: 'back.out(1.4)' }),
      'alien.png': (img) => gsap.to(img, { keyframes: [{ y: -14, rotation: 4, duration: 0.6 }, { y: 0, rotation: 0, duration: 0.6 }], ease: 'sine.inOut' }),
      'mascot.png': (img) => gsap.to(img, { keyframes: [{ y: -26, scaleY: 1.04, duration: 0.28, ease: 'power2.out' }, { y: 0, scaleY: 1, duration: 0.24, ease: 'power2.in' }, { scaleY: 0.92, scaleX: 1.06, duration: 0.07 }, { scaleY: 1, scaleX: 1, duration: 0.25, ease: 'back.out(3)' }], transformOrigin: '50% 100%' }),
    };
    facts.forEach((fact) => {
      const img = $('.fact__img img', fact);
      const anim = img && micro[img.getAttribute('src').split('/').pop()];
      if (!anim) return;
      const jugar = () => { if (!gsap.isTweening(img)) anim(img); };
      fact.addEventListener('mouseenter', jugar);
      limpiar(() => fact.removeEventListener('mouseenter', jugar));
    });
  }

  /* ---------------------------------------------------------
     9. Señales de que necesitas pizza hoy
     --------------------------------------------------------- */
  function initSenales(c) {
    const items = $$('.senales li');
    const tl = gsap.timeline({ scrollTrigger: unaVez('.senales ol', 'top 78%') });
    items.forEach((li, i) => {
      tl.from(li, { x: -24, autoAlpha: 0, duration: 0.5, ease: 'expo.out' }, i * 0.32)
        .to(trazos($$('.senales__check path', li)), { strokeDashoffset: 0, duration: 0.35, ease: 'power1.inOut' }, i * 0.32 + 0.25);
    });
    tl.fromTo('.senales__img p', { autoAlpha: 0, scale: 0.4, rotation: -12 }, { autoAlpha: 1, scale: 1, rotation: 5, duration: 0.7, ease: 'back.out(2.6)' }, '+=0.15');

    // Muñeco pensativo: inclina la cabeza lento.
    gsap.fromTo('.senales__img img:first-child', { rotation: -4 }, { rotation: 4, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 100%', scrollTrigger: enPantalla('.senales__img') });
    // Sartén: un pequeño salto, como si la sacudieran.
    gsap.to('.senales__img img:nth-child(2)', {
      keyframes: [{ y: -12, rotation: -5, duration: 0.18, ease: 'power2.out' }, { y: 0, rotation: 2, duration: 0.2, ease: 'power2.in' }, { rotation: 0, duration: 0.25, ease: 'back.out(3)' }],
      repeat: -1, repeatDelay: c.movil ? 3.2 : 2.2, transformOrigin: '30% 80%', scrollTrigger: enPantalla('.senales__img'),
    });
  }

  /* ---------------------------------------------------------
     10. Eventos
     --------------------------------------------------------- */
  function initEventos(c) {
    gsap.from('.eventos__txt > *', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out', scrollTrigger: unaVez('#eventos', 'top 75%') });
    const desde = [{ x: -70, y: -30, rotation: -3 }, { x: 70, y: -40, rotation: 3 }, { x: -60, y: 60, rotation: 2 }, { x: 70, y: 50, rotation: -2.5 }];
    const fotos = $$('.collage .foto');
    const k = c.movil ? 0.45 : 1;
    gsap.from(fotos, {
      x: (i) => desde[i].x * k, y: (i) => desde[i].y * k, rotation: (i) => desde[i].rotation, autoAlpha: 0,
      duration: c.movil ? 0.65 : 0.9, stagger: c.movil ? 0.08 : 0.14, ease: 'expo.out', scrollTrigger: unaVez('.collage', 'top 78%'),
    });
    // El parallax queda solo en escritorio: en móvil el dedo marca el ritmo.
    if (c.desktop) {
      gsap.fromTo(fotos.filter((_, i) => i % 2 === 0), { yPercent: 4 }, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(fotos.filter((_, i) => i % 2 === 1), { yPercent: -3 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  }

  /* ---------------------------------------------------------
     11. "Sí.. es hoy" + 12. Footer
     --------------------------------------------------------- */
  function initVisita() {
    const titulo = SplitText.create('.visita__top h2', { type: 'lines', mask: 'lines' });
    gsap.from(titulo.lines, { yPercent: 105, duration: 1, stagger: 0.14, ease: 'expo.out', scrollTrigger: unaVez('.visita__top', 'top 78%'), onComplete: () => titulo.revert() });

    gsap.timeline({ scrollTrigger: unaVez('.visita__foto', 'top 80%') })
      .fromTo('.visita__foto .foto', { autoAlpha: 0, y: 40, rotation: 8 }, { autoAlpha: 1, y: 0, rotation: 2, duration: 1, ease: 'expo.out' })
      .from('.visita__foto img:last-child', { autoAlpha: 0, y: -140, rotation: -30, duration: 0.9, ease: 'bounce.out' }, 0.45);

    gsap.from('.dato', { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: 'expo.out', scrollTrigger: unaVez('.datos', 'top 85%') });

    // Grano de café corriendo en su lugar.
    const grano = $('.footer__marca img');
    gsap.to(grano, { keyframes: [{ x: -7, duration: 0.55 }, { x: 7, duration: 0.55 }], ease: 'sine.inOut', repeat: -1, scrollTrigger: enPantalla('.footer') });
    gsap.to(grano, { y: -5, rotation: 3, duration: 0.14, yoyo: true, repeat: -1, ease: 'power1.out', scrollTrigger: enPantalla('.footer') });
  }

  /* ---------------------------------------------------------
     Global: line boil y cursor
     --------------------------------------------------------- */
  function initLineBoil(c, limpiar) {
    // El filtro SVG es costoso: queda solo en ilustraciones protagonistas.
    const selector = c.movil
      ? '.plato__mascota, .facts-head img'
      : '.plato__mascota, .plato__pizza, .facts-head img, .senales__img img:first-child, .footer__marca img';
    const dibujos = $$(selector);
    const ruido = $('#line-boil feTurbulence');
    const visibles = new Set();
    let semilla = 1;
    let reloj = null;
    // El seed cambia a saltos (cada ~120ms), como animación cuadro por cuadro.
    const encender = () => { if (!reloj) reloj = setInterval(() => { semilla = (semilla % 7) + 1; ruido.setAttribute('seed', semilla); }, 120); };
    const apagar = () => { clearInterval(reloj); reloj = null; };
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
      if (visibles.size) encender(); else apagar();
    });
    dibujos.forEach((d) => { d.classList.add('line-boil'); io.observe(d); });
    limpiar(() => { io.disconnect(); apagar(); dibujos.forEach((d) => d.classList.remove('line-boil')); });
  }

  function initCursor(limpiar) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = `<span class="cursor__aro"></span>
      <svg class="cursor__pizza" viewBox="0 0 34 34" focusable="false"><path d="M17 31 4.5 8.2C12 3.6 22 3.6 29.5 8.2Z" fill="#D24730" stroke="#1B1B1B" stroke-width="1.6" stroke-linejoin="round"/><path d="M6.3 11.2c7-3.8 14.4-3.8 21.4 0" fill="none" stroke="#1B1B1B" stroke-width="1.4" stroke-linecap="round"/><circle cx="14" cy="15" r="2.2" fill="#F6F1EB" stroke="#1B1B1B" stroke-width="1.2"/><circle cx="20.5" cy="18.5" r="1.9" fill="#F6F1EB" stroke="#1B1B1B" stroke-width="1.2"/><circle cx="16.8" cy="24" r="1.5" fill="#F6F1EB" stroke="#1B1B1B" stroke-width="1.2"/></svg>`;
    document.body.append(cursor);
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
    let primero = true;
    const mover = (e) => {
      if (primero) { gsap.set(cursor, { x: e.clientX, y: e.clientY }); primero = false; }
      xTo(e.clientX); yTo(e.clientY);
      cursor.classList.add('visible');
    };
    const sobre = (e) => {
      const enlace = e.target.closest('a, button, [role="tab"]');
      cursor.classList.toggle('enlace', Boolean(enlace));
      cursor.classList.toggle('pizza', !enlace && Boolean(e.target.closest('.foto:not([src*="chef"])')));
    };
    const salir = () => cursor.classList.remove('visible');
    window.addEventListener('pointermove', mover, { passive: true });
    document.addEventListener('pointerover', sobre);
    html.addEventListener('mouseleave', salir);
    limpiar(() => {
      window.removeEventListener('pointermove', mover);
      document.removeEventListener('pointerover', sobre);
      html.removeEventListener('mouseleave', salir);
      cursor.remove();
    });
  }

  /* ---------------------------------------------------------
     Links internos con scroll suave.
     (html.motion-ready desactiva scroll-behavior: smooth en CSS porque
     rompe las mediciones de ScrollTrigger al recalcular.)
     --------------------------------------------------------- */
  function initAnclas(limpiar) {
    const clic = (e) => {
      const link = e.target.closest('a[href^="#"]');
      const destino = link && link.getAttribute('href').length > 1 && document.querySelector(link.getAttribute('href'));
      if (!destino) return;
      e.preventDefault();
      destino.scrollIntoView({ behavior: 'smooth' });
      history.pushState(null, '', link.getAttribute('href'));
    };
    document.addEventListener('click', clic);
    limpiar(() => document.removeEventListener('click', clic));
  }

  /* ---------------------------------------------------------
     Movimiento reducido: sin pins ni loops, solo un fade
     --------------------------------------------------------- */
  function initReducido() {
    $$('main > section, main > .banda').forEach((el) => {
      gsap.from(el, { autoAlpha: 0, duration: 0.6, ease: 'none', scrollTrigger: unaVez(el, 'top 92%') });
    });
  }

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  prepararDOM();
  const arranque = performance.now();
  const retrasoIntro = initIntro();
  const fuentes = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();

  fuentes.then(() => {
    const mm = gsap.matchMedia();
    mm.add({
      desktop: '(min-width: 761px)',
      movil: '(max-width: 760px)',
      fino: '(hover: hover) and (pointer: fine)',
      reducido: '(prefers-reduced-motion: reduce)',
    }, (ctx) => {
      const c = ctx.conditions;
      const pendientes = [];
      const limpiar = (fn) => pendientes.push(fn);

      if (c.reducido) {
        initReducido();
      } else {
        // Los textos del hero esperan a que se levante la intro.
        const retraso = Math.max(0, retrasoIntro - (performance.now() - arranque) / 1000);
        initHeader(c, retraso, limpiar);
        initHero(c, retraso, limpiar);
        initBanda(c, limpiar);
        initAnatomia(c);
        // En celular el proceso es un carrusel deslizable: el pin alargaba demasiado el scroll.
        if (c.desktop) initProceso(c, limpiar);
        else initProcesoMovil();
        initMenu(c, limpiar);
        initCafe(c);
        initFacts(c, limpiar);
        initSenales(c);
        initEventos(c);
        initVisita();
        initLineBoil(c, limpiar);
        initAnclas(limpiar);
        if (c.desktop && c.fino) initCursor(limpiar);
      }
      return () => pendientes.forEach((fn) => fn());
    });
  });
})();

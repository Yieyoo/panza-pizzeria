// Panza Pizzería — movimiento editorial
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap;
  if (!gsap || reduce) {
    document.documentElement.classList.add('motion-fallback');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('motion-ready');
  const q = (selector, root = document) => [...root.querySelectorAll(selector)];
  const mm = gsap.matchMedia();

  function splitLines(element) {
    if (!element || element.dataset.split) return [];
    const lines = element.innerHTML.split(/<br\s*\/?\s*>/i);
    element.innerHTML = lines.map((line) => `<span class="reveal-line"><span class="reveal-line__inner">${line}</span></span>`).join('');
    element.dataset.split = 'true';
    return q('.reveal-line__inner', element);
  }

  function initLoader() {
    const intro = document.querySelector('.intro');
    if (sessionStorage.getItem('panza-intro')) return;
    sessionStorage.setItem('panza-intro', '1');
    intro.classList.add('activa');
    gsap.timeline({ onComplete: () => intro.remove() })
      .fromTo('.intro__mascota', { rotation: -25, scale: .6 }, { rotation: 12, scale: 1, duration: .55, ease: 'back.out(2)' })
      .to('.intro__texto', { clipPath: 'inset(0 0% 0 0)', duration: .45, ease: 'power2.out' }, '-=.25')
      .to('.intro', { yPercent: -100, duration: .4, ease: 'power3.inOut', delay: .12 });
  }

  function initHeader() {
    const header = document.querySelector('.header');
    const update = () => header.classList.toggle('compacto', window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    const logo = document.querySelector('.logo__nombre');
    if (!logo.dataset.letters) {
      const label = logo.textContent;
      logo.textContent = '';
      [...label].forEach((letter, i) => {
        const span = document.createElement('span'); span.textContent = letter; span.style.display = 'inline-block'; logo.append(span);
        gsap.from(span, { y: 24, opacity: 0, rotate: i % 2 ? 8 : -8, duration: .6, delay: .3 + i * .055, ease: 'back.out(1.7)' });
      });
      logo.dataset.letters = '1';
    }
  }

  function initHero() {
    const hero = document.querySelector('.hero');
    const needs = q('.necesidades > .script, .necesidades__fila', hero);
    gsap.from('.hero .kicker, .hero h1, .hero__lead, .hero__botones, .necesidades__titulo', {
      y: 26, opacity: 0, duration: .8, stagger: .09, ease: 'expo.out', delay: .15,
      scrollTrigger: { trigger: hero, start: 'top 78%', once: true }
    });
    gsap.fromTo('.hero h1 .script', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.05, delay: .9, ease: 'power3.inOut', scrollTrigger: { trigger: hero, start: 'top 78%', once: true } });
    gsap.from(needs, { y: 20, rotation: (i) => i % 2 ? 2 : -2, scale: .92, opacity: 0, duration: .65, stagger: .2, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.necesidades', start: 'top 88%', once: true } });
    gsap.from('.necesidades__fila img', { y: -36, rotation: -20, duration: .7, delay: .55, ease: 'bounce.out', scrollTrigger: { trigger: '.necesidades', start: 'top 88%', once: true } });
    const aro = document.querySelector('.plato');
    aro.insertAdjacentHTML('afterbegin', '<svg class="plato__aro" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" pathLength="1"/></svg>');
    gsap.to('.plato__aro circle', { strokeDashoffset: 0, duration: 1.3, ease: 'power2.out', delay: .3 });
    gsap.from('.plato__pizza', { scale: .88, rotation: -12, opacity: 0, duration: 1.15, ease: 'back.out(1.35)', delay: .22 });
    gsap.from('.plato__mascota', { y: 100, rotation: -20, opacity: 0, duration: .9, ease: 'bounce.out', delay: .65 });
    gsap.fromTo('.plato__nota svg path', { strokeDashoffset: 160 }, { strokeDashoffset: 0, duration: .7, stagger: .15, delay: 1 });
    gsap.to('.plato__pizza-rotacion', { rotation: 90, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 } });
    mm.add('(min-width: 761px)', () => {
      gsap.to('.plato__mascota', { keyframes: [{ rotation: -8, duration: .45 }, { rotation: 7, duration: .5 }, { rotation: 0, duration: .4 }], repeat: -1, repeatDelay: 2.2, transformOrigin: '50% 100%', delay: 1.8 });
      gsap.to('.plato__pizza', { rotation: 360, duration: 150, repeat: -1, ease: 'none' });
    });
    mm.add('(max-width: 760px)', () => gsap.to('.plato__mascota', { keyframes: [{ rotation: -5, duration: .5 }, { rotation: 4, duration: .5 }, { rotation: 0, duration: .4 }], repeat: -1, repeatDelay: 4, transformOrigin: '50% 100%', delay: 2 }));
    mm.add('(min-width: 761px) and (pointer: fine)', () => {
      const move = (event) => {
        const x = (event.clientX / innerWidth - .5) * 2;
        const y = (event.clientY / innerHeight - .5) * 2;
        gsap.to('.plato__pizza-rotacion', { x: x * 7, y: y * 7, duration: .7, overwrite: 'auto' });
        gsap.to('.plato__mascota', { x: x * -10, y: y * -8, duration: .9, overwrite: 'auto' });
      };
      window.addEventListener('mousemove', move);
      return () => window.removeEventListener('mousemove', move);
    });
  }

  function initBanda() {
    const track = document.querySelector('.banda__track');
    const tween = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    let previous = window.scrollY;
    window.addEventListener('scroll', () => {
      const delta = window.scrollY - previous; previous = window.scrollY;
      tween.timeScale(Math.sign(delta || 1) * Math.min(2.2, .7 + Math.abs(delta) * .04));
    }, { passive: true });
  }

  function initAnatomia() {
    const heading = document.querySelector('.anatomia__titulo h2');
    const label = heading.textContent;
    heading.setAttribute('aria-label', label);
    heading.innerHTML = [...label].map((character) => `<span class="letra" aria-hidden="true">${character === ' ' ? '&nbsp;' : character}</span>`).join('');
    gsap.from('.anatomia__titulo h2 .letra', { yPercent: 115, rotation: (i) => i % 2 ? 7 : -7, opacity: 0, duration: .55, stagger: .045, ease: 'back.out(1.55)', scrollTrigger: { trigger: '.anatomia', start: 'top 75%', once: true } });
    gsap.from('.anatomia__pizza', { scale: .8, rotation: -20, opacity: 0, duration: 1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.anatomia__grid', start: 'top 75%', once: true } });
    gsap.to('.flecha path', { strokeDashoffset: 0, duration: .55, stagger: .1, scrollTrigger: { trigger: '.anatomia__grid', start: 'top 70%', once: true } });
    gsap.from('.etiqueta p', { y: 12, opacity: 0, duration: .55, stagger: .18, delay: .4, scrollTrigger: { trigger: '.anatomia__grid', start: 'top 70%', once: true } });
  }

  function initProceso() {
    const section = document.querySelector('#proceso');
    const stage = section.querySelector('.proceso-stage');
    const photos = q('.paso', stage);
    const number = section.querySelector('.proceso-stage__numero');
    const text = section.querySelector('.proceso-stage__texto');
    const marks = q('.proceso-stage__progreso i', section);
    const captions = photos.map((photo) => photo.querySelector('.paso__txt').textContent);
    marks[0]?.classList.add('activo');
    mm.add('(min-width: 761px)', () => {
      gsap.set(photos, { autoAlpha: 0, clipPath: 'inset(100% 0 0 0)' });
      gsap.set(photos[0], { autoAlpha: 1, clipPath: 'inset(0% 0 0 0)' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top+=86', end: '+=4200', scrub: .7, pin: true, anticipatePin: 1 } });
      photos.forEach((photo, i) => {
        if (!i) return;
        tl.to(photos[i - 1], { autoAlpha: 0, clipPath: 'inset(0 0 100% 0)', duration: .35 }, i - .15)
          .fromTo(photo, { autoAlpha: 0, clipPath: 'inset(100% 0 0 0)', scale: 1.12 }, { autoAlpha: 1, clipPath: 'inset(0% 0 0 0)', scale: i === 4 ? 1.38 : 1, duration: .55, ease: 'expo.out', transformOrigin: 'center center' }, i)
          .to(number, { y: -24, opacity: 0, duration: .15 }, i - .1)
          .call(() => { number.textContent = String(Math.min(i + 1, 4)).padStart(2, '0'); text.textContent = captions[i]; marks.forEach((mark, index) => mark.classList.toggle('activo', index === Math.min(i, 3))); }, null, i + .08)
          .fromTo(number, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .2 }, i + .12)
          .fromTo(text, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .25 }, i + .12);
        if (i === 4) tl.to('.proceso-stage__info', { autoAlpha: 0, duration: .25 }, i + .15);
      });
      return () => { tl.scrollTrigger.kill(); tl.kill(); gsap.set(photos, { clearProps: 'all' }); };
    });
    mm.add('(max-width: 760px)', () => {
      gsap.from(photos, { x: 28, opacity: 0, duration: .6, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: stage, start: 'top 80%', once: true } });
      const track = stage.querySelector('.proceso-stage__fotos');
      const update = () => {
        const active = Math.min(photos.length - 1, Math.round(track.scrollLeft / (photos[0].offsetWidth + 12)));
        number.textContent = String(Math.min(active + 1, 4)).padStart(2, '0'); text.textContent = captions[active];
        marks.forEach((mark, i) => mark.classList.toggle('activo', i === Math.min(active, 3)));
      };
      track.addEventListener('scroll', update, { passive: true }); update();
      return () => track.removeEventListener('scroll', update);
    });
  }

  function initMenu() {
    gsap.from('#menu .encabezado .titulo-serif', { y: 34, rotation: -.8, opacity: 0, duration: .85, ease: 'expo.out', scrollTrigger: { trigger: '#menu', start: 'top 78%', once: true } });
    gsap.from('.platillo', { y: 18, opacity: 0, duration: .55, stagger: .075, ease: 'expo.out', scrollTrigger: { trigger: '.menu-grid', start: 'top 78%', once: true } });
    gsap.to('.platillo__puntos', { scaleX: 1, duration: .55, stagger: .07, ease: 'power2.out', scrollTrigger: { trigger: '.menu-grid', start: 'top 78%', once: true } });
    q('.platillo').forEach((item) => {
      item.addEventListener('mouseenter', () => gsap.to(item.closest('.menu-col').querySelector('.menu-col__head img'), { rotation: 5, yoyo: true, repeat: 3, duration: .12, transformOrigin: '50% 50%' }));
    });
    const photo = document.querySelector('.menu-foto');
    if (photo) {
      gsap.from(photo.querySelector('figcaption'), { rotation: -12, scale: .6, opacity: 0, duration: .65, ease: 'back.out(1.8)', scrollTrigger: { trigger: photo, start: 'top 82%', once: true } });
      mm.add('(min-width: 761px)', () => gsap.to(photo.querySelector('img'), { yPercent: -6, ease: 'none', scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true } }));
    }
    q('.tab').forEach((tab) => tab.addEventListener('click', () => {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (!panel.hidden) gsap.fromTo(panel, { x: 12, opacity: .75 }, { x: 0, opacity: 1, duration: .3, clearProps: 'transform,opacity' });
    }));
  }

  function initCafe() {
    gsap.from('.cafe-intro h2', { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.cafe-intro', start: 'top 75%', once: true } });
    gsap.from('.cafe-intro__img img', { y: 32, opacity: 0, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.cafe-intro__img', start: 'top 78%', once: true } });
    mm.add('(min-width: 761px)', () => gsap.to('.cafe-intro__img img', { y: -18, ease: 'none', scrollTrigger: { trigger: '.cafe-intro', start: 'top bottom', end: 'bottom top', scrub: .7 } }));
    gsap.from('.tarjeta', { y: 24, opacity: 0, duration: .6, stagger: .14, ease: 'expo.out', scrollTrigger: { trigger: '.tarjetas', start: 'top 78%', once: true } });
    q('img[src*="cup.png"]').forEach((cup) => {
      if (cup.parentElement.querySelector('.cafe-vapor')) return;
      cup.insertAdjacentHTML('afterend', '<svg class="cafe-vapor" viewBox="0 0 90 80" aria-hidden="true"><path d="M24 68 C4 46 44 40 24 10"/><path d="M45 70 C25 48 65 38 45 8"/><path d="M66 68 C46 46 86 40 66 10"/></svg>');
    });
  }

  function initFacts() {
    mm.add('(min-width: 761px)', () => gsap.to('.facts-head img', { y: -10, duration: .85, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
    gsap.from('.facts-head img', { scale: .78, rotation: -9, opacity: 0, duration: .7, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.facts-head', start: 'top 82%', once: true } });
    gsap.from('.facts-head h2 > span', { y: 22, rotation: (i) => i % 2 ? 8 : -6, opacity: 0, duration: .7, stagger: .12, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.facts-head', start: 'top 82%', once: true } });
    gsap.from('.fact', { x: (i) => i % 2 ? 18 : -18, y: (i) => i * 4, opacity: 0, duration: .6, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.facts', start: 'top 80%', once: true } });
    const tally = document.querySelector('.fact__mil');
    if (tally) { const counter = { value: 0 }; gsap.to(counter, { value: 1000, duration: 1.6, ease: 'power1.out', snap: { value: 1 }, scrollTrigger: { trigger: tally, start: 'top 85%', once: true }, onUpdate: () => tally.textContent = `${counter.value}+` }); }
    const facts = q('.fact');
    const factsTrack = document.querySelector('.facts');
    const dots = document.querySelector('.facts-indicador');
    if (factsTrack && dots) {
      dots.innerHTML = facts.map(() => '<i></i>').join('');
      const markers = q('i', dots);
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) markers.forEach((marker, index) => marker.classList.toggle('activo', facts[index] === visible.target));
      }, { root: factsTrack, threshold: [.4, .65, .85] });
      facts.forEach((fact) => observer.observe(fact));
    }
    const motions = [
      (image) => gsap.to(image, { y: -8, repeat: 3, yoyo: true, duration: .18 }),
      (image) => gsap.to(image, { rotation: 8, transformOrigin: 'top left', yoyo: true, repeat: 1, duration: .2 }),
      (image) => gsap.fromTo(image, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .55 }),
      (image) => gsap.to(image, { rotation: 15, yoyo: true, repeat: 1, duration: .3 }),
      (image) => gsap.to(image, { y: -10, yoyo: true, repeat: 1, duration: .45 }),
      (image) => gsap.to(image, { y: -18, yoyo: true, repeat: 1, duration: .3, ease: 'back.out(2)' })
    ];
    mm.add('(hover: hover) and (pointer: fine)', () => {
      facts.slice(0, 6).forEach((fact, i) => {
        const image = fact.querySelector('.fact__img img');
        fact.addEventListener('mouseenter', () => motions[i](image));
      });
    });
  }

  function initSenales() {
    q('.senales li').forEach((item) => item.insertAdjacentHTML('beforeend', '<svg class="senales__check" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>'));
    gsap.from('.senales li', { x: -20, opacity: 0, duration: .45, stagger: .18, ease: 'expo.out', scrollTrigger: { trigger: '.senales ol', start: 'top 80%', once: true } });
    gsap.to('.senales__check path', { strokeDashoffset: 0, duration: .45, stagger: .18, delay: .35, scrollTrigger: { trigger: '.senales ol', start: 'top 80%', once: true } });
    mm.add('(min-width: 761px)', () => {
      gsap.to('.senales__img img:first-child', { rotation: 5, yoyo: true, repeat: -1, repeatDelay: 1.6, duration: 1.1, transformOrigin: '50% 20%', ease: 'sine.inOut' });
      gsap.to('.senales__img img:nth-child(2)', { y: -9, yoyo: true, repeat: -1, repeatDelay: 2.2, duration: .35, ease: 'back.out(1.7)' });
    });
    gsap.from('.senales__img p', { y: 20, scale: .7, opacity: 0, duration: .65, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.senales__img', start: 'top 75%', once: true } });
  }

  function initEventosVisita() {
    gsap.from('#proceso .encabezado__izq', { y: 24, opacity: 0, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: '#proceso', start: 'top 82%', once: true } });
    gsap.from('#eventos .eventos__txt > *', { y: 24, opacity: 0, duration: .7, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#eventos', start: 'top 78%', once: true } });
    gsap.from('.collage .foto', { x: (i) => i % 2 ? 28 : -28, y: (i) => i < 2 ? 20 : -20, rotation: (i) => i % 2 ? 3 : -3, opacity: 0, duration: .8, stagger: .13, ease: 'expo.out', scrollTrigger: { trigger: '.collage', start: 'top 78%', once: true } });
    const visitHeading = document.querySelector('.visita__top h2');
    const visitLabel = visitHeading.textContent.replace(/\s+/g, ' ').trim();
    visitHeading.setAttribute('aria-label', visitLabel);
    const visitLines = splitLines(visitHeading);
    gsap.from(visitLines, { yPercent: 115, rotation: (i) => i ? -1.5 : 1.5, duration: .85, stagger: .18, ease: 'expo.out', scrollTrigger: { trigger: '.visita__top', start: 'top 80%', once: true } });
    mm.add('(min-width: 761px)', () => gsap.to('.collage .foto:nth-child(odd)', { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: .7 } }));
    mm.add('(min-width: 761px)', () => gsap.to('.collage .foto:nth-child(even)', { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: .7 } }));
    gsap.from('.visita__foto .foto', { rotation: 8, opacity: 0, duration: .9, ease: 'back.out(1.25)', scrollTrigger: { trigger: '.visita__foto', start: 'top 80%', once: true } });
    gsap.from('.visita__foto img:last-child', { y: -50, rotation: -20, scale: .7, duration: .8, ease: 'bounce.out', scrollTrigger: { trigger: '.visita__foto', start: 'top 80%', once: true } });
    gsap.from('.dato', { y: 18, opacity: 0, duration: .5, stagger: .1, scrollTrigger: { trigger: '.datos', start: 'top 85%', once: true } });
    mm.add('(min-width: 761px)', () => gsap.to('.footer__marca img', { x: 12, y: -3, duration: .24, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
  }

  function initGlobal() {
    document.body.insertAdjacentHTML('beforeend', '<div class="grain" aria-hidden="true"></div><div class="cursor-pan" aria-hidden="true"></div>');
    // Asegura que cada botón conserve su etiqueta original y permite el roll en hover.
    q('.btn--rojo').forEach((button) => {
      if (button.querySelector('.btn__label')) return;
      const label = document.createElement('span'); label.className = 'btn__label'; label.textContent = button.textContent.trim();
      label.dataset.label = button.textContent.trim();
      button.textContent = ''; button.append(label);
    });
    q('.dato a').forEach((link) => {
      const arrow = link.textContent.match(/→$/);
      if (arrow) link.innerHTML = `${link.textContent.replace(/\s*→$/, '')} <span class="btn-arrow" aria-hidden="true">→</span>`;
    });
    const boilNodes = q('.plato__pizza, .plato__mascota, .anatomia__pizza, .facts-head img, .senales__img img, .cafe-intro__img img');
    boilNodes.forEach((node) => node.classList.add('line-boil'));
    const turbulence = document.querySelector('#line-boil feTurbulence');
    let seed = 1;
    const boilTimer = window.setInterval(() => { seed = seed % 99 + 1; turbulence.setAttribute('seed', seed); }, matchMedia('(max-width: 760px)').matches ? 240 : 120);
    window.addEventListener('pagehide', () => window.clearInterval(boilTimer), { once: true });
    mm.add('(hover: hover) and (pointer: fine)', () => {
      const cursor = document.querySelector('.cursor-pan');
      const move = (event) => gsap.to(cursor, { x: event.clientX, y: event.clientY, duration: .16, overwrite: 'auto' });
      const enter = (event) => { cursor.classList.add('visible'); cursor.classList.toggle('grande', Boolean(event.target.closest('a,button'))); cursor.classList.toggle('pizza', Boolean(event.target.closest('.foto,.plato__pizza,.anatomia__pizza'))); };
      const leave = (event) => { if (!event.relatedTarget) cursor.classList.remove('visible'); else { cursor.classList.toggle('grande', Boolean(event.relatedTarget.closest('a,button'))); cursor.classList.toggle('pizza', Boolean(event.relatedTarget.closest('.foto,.plato__pizza,.anatomia__pizza'))); } };
      window.addEventListener('mousemove', move); document.addEventListener('mouseover', enter); document.addEventListener('mouseout', leave);
      return () => { window.removeEventListener('mousemove', move); document.removeEventListener('mouseover', enter); document.removeEventListener('mouseout', leave); };
    });
    const band = document.querySelector('.banda__track');
    band.style.willChange = 'transform';
  }

  initLoader(); initHeader(); initHero(); initBanda(); initAnatomia(); initProceso(); initMenu(); initCafe(); initFacts(); initSenales(); initEventosVisita(); initGlobal();
})();

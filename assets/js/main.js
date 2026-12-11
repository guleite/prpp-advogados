/* Pinheiro Roberg Paraguassu Ponzi · animações e navegação */
(function () {
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temGsap = !!(window.gsap && window.ScrollTrigger);

  /* sem GSAP (CDN fora do ar): mostra tudo estático */
  if (!temGsap) root.classList.remove('js');

  /* ---------- rolagem suave ---------- */
  let lenis = null;
  if (temGsap) gsap.registerPlugin(ScrollTrigger);
  if (temGsap && window.Lenis && !calmo) {
    lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.__lenis = lenis;
  const irPara = (alvo, off = 0) => {
    if (lenis) lenis.scrollTo(alvo, { offset: off, duration: 1.3 });
    else {
      const y = typeof alvo === 'number' ? alvo : alvo.getBoundingClientRect().top + scrollY;
      scrollTo({ top: y + off, behavior: calmo ? 'auto' : 'smooth' });
    }
  };

  /* ---------- topo, menu e âncoras ---------- */
  const topo = $('.topo'), fab = $('.fab'), gaveta = $('.gaveta'), burger = $('.burger');
  const abrirGaveta = on => {
    if (!gaveta) return;
    gaveta.classList.toggle('is-on', on); gaveta.inert = !on;
    burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu');
    if (lenis) on ? lenis.stop() : lenis.start(); else d.body.style.overflow = on ? 'hidden' : '';
  };
  if (burger) burger.addEventListener('click', () => abrirGaveta(!gaveta.classList.contains('is-on')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && gaveta && gaveta.classList.contains('is-on')) { abrirGaveta(false); burger.focus(); } });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1), alvo = id && d.getElementById(id);
    if (!alvo) return;
    e.preventDefault(); abrirGaveta(false);
    if (id.startsWith('s-')) {
      const largo = innerWidth >= 900;
      irPara(largo ? $('.colunata') : alvo, largo ? -Math.max(0, (innerHeight - $('.colunata').offsetHeight) / 2) : -72);
      setTimeout(() => abrirSocio(alvo, true), largo ? 700 : 500);
    } else irPara(id === 'inicio' ? 0 : alvo, ['atuacao', 'processo', 'inicio'].includes(id) ? 0 : -8);
    history.replaceState(null, '', '#' + id);
  }));
  const cta = $('.cta'), claras = $$('.casa,.linha,.pubs,.cta');
  const aoRolar = () => {
    topo.classList.toggle('is-fixo', scrollY > 40);
    if (fab) {
      const noFim = cta && cta.getBoundingClientRect().top < innerHeight * .45;
      fab.classList.toggle('is-on', scrollY > innerHeight * .8 && !noFim);
      const y = innerHeight - 60;
      fab.classList.toggle('na-luz', claras.some(s => { const r = s.getBoundingClientRect(); return r.top < y && r.bottom > y; }));
    }
  };
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();

  /* item ativo do menu */
  const itens = $$('.menu a').map(a => [a, d.getElementById(a.hash.slice(1))]).filter(x => x[1]);
  const espia = () => {
    let at = null; const y = innerHeight * .4;
    itens.forEach(([a, s]) => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) at = a; });
    itens.forEach(([a]) => a === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', espia, { passive: true }); espia();

  /* ---------- sócios ---------- */
  const colunata = $('.colunata');
  function abrirSocio(s, on) {
    $$('.socio').forEach(x => {
      const abre = x === s && on;
      x.classList.toggle('is-open', abre);
      $('.socio__bt', x).setAttribute('aria-expanded', abre);
    });
    if (on) {
      const det = $('.socio__det', s);
      s.style.setProperty('--det', det.offsetHeight + 'px');
    }
    colunata.classList.toggle('tem-open', on);
    if (temGsap && innerWidth < 900) setTimeout(() => ScrollTrigger.refresh(), 750);
  }
  if (colunata) {
    $$('.socio').forEach(s => $('.socio__bt', s).addEventListener('click', () => abrirSocio(s, !s.classList.contains('is-open'))));
    if ('IntersectionObserver' in window && innerWidth < 900) {
      const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-vista', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
      $$('.socio').forEach(s => io.observe(s));
    }
  }

  /* ---------- dúvidas ---------- */
  $$('.duv details').forEach(det => {
    const sm = $('summary', det), cx = $('div', det);
    sm.addEventListener('click', e => {
      if (!temGsap || calmo) return;
      e.preventDefault(); gsap.killTweensOf(cx);
      if (det.open && !det.dataset.fecha) {
        det.dataset.fecha = 1;
        gsap.to(cx, { height: 0, duration: .45, ease: 'power3.inOut', onComplete() { det.open = false; delete det.dataset.fecha; gsap.set(cx, { clearProps: 'height' }); ScrollTrigger.refresh(); } });
      } else {
        delete det.dataset.fecha; det.open = true;
        gsap.fromTo(cx, { height: 0 }, { height: 'auto', duration: .55, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
      }
    });
  });

  /* mini emblema das áreas no celular: acende a face da área visível */
  const faces = $$('.fx[data-f]');
  const acende = i => faces.forEach(f => f.classList.toggle('is-on', +f.dataset.f === i));

  if (!temGsap) { acende(0); const it = $('.intro'); if (it) it.remove(); return; }

  /* ---------- abertura ---------- */
  const entraHero = () => {
    const tl = gsap.timeline();
    tl.fromTo('.hero__h1 .ln>span', { yPercent: 112 }, { yPercent: 0, duration: 1.15, stagger: .1, ease: 'power4.out' }, 0)
      .fromTo('.hero__colunas', { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 1.8, ease: 'power2.out' }, 0)
      .fromTo('.hero__gente img', { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.3, ease: 'power3.out' }, .15)
      .fromTo('.hero__nomes li', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .8, stagger: .12, ease: 'power3.out' }, .75)
      .fromTo(['.hero__sub>p', '.hero__acoes>*'], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, stagger: .12, ease: 'power3.out' }, .55);
    return tl;
  };
  const intro = $('.intro');
  if (calmo) { intro && intro.remove(); }
  else if (root.classList.contains('sem-intro')) { intro && intro.remove(); entraHero(); }
  else {
    if (lenis) lenis.stop();
    let saiu = false;
    const sai = () => { if (saiu) return; saiu = true; intro.remove(); if (lenis) lenis.start(); };
    gsap.timeline({ onComplete: sai })
      .to('.intro .it', { strokeDashoffset: 0, duration: 1, stagger: .09, ease: 'power2.inOut' })
      .to('.intro .if', { opacity: 1, duration: .4 }, '-=.3')
      .to('.intro .it', { opacity: 0, duration: .3 }, '<')
      .to('.intro__mark', { scale: 1.14, opacity: 0, duration: .5, ease: 'power2.in' }, '+=.2')
      .to('.intro__a', { xPercent: -60, yPercent: -60, duration: .95, ease: 'power3.inOut' }, '-=.2')
      .to('.intro__b', { xPercent: 60, yPercent: 60, duration: .95, ease: 'power3.inOut' }, '<')
      .add(entraHero(), '<+.25');
    setTimeout(sai, 6000);
  }

  /* brilho prata acompanha o ponteiro */
  if (matchMedia('(hover:hover)').matches && !calmo) {
    const alvo = { v: 40 };
    const vai = gsap.quickTo(alvo, 'v', { duration: 1.1, ease: 'power3.out', onUpdate: () => root.style.setProperty('--mx', alvo.v.toFixed(1) + '%') });
    const hero = $('.hero');
    const px = gsap.quickTo('.hero__gente', 'x', { duration: 1.2, ease: 'power3.out' });
    const cx = gsap.quickTo('.hero__colunas img', 'x', { duration: 1.5, ease: 'power3.out' });
    addEventListener('pointermove', e => {
      const k = e.clientX / innerWidth; vai(15 + k * 70);
      if (scrollY < innerHeight && innerWidth >= 900 && hero) { px((.5 - k) * 22); cx((k - .5) * 26); }
    }, { passive: true });
  }

  const mm = gsap.matchMedia();

  /* ---------- revelações gerais ---------- */
  if (!calmo) {
    ScrollTrigger.batch('[data-sobe]', { start: 'top 88%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .1, ease: 'power3.out' }) });
    $$('[data-linhas]').forEach(el => gsap.to(el, { clipPath: 'polygon(0% -10%, 150% -10%, 110% 112%, -40% 112%)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 84%', once: true }, onComplete: () => { el.style.clipPath = 'none'; } }));

    /* texto que acende palavra a palavra */
    $$('[data-scrub]').forEach(el => {
      el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
      gsap.fromTo($$('span', el), { opacity: .16 }, { opacity: 1, stagger: .5, duration: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 46%', scrub: .5 } });
    });

    /* profundidade do hero na rolagem */
    gsap.to('.hero__colunas', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__gente img', { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- atuação ---------- */
  const paineis = $$('.area'), fundos = $$('.areas__fundos img'), navs = $$('.areas__nav button');
  let atual = 0, z = 1;
  acende(0);
  const trocaArea = i => {
    if (i === atual) return; atual = i;
    paineis.forEach((p, k) => p.classList.toggle('is-on', k === i));
    navs.forEach((n, k) => n.classList.toggle('is-on', k === i));
    acende(i);
    const f = fundos[i]; z++;
    gsap.killTweensOf(f); gsap.set(f, { zIndex: z });
    gsap.fromTo(f, { clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%)', scale: 1.06 }, { clipPath: 'polygon(0% -110%, 210% 100%, 0% 100%)', scale: 1, duration: 1.15, ease: 'power3.inOut' });
  };
  mm.add('(min-width:900px) and (min-height:600px)', () => {
    const st = ScrollTrigger.create({
      trigger: '.areas', start: 'top top', end: 'bottom bottom',
      onUpdate: s => {
        const p = s.progress * 4; trocaArea(Math.min(3, Math.floor(p)));
        navs.forEach((n, k) => n.style.setProperty('--p', gsap.utils.clamp(0, 1, p - k).toFixed(3)));
      }
    });
    navs.forEach((n, k) => n.onclick = () => irPara(st.start + (st.end - st.start) * ((k + .12) / 4)));
    if (!calmo) gsap.fromTo('.areas__emb', { rotation: -8, scale: .86, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.areas', start: 'top 70%', end: 'top top', scrub: true } });
    return () => navs.forEach(n => n.onclick = null);
  });
  mm.add('(max-width:899px), (max-height:599px)', () => {
    /* cada área leva seu próprio emblema com a face acesa */
    const base = $('.facetas');
    const clones = paineis.map((p, i) => {
      const c = base.cloneNode(true); c.style.width = '64px'; c.style.marginBottom = '18px'; c.setAttribute('aria-hidden', 'true');
      $$('.fx[data-f]', c).forEach(f => f.classList.remove('is-on'));
      p.insertBefore(c, $('h3', p));
      ScrollTrigger.create({ trigger: c, start: 'top 82%', once: true, onEnter: () => $(`.fx[data-f="${i}"]`, c).classList.add('is-on') });
      return c;
    });
    if (!calmo) $$('.area__foto').forEach(f => gsap.fromTo(f, { clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%)' }, { clipPath: 'polygon(0% -110%, 210% 100%, 0% 100%)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 82%', once: true } }));
    let k = 0; const t = calmo ? 0 : setInterval(() => acende(k = (k + 1) % 4), 1600);
    return () => { clones.forEach(c => c.remove()); clearInterval(t); acende(atual); };
  });

  /* ---------- linha do processo penal ---------- */
  const linha = $('.linha'), trilho = $('.linha__trilho'), fases = $$('.fase'), lista = $('.fases');
  mm.add('(min-width:900px) and (min-height:600px) and (prefers-reduced-motion:no-preference)', () => {
    const svg = $('.linha__svg'), base = $('.base', svg), traco = $('.traco', svg);
    let nos = [], total = 0, comp = 0;
    const monta = () => {
      const H = innerHeight, hi = H * .45, lo = H * .60, W = trilho.scrollWidth, dy = lo - hi;
      comp = W - innerWidth;
      linha.style.height = (comp + H) + 'px';
      nos = fases.map((f, i) => [f.offsetLeft + lista.offsetLeft, i % 2 ? lo : hi]);
      let y = lo, p = `M-20 ${y}`;
      nos.forEach(([x, ny]) => { const f = x - 44; p += ` H${f - dy} L${f} ${ny} H${x}`; y = ny; });
      p += ` H${W + 40}`;
      base.setAttribute('d', p); traco.setAttribute('d', p);
      total = traco.getTotalLength();
      traco.style.strokeDasharray = total;
    };
    monta();
    ScrollTrigger.addEventListener('refreshInit', monta);
    const pinta = pr => {
      /* o traço avança até o ponto da tela em que o leitor está */
      const x = pr * comp + innerWidth * (.18 + .62 * pr);
      let a = 0, b = total;
      for (let i = 0; i < 14; i++) { const m = (a + b) / 2; traco.getPointAtLength(m).x < x ? a = m : b = m; }
      traco.style.strokeDashoffset = total - a;
      fases.forEach((f, i) => f.classList.toggle('is-on', nos[i][0] <= x));
    };
    const tw = gsap.to(trilho, { x: () => -comp, ease: 'none', scrollTrigger: { trigger: linha, start: 'top top', end: 'bottom bottom', scrub: .4, invalidateOnRefresh: true, onUpdate: s => pinta(s.progress), onRefresh: s => pinta(s.progress) } });
    gsap.fromTo('.linha__dupla', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: linha, start: 'top 55%', once: true } });
    pinta(0);
    return () => { ScrollTrigger.removeEventListener('refreshInit', monta); linha.style.height = ''; tw.kill(); gsap.set(trilho, { clearProps: 'transform' }); };
  });
  mm.add('(max-width:899px), (max-height:599px), (prefers-reduced-motion:reduce)', () => {
    ScrollTrigger.create({
      trigger: lista, start: 'top 62%', end: 'bottom 62%',
      onUpdate: s => {
        lista.style.setProperty('--p', s.progress.toFixed(3));
        const y = lista.offsetHeight * s.progress;
        fases.forEach(f => f.classList.toggle('is-on', f.offsetTop + 10 <= y));
      }
    });
  });

  if (!calmo) {
    /* ---------- sócios: cortina ---------- */
    if (innerWidth >= 900) gsap.from('.socio__fotos', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, stagger: .13, ease: 'power3.inOut', scrollTrigger: { trigger: '.colunata', start: 'top 72%', once: true } });

    /* ---------- mapa ---------- */
    const riscos = $$('.m-eixo path, .m-asas path:not(.sq), .m-lago path');
    riscos.forEach(p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
    gsap.set(['.m-agua', '.m-rot', '.m-asas .sq', '.m-pts .pt', '.m-nos'], { opacity: 0 });
    gsap.timeline({ scrollTrigger: { trigger: '.mapa', start: 'top 74%', once: true } })
      .to('.m-eixo path', { strokeDashoffset: 0, duration: 1.1, stagger: .12, ease: 'power2.inOut' })
      .to('.m-asas path:not(.sq)', { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, .3)
      .to('.m-asas .sq', { opacity: .34, duration: .9, stagger: .12 }, 1)
      .to('.m-lago path', { strokeDashoffset: 0, duration: 2, stagger: .14, ease: 'power1.inOut' }, .5)
      .to('.m-agua', { opacity: .7, duration: 1.4 }, 1.4)
      .to('.m-rot', { opacity: 1, duration: .8 }, 1.8)
      .to('.m-nos', { opacity: 1, duration: .6 }, 1.2)
      .to('.m-pts .pt', { opacity: 1, duration: .5, stagger: .1 }, 1.5);

    /* ---------- fita ---------- */
    mm.add('(min-width:900px)', () => {
      const tr = $('.fita__tr');
      gsap.fromTo(tr, { x: 0 }, { x: () => -Math.max(0, tr.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '.fita', start: 'top 92%', end: 'bottom 8%', scrub: .6, invalidateOnRefresh: true } });
    });

    /* ---------- grupo do contato e rodapé ---------- */
    gsap.from('.cta__grupo', { y: 90, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.cta__grupo', start: 'top 92%', once: true } });
    gsap.fromTo('.pe__risco path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: .15, ease: 'none', scrollTrigger: { trigger: '.pe', start: 'top 80%', end: 'bottom bottom', scrub: .6 } });
  } else {
    $$('.pe__risco path').forEach(p => { p.style.strokeDasharray = 'none'; });
  }

  /* ---------- publicações: capa segue o ponteiro ---------- */
  const olho = $('.pubs__olho');
  if (olho && matchMedia('(hover:hover) and (min-width:900px)').matches) {
    const im = $('img', olho);
    const qx = gsap.quickTo(olho, 'x', { duration: .7, ease: 'power3.out' }), qy = gsap.quickTo(olho, 'y', { duration: .7, ease: 'power3.out' });
    $$('.pubs__lista a').forEach(a => {
      const pre = new Image(); let pronto = false;
      a.addEventListener('pointerenter', () => {
        if (!pronto) { pre.src = a.dataset.img; pronto = true; }
        im.src = a.dataset.img;
        gsap.killTweensOf(olho, 'clipPath,opacity');
        gsap.set(olho, { opacity: 1 });
        gsap.fromTo(olho, { clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%)' }, { clipPath: 'polygon(0% -110%, 210% 100%, 0% 100%)', duration: .7, ease: 'power3.out' });
      });
    });
    const ls = $('.pubs__lista');
    ls.addEventListener('pointermove', e => {
      const w = olho.offsetWidth, h = olho.offsetHeight;
      const em = $('.pubs__lista em').getBoundingClientRect();
      qx(em.left - w - 34 + (e.clientX / innerWidth - .5) * 26); qy(Math.max(80, Math.min(innerHeight - h - 16, e.clientY - h * .55)));
    }, { passive: true });
    ls.addEventListener('pointerleave', () => gsap.to(olho, { opacity: 0, duration: .3 }));
  }

  addEventListener('load', () => ScrollTrigger.refresh());
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => ScrollTrigger.refresh());

  /* chegada direta por âncora */
  if (location.hash.length > 1) {
    const alvo = d.getElementById(location.hash.slice(1));
    if (alvo) setTimeout(() => { lenis ? lenis.scrollTo(alvo, { immediate: true, force: true }) : alvo.scrollIntoView(); }, 400);
  }
})();

/* João & Maria · movimento no molde da Aceno (/negocios/demos/aceno/js/comum.js), a pedido em 28/11/2026.
   GSAP 3.15.0, ScrollTrigger, SplitText e Lenis 1.3.26 vêm do jsDelivr, em versão fixa e com integridade.
   O <head> põe .anima, que esconde as entradas até o GSAP assumir; sem as bibliotecas, com movimento
   reduzido ou em ?still=1, a classe sai e tudo aparece parado, com a rolagem do navegador.
   O main.js usa: JMM.revelar() depois de desenhar, JMM.troca(cards) no filtro, JMM.travar(sim) na gaveta
   e JMM.rolar(el) nos atalhos. */
(function () {
  'use strict';
  var JMM = window.JMM = { revelar: function () {}, troca: function () {}, travar: function () {}, rolar: rolarNativo, lenis: null };
  var raiz = document.documentElement;
  var still = raiz.classList.contains('still');
  var G = window.gsap, ST = window.ScrollTrigger, SPLIT = window.SplitText;
  var LIMPA = 'transform,opacity,visibility,transition';
  var topo = document.getElementById('topo');
  var hero = document.getElementById('hero');

  function semAnima() { raiz.classList.remove('anima'); }
  function alturaTopo() { return topo ? topo.offsetHeight : 0; }
  function rolarNativo(el) {
    var y = el.getBoundingClientRect().top + scrollY - alturaTopo() - 12;
    scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /* ---------- o que não depende do GSAP ---------- */
  // letreiro e inclinação da foto só com o hero à vista e a aba aberta
  if (hero && 'IntersectionObserver' in window) {
    var heroVisto = true;
    function paraHero() { hero.classList.toggle('parado', !heroVisto || document.hidden); }
    new IntersectionObserver(function (es) { heroVisto = es[0].isIntersecting; paraHero(); }).observe(hero);
    document.addEventListener('visibilitychange', paraHero);
  }
  // foto do hero inclina com o mouse (como o símbolo da Aceno), até 6 graus
  var foto = hero && hero.querySelector('.hero__foto');
  if (foto && !still && matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    var quadro = 0, gx = 0, gy = 0;
    hero.addEventListener('pointermove', function (e) {
      var r = foto.getBoundingClientRect();
      gx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width));
      gy = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
      if (!quadro) quadro = requestAnimationFrame(function () {
        quadro = 0;
        foto.style.setProperty('--ry', (gx * 6).toFixed(2) + 'deg');
        foto.style.setProperty('--rx', (-gy * 6).toFixed(2) + 'deg');
      });
    });
    hero.addEventListener('pointerleave', function () { foto.style.setProperty('--ry', '0deg'); foto.style.setProperty('--rx', '0deg'); });
  }

  if (!G || !ST || still) { semAnima(); return; }
  G.registerPlugin(ST);
  if (SPLIT) G.registerPlugin(SPLIT);

  // blocos com título: o h2 sobe linha a linha por trás de uma máscara; o resto entra com fade e 24 px
  var CABECAS = '.cab, .natal__txt, .sob__txt, .loja__txt, .chegar__txt';
  // cards e blocos soltos: fade e 24 px, em lote, um depois do outro
  var SOLTOS = '.cat, .filtros, .vitrine__nota, .peca, .vitrine__pe, .natal__foto, .presente, .sob__form, .galeria img, .fatos > div, .faq details, .mapa, .rodape__col';
  var fontes = new Promise(function (ok) {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ok);
    setTimeout(ok, 1500);
  });
  var mov = null, refrescando = 0;
  function refresca() { clearTimeout(refrescando); refrescando = setTimeout(function () { ST.refresh(); }, 120); }

  function partes(el) {
    var out = [];
    Array.prototype.forEach.call(el.children, function (c) {
      if (c.tagName !== 'H2' && c.querySelector('h2')) out = out.concat(partes(c));
      else out.push(c);
    });
    return out;
  }
  function cabeca(el) {
    var pecas = partes(el).filter(function (p) { return !p.matches('ol.passos'); }), quebras = [];
    var tl = G.timeline({
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      onComplete: function () { quebras.forEach(function (s) { s.revert(); }); G.set(pecas, { clearProps: LIMPA }); G.set(el, { clearProps: 'opacity,visibility' }); }
    });
    pecas.forEach(function (p, i) {
      var quando = i ? '<0.14' : 0;
      if (p.tagName === 'H2' && SPLIT) {
        var s = SPLIT.create(p, { type: 'lines', mask: 'lines', linesClass: 'linha' });
        quebras.push(s);
        tl.from(s.lines, { yPercent: 125, duration: 1, ease: 'expo.out', stagger: .1 }, quando);
      } else {
        G.set(p, { transition: 'none' });
        tl.from(p, { opacity: 0, y: 24, duration: .7, ease: 'power3.out' }, quando);
      }
    });
    G.set(el, { opacity: 1 });
  }
  function blocos(lista) {
    G.set(lista, { opacity: 0, y: 24, transition: 'none' });
    ST.batch(lista, {
      start: 'top 90%', once: true,
      onEnter: function (lote) {
        // num salto (link, Tab), o que já ficou para trás aparece na hora e não segura a fila
        var vistos = lote.filter(function (e) { return e.getBoundingClientRect().bottom > 0; });
        var passados = lote.filter(function (e) { return vistos.indexOf(e) < 0; });
        if (passados.length) G.set(passados, { clearProps: LIMPA });
        if (vistos.length) G.to(vistos, { opacity: 1, y: 0, duration: .7, ease: 'power3.out', stagger: Math.min(.08, .6 / vistos.length), overwrite: true, clearProps: LIMPA });
      }
    });
  }
  function prepara(raizEl) {
    var esta = mov, cabs = [], soltos = [];
    (raizEl || document).querySelectorAll(CABECAS).forEach(function (el) { if (!esta.feitos.has(el)) { esta.feitos.add(el); cabs.push(el); } });
    (raizEl || document).querySelectorAll(SOLTOS).forEach(function (el) { if (!esta.feitos.has(el)) { esta.feitos.add(el); soltos.push(el); } });
    if (soltos.length) blocos(soltos);
    if (cabs.length) {
      G.set(cabs, { opacity: 0 });
      fontes.then(function () { if (mov === esta) esta.ctx.add(function () { cabs.forEach(cabeca); }); refresca(); });
    }
  }

  // entrada do hero: o título sobe linha a linha, o resto vem atrás; a foto assenta de leve
  function entraHero() {
    var txt = hero && hero.querySelector('.hero__txt');
    if (!txt) return;
    var h1 = txt.querySelector('h1'), resto = [].slice.call(txt.children).filter(function (c) { return c !== h1; });
    var img = hero.querySelector('.hero__foto img');
    fontes.then(function () {
      var s = SPLIT ? SPLIT.create(h1, { type: 'lines', mask: 'lines', linesClass: 'linha' }) : null;
      var tl = G.timeline({ onComplete: function () { if (s) s.revert(); G.set(resto.concat(h1, txt), { clearProps: LIMPA }); } });
      G.set(txt, { opacity: 1 });
      if (s) tl.from(s.lines, { yPercent: 125, duration: 1.1, ease: 'expo.out', stagger: .12 }, .05);
      else tl.from(h1, { opacity: 0, y: 24, duration: .8, ease: 'power3.out' }, .05);
      tl.from(resto, { opacity: 0, y: 20, duration: .8, ease: 'power3.out', stagger: .1 }, .25);
      if (img) tl.from(img, { scale: 1.08, duration: 1.6, ease: 'expo.out', clearProps: 'transform' }, 0);
    });
  }

  // botão magnético: segue o mouse até 8 px e volta com mola
  function magnetico(b) {
    G.set(b, { '--mx': '0px', '--my': '0px' });
    b.classList.add('magnetico');
    function segue(e) {
      if (e.pointerType === 'touch') return;
      var r = b.getBoundingClientRect();
      var ax = parseFloat(G.getProperty(b, '--mx')) || 0, ay = parseFloat(G.getProperty(b, '--my')) || 0;
      var x = (e.clientX - (r.left - ax + r.width / 2)) / (r.width / 2) * 8;
      var y = (e.clientY - (r.top - ay + r.height / 2)) / (r.height / 2) * 8;
      var d = Math.hypot(x, y);
      if (d > 8) { x = x / d * 8; y = y / d * 8; }
      G.to(b, { '--mx': x + 'px', '--my': y + 'px', duration: .35, ease: 'power3.out', overwrite: 'auto' });
    }
    function solta() { G.to(b, { '--mx': '0px', '--my': '0px', duration: 1, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' }); }
    b.addEventListener('pointermove', segue);
    b.addEventListener('pointerleave', solta);
    return function () {
      b.removeEventListener('pointermove', segue); b.removeEventListener('pointerleave', solta);
      b.classList.remove('magnetico'); b.style.removeProperty('--mx'); b.style.removeProperty('--my');
    };
  }

  // trilha dos passos do sob medida: a linha tracejada desce com a rolagem e cada círculo acende quando
  // ela chega nele. Sem movimento, o CSS já mostra tudo aceso.
  function trilha(ol) {
    var itens = [].slice.call(ol.querySelectorAll('.passo')), marcos = [];
    function mede() {
      var cs = getComputedStyle(ol, '::after'), r = ol.getBoundingClientRect();
      var ini = parseFloat(cs.top) || 0, fim = parseFloat(cs.bottom) || 0, tam = r.height - ini - fim;
      marcos = itens.map(function (li) {
        var c = li.querySelector('.passo__n').getBoundingClientRect();
        return tam > 0 ? (c.top + c.height / 2 - r.top - ini) / tam : 0;
      });
    }
    function acende(p) { itens.forEach(function (li, i) { li.classList.toggle('aceso', p >= marcos[i] - .01); }); }
    ol.classList.add('trilha');
    mede();
    G.fromTo(ol, { '--traco': 0 }, {
      '--traco': 1, ease: 'none',
      scrollTrigger: { trigger: ol, start: 'top 75%', end: 'bottom 55%', scrub: .5, onRefresh: mede },
      onUpdate: function () { acende(this.progress()); }
    });
    acende(0);
    return function () { ol.classList.remove('trilha'); ol.style.removeProperty('--traco'); itens.forEach(function (li) { li.classList.remove('aceso'); }); };
  }

  JMM.revelar = function (raizEl) { if (mov) mov.ctx.add(function () { prepara(raizEl); }); refresca(); };
  // filtro da vitrine: os cards novos entram em cascata
  JMM.troca = function (els) {
    if (!mov || !els.length) return;
    els.forEach(function (e) { mov.feitos.add(e); });
    G.fromTo(els, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .55, ease: 'power3.out', stagger: Math.min(.05, .5 / els.length), clearProps: LIMPA });
    refresca();
  };

  var mm = G.matchMedia();
  mm.add({ mexe: '(prefers-reduced-motion: no-preference)', calmo: '(prefers-reduced-motion: reduce)' }, function (ctx) {
    if (!ctx.conditions.mexe) { semAnima(); return; }
    var esta = mov = { ctx: ctx, feitos: new WeakSet() };
    var lenis = null, raf = null;
    if (window.Lenis) {
      // dentro da gaveta da lista e do menu aberto, a roda rola o próprio painel
      lenis = JMM.lenis = new window.Lenis({
        prevent: function (n) { return n.classList.contains('gaveta__corpo') || n.classList.contains('gaveta') || (n.id === 'menu' && n.classList.contains('aberto')); }
      });
      lenis.on('scroll', ST.update);
      raf = function (t) { lenis.raf(t * 1000); };
      G.ticker.add(raf);
      G.ticker.lagSmoothing(0);
      JMM.travar = function (sim) { if (sim) lenis.stop(); else lenis.start(); };
      JMM.rolar = function (el) { lenis.scrollTo(el.getBoundingClientRect().top + lenis.animatedScroll - alturaTopo() - 12); };
    }
    entraHero();
    prepara(document);
    var desfazTrilha = [];
    document.querySelectorAll('ol.passos').forEach(function (ol) { if (ol.querySelector('.passo')) desfazTrilha.push(trilha(ol)); });
    semAnima();
    return function () {
      desfazTrilha.forEach(function (f) { f(); });
      if (mov === esta) mov = null;
      if (lenis) { G.ticker.remove(raf); G.ticker.lagSmoothing(500, 33); lenis.destroy(); JMM.lenis = null; JMM.travar = function () {}; JMM.rolar = rolarNativo; }
    };
  });
  mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', function () {
    var desfaz = [];
    document.querySelectorAll('[data-ima]').forEach(function (b) { desfaz.push(magnetico(b)); });
    return function () { desfaz.forEach(function (f) { f(); }); };
  });

  // links para dentro da página: com o Lenis, a rolagem até a seção é a dele, descontando o topo
  document.addEventListener('click', function (e) {
    if (!JMM.lenis || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hash.length < 2) return;
    var alvo = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!alvo) return;
    e.preventDefault();
    var teclado = e.detail === 0;
    if (alvo.tagName === 'DETAILS') alvo.open = true;
    JMM.lenis.scrollTo(alvo.getBoundingClientRect().top + JMM.lenis.animatedScroll - alturaTopo() - 12, {
      force: true,
      onComplete: function () {
        if (!teclado) return;
        if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
        alvo.focus({ preventScroll: true });
      }
    });
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
  });
})();

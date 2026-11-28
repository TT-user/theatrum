/* João & Maria · prévia Theatrum
   Vitrine com lista de pedido (localStorage jm-lista) que sai mastigada no WhatsApp. */
(function () {
  'use strict';
  var C = window.JM || {};
  var STILL = document.documentElement.classList.contains('still');
  var MOVE = !STILL && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CAT_NOME = { moveis: 'Móveis', mesa: 'Mesa posta', decoracao: 'Decoração' };
  var PECAS = [], POR_ID = {}, CATS = [];
  var filtroAtual = 'todas';

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // [texto] vira placeholder amarelo
  function ph(t) { return esc(t).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>'); }
  function zap(msg) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg); }
  function ola() { return C.dona ? 'Olá, ' + C.dona + '!' : 'Olá!'; }
  function valor(v) {
    if (v == null) return '<span class="ph">[valor a confirmar]</span>';
    return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function foto(p, sizes) {
    var s = 'assets/pecas/' + p.foto + '-320.webp';
    var set = s + ' 320w' + (p.grande ? ', assets/pecas/' + p.foto + '-480.webp 480w' : '');
    return '<img src="' + s + '" srcset="' + set + '" sizes="' + (sizes || '(max-width: 760px) 50vw, 25vw') + '" width="320" height="400" loading="' + (STILL ? 'eager' : 'lazy') + '" alt="' + esc(p.nome) + '">';
  }

  /* Modo QA: todas as imagens já na abertura */
  if (STILL) $$('img[loading]').forEach(function (i) { i.loading = 'eager'; });

  /* Links de WhatsApp com mensagem pronta */
  $$('[data-zap]').forEach(function (a) {
    a.href = zap(a.getAttribute('data-zap').replace(/^Olá!/, ola()));
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* Dados do config.js (null = placeholder) */
  var PH_CFG = { horario: '[horário de funcionamento]', pagamento: '[formas de pagamento]', cnpj: '[CNPJ]', entrega: '[entrega]' };
  $$('[data-cfg]').forEach(function (el) {
    var k = el.getAttribute('data-cfg');
    el.innerHTML = C[k] ? esc(C[k]) : '<span class="ph">' + PH_CFG[k] + '</span>';
  });

  /* Sob medida: false no config.js tira a seção, os links e o caminho da lista vazia */
  if (C.sobMedida === false) $$('[data-sob]').forEach(function (el) { el.remove(); });
  if (C.sobMedida === true) $$('.sob__aviso').forEach(function (el) { el.remove(); });

  /* Menu do celular */
  var menu = $('#menu'), bMenu = $('.topo__menu');
  bMenu.addEventListener('click', function () {
    var ab = bMenu.getAttribute('aria-expanded') !== 'true';
    bMenu.setAttribute('aria-expanded', ab); menu.classList.toggle('aberto', ab);
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { bMenu.setAttribute('aria-expanded', 'false'); menu.classList.remove('aberto'); }); });

  /* Hero do tamanho da tela no computador */
  function medeAcima() {
    var h = $('#hero'), l = $('.letreiro');
    document.documentElement.style.setProperty('--acima', Math.round(h.getBoundingClientRect().top + scrollY + l.offsetHeight) + 'px');
  }
  medeAcima(); addEventListener('resize', medeAcima); addEventListener('load', medeAcima);

  /* Aviso curto */
  var aviso = $('#aviso'), tAviso;
  function avisa(t) { aviso.textContent = t; aviso.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove('ver'); }, 2200); }

  /* ---------- Lista ---------- */
  var lista = [];
  try { lista = JSON.parse(localStorage.getItem('jm-lista') || '[]'); } catch (e) { lista = []; }
  function salva() { try { localStorage.setItem('jm-lista', JSON.stringify(lista)); } catch (e) {} }
  function naLista(id) { for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i]; return null; }
  function adiciona(id, quieto) {
    if (!POR_ID[id]) return;
    var it = naLista(id);
    if (!it) lista.push({ id: id, q: 1 });
    salva(); atualiza();
    if (!quieto) avisa('“' + POR_ID[id].nome + '” está na sua lista');
  }
  function remove(id) { lista = lista.filter(function (i) { return i.id !== id; }); salva(); atualiza(); }
  function qtd(id, d) { var it = naLista(id); if (!it) return; it.q = Math.max(1, Math.min(20, it.q + d)); salva(); atualiza(); }
  function total() { return lista.reduce(function (s, i) { return s + (POR_ID[i.id] ? i.q : 0); }, 0); }

  function atualiza() {
    lista = lista.filter(function (i) { return POR_ID[i.id]; });
    var n = total();
    $$('[data-conta]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
    $$('.peca__add').forEach(function (b) {
      var on = !!naLista(b.getAttribute('data-id'));
      b.setAttribute('aria-pressed', on);
      b.innerHTML = '<svg aria-hidden="true"><use href="#i-' + (on ? 'ok' : 'mais') + '"/></svg><span>' + (on ? 'Na lista' : 'Pôr na lista') + '</span>';
    });
    desenhaLista();
  }

  var corpo = $('#lista-corpo'), formLista = $('#lista-form');
  function desenhaLista() {
    if (!lista.length) {
      formLista.hidden = true;
      corpo.innerHTML = '<div class="vazio"><p>Sua lista está vazia.</p><small>Escolha por onde começar:</small><div class="vazio__caminhos">' +
        '<button type="button" data-vai="moveis">Ver móveis em madeira e ferro</button>' +
        '<button type="button" data-vai="natal">Ver peças para o Natal</button>' +
        (C.sobMedida === false ? '' : '<button type="button" data-vai="sob-medida">Perguntar sobre peça sob medida</button>') + '</div></div>';
      return;
    }
    formLista.hidden = false;
    corpo.innerHTML = lista.map(function (i) {
      var p = POR_ID[i.id];
      return '<div class="item">' + foto(p, '64px') + '<div><b>' + esc(p.nome) + '</b><small>' + (p.valor == null ? 'valor a confirmar' : valor(p.valor)) + '</small></div>' +
        '<div class="qtd" role="group" aria-label="Quantidade de ' + esc(p.nome) + '">' +
        '<button type="button" data-q="-1" data-id="' + i.id + '" aria-label="' + (i.q > 1 ? 'Diminuir' : 'Tirar da lista') + '">' + (i.q > 1 ? '−' : '×') + '</button>' +
        '<span>' + i.q + '</span><button type="button" data-q="1" data-id="' + i.id + '" aria-label="Aumentar">+</button></div></div>';
    }).join('');
  }
  corpo.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-q')) {
      var id = b.getAttribute('data-id'), d = +b.getAttribute('data-q'), it = naLista(id);
      if (d < 0 && it && it.q === 1) remove(id); else qtd(id, d);
    } else if (b.hasAttribute('data-vai')) {
      var v = b.getAttribute('data-vai'); fechaLista();
      if (v === 'sob-medida') location.hash = '#sob-medida'; else { filtra(v); $('#pecas').scrollIntoView({ behavior: MOVE ? 'smooth' : 'auto' }); }
    }
  });

  formLista.addEventListener('submit', function (e) {
    e.preventDefault();
    var nome = formLista.nome.value.trim(), rec = (formLista.querySelector('[name=receber]:checked') || {}).value;
    var linhas = [ola() + ' Montei esta lista no site da João & Maria e quero saber valores e disponibilidade:', ''];
    lista.forEach(function (i, n) { linhas.push((n + 1) + ') *' + POR_ID[i.id].nome + '* (' + i.q + (i.q > 1 ? ' unidades' : ' unidade') + ')'); });
    linhas.push('');
    if (nome) linhas.push('*Nome:* ' + nome);
    if (rec) linhas.push('*Recebimento:* ' + rec);
    window.open(zap(linhas.join('\n')), '_blank', 'noopener');
  });

  var gaveta = $('#gaveta'), ultimoFoco = null;
  function abreLista() {
    ultimoFoco = document.activeElement; gaveta.hidden = false; document.body.style.overflow = 'hidden';
    $('.gaveta__painel').focus();
  }
  function fechaLista() { gaveta.hidden = true; document.body.style.overflow = ''; if (ultimoFoco) ultimoFoco.focus(); }
  $$('[data-abre-lista]').forEach(function (b) { b.addEventListener('click', abreLista); });
  $$('[data-fecha-lista]').forEach(function (b) { b.addEventListener('click', fechaLista); });
  document.addEventListener('keydown', function (e) {
    if (gaveta.hidden) return;
    if (e.key === 'Escape') fechaLista();
    if (e.key === 'Tab') { // foco preso na gaveta
      var f = $$('button, input, a[href]', gaveta).filter(function (x) { return x.offsetParent; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Vitrine ---------- */
  function filtra(id) {
    filtroAtual = id;
    $$('.filtro').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-f') === id); });
    desenhaVitrine();
  }
  function desenhaVitrine() {
    var cat = CATS.filter(function (c) { return c.id === filtroAtual; })[0];
    var vis = PECAS.filter(function (p) {
      if (filtroAtual === 'todas') return true;
      return cat && cat.porTag ? p.tags.indexOf(cat.id) > -1 : p.categoria === filtroAtual;
    });
    $('#vitrine').innerHTML = vis.map(function (p) {
      var on = !!naLista(p.id);
      var msg = ola() + ' Vi no site da João & Maria a peça *' + p.nome + '* e quero saber o valor e se tem disponível.';
      return '<article class="peca">' +
        '<div class="peca__foto">' + foto(p) + (p.tags.indexOf('natal') > -1 ? '<span class="peca__selo">Natal</span>' : '') + '</div>' +
        '<div><p class="peca__cat">' + CAT_NOME[p.categoria] + '</p><h3>' + esc(p.nome) + '</h3></div>' +
        '<p class="peca__mat">' + esc(p.material) + '</p>' +
        '<p class="peca__valor">' + valor(p.valor) + '</p>' +
        '<div class="peca__acoes"><button type="button" class="peca__add" data-id="' + p.id + '" aria-pressed="' + on + '"></button>' +
        '<a class="peca__zap" href="' + zap(msg) + '" target="_blank" rel="noopener" aria-label="Perguntar sobre ' + esc(p.nome) + ' no WhatsApp"><svg aria-hidden="true"><use href="#i-zap"/></svg></a></div>' +
        '</article>';
    }).join('');
    atualiza();
  }
  $('#vitrine').addEventListener('click', function (e) {
    var b = e.target.closest('.peca__add'); if (!b) return;
    var id = b.getAttribute('data-id');
    if (naLista(id)) { remove(id); avisa('Tirei da sua lista'); } else adiciona(id);
  });

  function monta(d) {
    CATS = d.categorias;
    PECAS = d.pecas.filter(function (p) { return p.ativo !== false; });
    PECAS.forEach(function (p) { p.tags = p.tags || []; POR_ID[p.id] = p; });

    $('#cats').innerHTML = CATS.map(function (c) {
      var fotoPeca = PECAS.filter(function (x) { return x.foto === c.foto; })[0] || {};
      return '<button type="button" class="cat rv" data-f="' + c.id + '">' + foto({ foto: c.foto, grande: fotoPeca.grande, nome: '' }, '(max-width: 900px) 50vw, 25vw').replace('alt=""', 'alt="" aria-hidden="true"') +
        '<span class="cat__txt"><b>' + esc(c.nome) + '</b><span>' + esc(c.texto) + '</span><i>Ver peças <svg aria-hidden="true"><use href="#i-seta"/></svg></i></span></button>';
    }).join('');
    $('#cats').addEventListener('click', function (e) {
      var b = e.target.closest('.cat'); if (!b) return;
      filtra(b.getAttribute('data-f'));
      $('#filtros').scrollIntoView({ behavior: MOVE ? 'smooth' : 'auto', block: 'start' });
    });

    function conta(c) { return PECAS.filter(function (p) { return c.porTag ? p.tags.indexOf(c.id) > -1 : p.categoria === c.id; }).length; }
    $('#filtros').innerHTML = '<button type="button" role="tab" class="filtro" data-f="todas" aria-selected="true">Todas<small>' + PECAS.length + '</small></button>' +
      CATS.map(function (c) { return '<button type="button" role="tab" class="filtro" data-f="' + c.id + '" aria-selected="false">' + esc(c.curto) + '<small>' + conta(c) + '</small></button>'; }).join('');
    $('#filtros').addEventListener('click', function (e) { var b = e.target.closest('.filtro'); if (b) filtra(b.getAttribute('data-f')); });

    $('#presentes').innerHTML = (d.presentes || []).map(function (g, n) {
      var ps = g.ids.map(function (id) { return POR_ID[id]; }).filter(Boolean);
      return '<div class="presente rv"><h3>' + esc(g.titulo) + '</h3><p>' + esc(g.texto) + '</p>' +
        '<div class="presente__itens">' + ps.slice(0, 3).map(function (p) { return foto(p, '64px').replace('alt="', 'title="' + esc(p.nome) + '" alt="'); }).join('') + '</div>' +
        '<button type="button" class="btn btn--cobre" data-presente="' + n + '"><svg aria-hidden="true"><use href="#i-mais"/></svg>Pôr na minha lista</button></div>';
    }).join('');
    $('#presentes').addEventListener('click', function (e) {
      var b = e.target.closest('[data-presente]'); if (!b) return;
      var g = d.presentes[+b.getAttribute('data-presente')];
      g.ids.forEach(function (id) { adiciona(id, true); });
      avisa(g.ids.length + ' peças na sua lista');
    });

    desenhaVitrine();
    observa();
  }

  fetch('data/pecas.json?v=1').then(function (r) { return r.json(); }).then(monta).catch(function () {
    $('#vitrine').innerHTML = '<p>Não consegui carregar as peças. <a href="' + zap(ola() + ' Vim pelo site da João & Maria e quero ver as peças.') + '">Pergunte pelo WhatsApp</a>.</p>';
  });

  /* ---------- Sob medida ---------- */
  var sob = $('#sob-form');
  sob.addEventListener('change', function () { $('#sob-erro').hidden = true; });
  sob.addEventListener('submit', function (e) {
    e.preventDefault();
    var peca = (sob.querySelector('[name=peca]:checked') || {}).value;
    if (!peca) { $('#sob-erro').hidden = false; sob.querySelector('[name=peca]').focus(); return; }
    var lugar = (sob.querySelector('[name=lugar]:checked') || {}).value, med = sob.medida.value.trim();
    var l = [ola() + ' Vim pelo site da João & Maria. Vocês fazem peça sob medida? Pensei em:', '', '*Peça:* ' + peca];
    if (lugar) l.push('*Ambiente:* ' + lugar);
    l.push('*Medida aproximada:* ' + (med || 'ainda não sei'));
    l.push('', 'Se der para fazer, mando uma foto do espaço aqui.');
    window.open(zap(l.join('\n')), '_blank', 'noopener');
  });

  /* ---------- Dúvidas ---------- */
  fetch('data/faq.json?v=1').then(function (r) { return r.json(); }).then(function (d) {
    $('#faq').innerHTML = d.duvidas.filter(function (q) { return !(q.sob && C.sobMedida === false); }).map(function (q) {
      return '<details id="duvida-' + q.id + '"><summary>' + esc(q.p) + '</summary><p>' + ph(q.r) + '</p></details>';
    }).join('');
    if (STILL) $$('#faq details').forEach(function (x) { x.open = true; });
    var h = location.hash, alvo = h && document.getElementById(h.slice(1));
    if (alvo && alvo.tagName === 'DETAILS') { alvo.open = true; alvo.scrollIntoView(); }
  }).catch(function () {});
  addEventListener('hashchange', function () { var a = document.getElementById(location.hash.slice(1)); if (a && a.tagName === 'DETAILS') a.open = true; });

  /* ---------- Rota pelas coordenadas do config.js ---------- */
  if (C.geo) $$('[data-rota]').forEach(function (a) { a.href = 'https://www.google.com/maps/dir/?api=1&destination=' + C.geo.lat + ',' + C.geo.lng; });

  /* ---------- Mapa e fachada (Street View) só no clique ---------- */
  var mapa = $('#mapa');
  function srcMapa(tipo) {
    var g = C.geo, s = C.streetView;
    if (tipo === 'fachada' && s && g) {
      return 'https://www.google.com/maps/embed?pb=!4v1764300000000!6m8!1m7!1s' + s.pano + '!2m2!1d' + g.lat + '!2d' + g.lng + '!3f' + s.direcao + '!4f' + s.inclinacao + '!5f0.78';
    }
    var q = g ? g.lat + ',' + g.lng : encodeURIComponent(C.endereco + ', ' + C.bairro);
    return 'https://www.google.com/maps?q=' + q + '&z=17&output=embed';
  }
  if (!C.streetView) $$('[data-mapa="fachada"]', mapa).forEach(function (b) { b.remove(); });
  mapa.addEventListener('click', function (e) {
    var b = e.target.closest('[data-mapa]'); if (!b) return;
    var tipo = b.getAttribute('data-mapa'), fr = $('iframe', mapa);
    if (!fr) {
      fr = document.createElement('iframe');
      fr.loading = 'lazy'; fr.referrerPolicy = 'no-referrer-when-downgrade'; fr.allowFullscreen = true;
      mapa.insertBefore(fr, mapa.firstChild);
    }
    fr.title = tipo === 'fachada' ? 'Fachada da loja João & Maria no Street View' : 'Mapa da loja João & Maria';
    fr.src = srcMapa(tipo);
    mapa.classList.add('aberto');
    $$('[data-mapa]', mapa).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    var outro = $('[data-mapa]:not([aria-pressed="true"])', mapa); if (outro) outro.focus();
  });

  /* ---------- Barra flutuante depois da primeira tela ---------- */
  var flutua = $('#flutua'), hero = $('#hero');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var fora = !es[0].isIntersecting;
      flutua.classList.toggle('ver', fora); document.body.classList.toggle('barra', fora);
      if (fora) flutua.removeAttribute('inert'); else flutua.setAttribute('inert', '');
    }, { threshold: 0.05 }).observe(hero);
  }

  /* ---------- Menu acende a seção à vista ---------- */
  var links = $$('a', menu);
  if ('IntersectionObserver' in window) {
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Entradas ---------- */
  function observa() {
    var els = $$('.rv:not(.dentro)');
    if (!MOVE || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('dentro'); }); return; }
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dentro'); io2.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io2.observe(e); });
  }
  $$('.secao h2, .fatos > div, .galeria img, .natal__foto, .sob__form, .mapa').forEach(function (e) { e.classList.add('rv'); });
  observa();
})();

/* João & Maria · prévia Theatrum
   Vitrine com lista de pedido (localStorage jm-lista) que sai mastigada no WhatsApp. */
(function () {
  'use strict';
  var C = window.JM || {};
  var STILL = document.documentElement.classList.contains('still');
  var MOVE = !STILL && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CAT_NOME = { moveis: 'Móveis', mesa: 'Mesa posta', decoracao: 'Decoração' };
  var PECAS = [], POR_ID = {}, CATS = [];
  var filtroAtual = 'todas', vitrinePronta = false;
  // movimento (js/movimento.js); sem ele, o básico continua funcionando
  // de onde vêm as peças (js/estoque.js): 'supabase', 'demo' ou 'arquivo'
  var EST = window.JMEstoque, MODO = EST ? EST.modoSite : 'arquivo';
  var JMM = window.JMM || { revelar: function () {}, troca: function () {}, travar: function () {}, rolar: function (el) { el.scrollIntoView(); } };

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // [texto] vira placeholder amarelo
  function ph(t) { return esc(t).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>'); }
  function zap(msg) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg); }
  function ola() { return C.dona ? 'Olá, ' + C.dona + '!' : 'Olá!'; }
  // sem valor: na prévia (arquivo) é placeholder; com o painel, foi a loja que preferiu não pôr
  function valor(v) {
    if (v == null) return MODO === 'arquivo' ? '<span class="ph">[valor a confirmar]</span>' : 'Consulte o valor';
    return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function foto(p, sizes) {
    var lazy = STILL ? 'eager' : 'lazy';
    if (!/^[a-z0-9-]+$/.test(p.foto || '')) {
      // foto do painel (Supabase ou demonstração) ou caminho do site: um tamanho só, já reduzido no envio
      var url = EST ? EST.urlFoto(p.foto, '') : '';
      if (!url) return '<span class="sem-foto" role="img" aria-label="' + esc(p.nome) + '"><svg aria-hidden="true"><use href="#jm-telhado"/></svg></span>';
      return '<img src="' + esc(url) + '" width="320" height="400" loading="' + lazy + '" decoding="async" alt="' + esc(p.nome) + '">';
    }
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
    var topo = Math.round(h.getBoundingClientRect().top + scrollY);
    document.documentElement.style.setProperty('--hero-topo', topo + 'px');
    document.documentElement.style.setProperty('--acima', topo + l.offsetHeight + 'px');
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
  function maximo(id) { var p = POR_ID[id]; return Math.max(1, Math.min(20, p && p.estoque ? p.estoque : 20)); }
  function qtd(id, d) {
    var it = naLista(id); if (!it) return;
    var m = maximo(id);
    if (d > 0 && it.q >= m) { avisa(m === 1 ? 'A loja tem 1 unidade desta peça' : 'A loja tem ' + m + ' unidades desta peça'); return; }
    it.q = Math.max(1, Math.min(m, it.q + d)); salva(); atualiza();
  }
  function total() { return lista.reduce(function (s, i) { return s + (POR_ID[i.id] ? i.q : 0); }, 0); }

  function atualiza() {
    lista = lista.filter(function (i) { return POR_ID[i.id]; });
    lista.forEach(function (i) { i.q = Math.min(i.q, maximo(i.id)); });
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
      return '<div class="item">' + foto(p, '64px') + '<div><b>' + esc(p.nome) + '</b><small>' + (p.valor == null ? (MODO === 'arquivo' ? 'valor a confirmar' : 'consulte o valor') : valor(p.valor)) + '</small></div>' +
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
      if (v === 'sob-medida') JMM.rolar($('#sob-medida')); else { filtra(v); JMM.rolar($('#pecas')); }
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
    ultimoFoco = document.activeElement; gaveta.hidden = false; document.body.style.overflow = 'hidden'; JMM.travar(true);
    $('.gaveta__painel').focus();
  }
  function fechaLista() { gaveta.hidden = true; document.body.style.overflow = ''; JMM.travar(false); if (ultimoFoco) ultimoFoco.focus(); }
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
      return cat && cat.porNatal ? p.natal : p.categoria === filtroAtual;
    });
    if (!vis.length) {
      $('#vitrine').innerHTML = '<div class="vitrine__vazia"><p>' + (PECAS.length ? 'Agora não tem peça desta categoria em estoque.' : 'As peças da vitrine esgotaram por agora.') + '</p>' +
        '<small>A loja responde no WhatsApp o que chegou e o que dá para encomendar.</small><div>' +
        (PECAS.length ? '<button type="button" class="btn btn--escuro" data-ver-todas>Ver todas as peças</button>' : '') +
        '<a class="btn btn--cobre" href="' + zap(ola() + ' Vim pelo site da João & Maria e quero saber o que chegou na loja.') + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-zap"/></svg>Perguntar o que chegou</a></div></div>';
      atualiza();
      vitrinePronta = true;
      return;
    }
    var ULT = C.avisoUltimas || 0;
    $('#vitrine').innerHTML = vis.map(function (p) {
      var on = !!naLista(p.id);
      var msg = ola() + ' Vi no site da João & Maria a peça *' + p.nome + '* e quero saber o valor e se tem disponível.';
      return '<article class="peca">' +
        '<div class="peca__foto">' + foto(p) + '<span class="peca__selos">' + (p.natal ? '<span class="peca__selo">Natal</span>' : '') +
        (ULT && p.estoque <= ULT ? '<span class="peca__selo peca__selo--ultimas">Últimas unidades</span>' : '') + '</span></div>' +
        '<div><p class="peca__cat">' + CAT_NOME[p.categoria] + '</p><h3>' + esc(p.nome) + '</h3></div>' +
        '<p class="peca__mat">' + esc(p.material || '') + '</p>' +
        '<p class="peca__valor">' + valor(p.valor) + '</p>' +
        '<div class="peca__acoes"><button type="button" class="peca__add" data-id="' + p.id + '" aria-pressed="' + on + '"></button>' +
        '<a class="peca__zap" href="' + zap(msg) + '" target="_blank" rel="noopener" aria-label="Perguntar sobre ' + esc(p.nome) + ' no WhatsApp"><svg aria-hidden="true"><use href="#i-zap"/></svg></a></div>' +
        '</article>';
    }).join('');
    atualiza();
    if (vitrinePronta) JMM.troca($$('.peca'));
    vitrinePronta = true;
  }
  $('#vitrine').addEventListener('click', function (e) {
    if (e.target.closest('[data-ver-todas]')) { filtra('todas'); return; }
    var b = e.target.closest('.peca__add'); if (!b) return;
    var id = b.getAttribute('data-id');
    if (naLista(id)) { remove(id); avisa('Tirei da sua lista'); } else adiciona(id);
  });

  function monta(d) {
    CATS = d.categorias;
    PECAS = d.pecas.filter(function (p) { return p.ativo !== false && p.estoque > 0; });
    PECAS.forEach(function (p) { POR_ID[p.id] = p; });
    // quem tinha na lista uma peça que esgotou fica sabendo
    var sumiram = lista.filter(function (i) { return !POR_ID[i.id]; }).length;
    if (sumiram) setTimeout(function () { avisa(sumiram === 1 ? 'Uma peça da sua lista esgotou e saiu do site' : sumiram + ' peças da sua lista esgotaram e saíram do site'); }, 900);
    // nota da vitrine: na prévia, o que falta confirmar; com o painel, a regra do estoque
    if (MODO !== 'arquivo') $('#vitrine-nota').textContent = 'Aqui só aparece o que tem em estoque na loja. Valor e entrega pelo WhatsApp.';

    $('#cats').innerHTML = CATS.map(function (c) {
      var fotoPeca = PECAS.filter(function (x) { return x.foto === c.foto; })[0] || {};
      return '<button type="button" class="cat" data-f="' + c.id + '">' + foto({ foto: c.foto, grande: fotoPeca.grande, nome: '' }, '(max-width: 900px) 50vw, 25vw').replace('alt=""', 'alt="" aria-hidden="true"') +
        '<span class="cat__txt"><b>' + esc(c.nome) + '</b><span>' + esc(c.texto) + '</span><i>Ver peças <svg aria-hidden="true"><use href="#i-seta"/></svg></i></span></button>';
    }).join('');
    $('#cats').addEventListener('click', function (e) {
      var b = e.target.closest('.cat'); if (!b) return;
      filtra(b.getAttribute('data-f'));
      JMM.rolar($('#filtros'));
    });

    function conta(c) { return PECAS.filter(function (p) { return c.porNatal ? p.natal : p.categoria === c.id; }).length; }
    $('#filtros').innerHTML = '<button type="button" role="tab" class="filtro" data-f="todas" aria-selected="true">Todas<small>' + PECAS.length + '</small></button>' +
      CATS.map(function (c) { return '<button type="button" role="tab" class="filtro" data-f="' + c.id + '" aria-selected="false">' + esc(c.curto) + '<small>' + conta(c) + '</small></button>'; }).join('');
    $('#filtros').addEventListener('click', function (e) { var b = e.target.closest('.filtro'); if (b) filtra(b.getAttribute('data-f')); });

    var ideias = (d.presentes || []).map(function (g) {
      return { titulo: g.titulo, texto: g.texto, pecas: PECAS.filter(function (p) { return p.ideia === g.ideia; }).slice(0, 3) };
    }).filter(function (g) { return g.pecas.length; });
    $('#presentes').hidden = !ideias.length;
    $('#presentes').innerHTML = ideias.map(function (g, n) {
      var ps = g.pecas;
      return '<div class="presente"><h3>' + esc(g.titulo) + '</h3><p>' + esc(g.texto) + '</p>' +
        '<div class="presente__itens">' + ps.slice(0, 3).map(function (p) { return foto(p, '64px').replace('alt="', 'title="' + esc(p.nome) + '" alt="'); }).join('') + '</div>' +
        '<button type="button" class="btn btn--cobre" data-presente="' + n + '"><svg aria-hidden="true"><use href="#i-mais"/></svg>Pôr na minha lista</button></div>';
    }).join('');
    $('#presentes').addEventListener('click', function (e) {
      var b = e.target.closest('[data-presente]'); if (!b) return;
      var g = ideias[+b.getAttribute('data-presente')];
      g.pecas.forEach(function (p) { adiciona(p.id, true); });
      avisa(g.pecas.length === 1 ? '1 peça na sua lista' : g.pecas.length + ' peças na sua lista');
    });

    desenhaVitrine();
    JMM.revelar();
  }

  // categorias e ideias de presente vêm do arquivo; as peças, do estoque (Supabase, demonstração ou o próprio arquivo)
  fetch('data/pecas.json?v=2').then(function (r) { return r.json(); }).then(function (d) {
    var pega = EST ? EST.publicas(d.pecas) : Promise.resolve(d.pecas);
    return pega.then(function (ps) { d.pecas = ps; monta(d); });
  }).catch(function () {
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
    JMM.revelar($('#faq'));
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
  var flutua = $('#flutua'), hero = $('#hero'), rodape = $('#rodape'), foraHero = false, noRodape = false;
  function mostraFlutua() {
    var ver = foraHero && !noRodape;
    flutua.classList.toggle('ver', ver); document.body.classList.toggle('barra', ver); document.body.classList.toggle('no-rodape', noRodape);
    if (ver) flutua.removeAttribute('inert'); else flutua.setAttribute('inert', '');
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { foraHero = !es[0].isIntersecting; mostraFlutua(); }, { threshold: 0.05 }).observe(hero);
    if (rodape) new IntersectionObserver(function (es) { noRodape = es[0].isIntersecting; mostraFlutua(); }, { threshold: 0.15 }).observe(rodape);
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

})();

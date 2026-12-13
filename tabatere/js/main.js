/* Tabaterê Tabacaria: vitrine, sacola e pedido no WhatsApp.
   Dados: data/produtos.json (produtos, categorias e as prateleiras em "vitrine") e data/entrega.json.
   Configuração: js/config.js (window.TB).
   Os três banners são HTML fixo no index.html (Prato Anubis #1 e Kit Reposição): mudou um desses
   produtos, mude o banner. Sem o produto visível, o banner sai sozinho. */
(function () {
  'use strict';

  var TB = window.TB || {};
  var html = document.documentElement;
  var STILL = html.classList.contains('still');
  var MOVE = !STILL && matchMedia('(prefers-reduced-motion: no-preference)').matches;
  var V = '6';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var ph = function (t) { return '<span class="ph">[' + esc(t) + ']</span>'; };
  var brl = function (v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var cor = function (c) { return /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#777777'; };
  var guarda = {
    ler: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    gravar: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    apagar: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var ICONE_SACOLA = '<svg aria-hidden="true"><use href="#ic-sacola"/></svg>';

  var DADOS = { produtos: [], categorias: [], vitrine: [] };
  var ENTREGA = { bairros: [] };
  var porId = {};
  var sacola = guarda.ler('tb-sacola', []);
  if (!Array.isArray(sacola)) sacola = [];
  var aberta = null, voltaFoco = null, atual = null;

  /* ---------- WhatsApp ---------- */
  var numero = String(TB.whatsapp || '').replace(/\D/g, '');
  function zap(msg) { return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(msg); }
  var MSG = {
    topo: 'Oi, Tabaterê! Vim pelo site e queria tirar uma dúvida.',
    flutuante: 'Oi, Tabaterê! Vim pelo site e queria tirar uma dúvida.',
    rodape: 'Oi, Tabaterê! Vim pelo site e queria tirar uma dúvida.',
    duvida: 'Oi, Tabaterê! Tenho uma dúvida antes de pedir:',
    lista: 'Oi, Tabaterê! Quero receber as novidades e a reposição no WhatsApp.'
  };
  function ligaZaps() { $$('[data-zap]').forEach(function (a) { a.href = zap(MSG[a.getAttribute('data-zap')] || MSG.topo); }); }

  /* ---------- imagens ---------- */
  var SIZES_CARD = '(min-width: 1000px) 300px, (min-width: 640px) 31vw, 46vw';
  function img(nome, alt, sizes, eager) {
    var b = 'img/produtos/' + esc(nome);
    return '<img src="' + b + '-480.webp" srcset="' + b + '-160.webp 160w, ' + b + '-480.webp 480w, ' + b + '-720.webp 720w" sizes="' +
      (sizes || SIZES_CARD) + '" width="480" height="360" alt="' + esc(alt) + '"' +
      (STILL || eager ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  var DESENHOS = {
    carvao: '<svg viewBox="0 0 120 96" aria-hidden="true">' +
      '<path d="M14 58h34v34H14z" fill="#2E2E2C"/><path d="M14 58l10-8h34l-10 8z" fill="#4A4946"/><path d="M48 58l10-8v34l-10 8z" fill="#222220"/>' +
      '<path d="M60 58h34v34H60z" fill="#2B2B29"/><path d="M60 58l10-8h34l-10 8z" fill="#474643"/><path d="M94 58l10-8v34l-10 8z" fill="#1F1F1D"/>' +
      '<path d="M37 24h34v34H37z" fill="#333331"/><path d="M37 24l10-8h34l-10 8z" fill="#52514D"/><path d="M71 24l10-8v34l-10 8z" fill="#252523"/></svg>'
  };
  function desenho(p) {
    return '<span class="desenho" role="img" aria-label="' + esc(p.nome) + ', ainda sem foto">' + (DESENHOS[p.desenho] || DESENHOS.carvao) + '</span>';
  }
  function fotoCapa(p) { return (p.fotos && p.fotos[0]) || (p.variacoes && p.variacoes[0] && p.variacoes[0].foto) || null; }
  function colagem(p, sizes) {
    var its = (p.kit || []).map(function (id) { return porId[id]; }).filter(Boolean).slice(0, 3);
    return '<span class="kc__col' + (its.length === 2 ? ' dois' : '') + '">' + its.map(function (i) {
      var f = fotoCapa(i);
      return '<span>' + (f ? img(f, '', sizes || '(min-width: 1000px) 170px, 30vw') : desenho(i)) + '</span>';
    }).join('') + '</span>';
  }

  /* ---------- preço ---------- */
  function visivel(p) {
    if (!p) return false;
    if (TB.previa) return true;
    return p.preco != null || (p.variacoes || []).some(function (v) { return v.preco != null; });
  }
  function precoDe(p, v) { return v && v.preco != null ? v.preco : p.preco; }
  function precoCard(p) {
    var lista = [p.preco].concat((p.variacoes || []).map(function (v) { return v.preco; })).filter(function (x) { return x != null; });
    if (!lista.length) return TB.previa ? ph('preço') : 'Consulte';
    var min = Math.min.apply(null, lista), max = Math.max.apply(null, lista);
    return (min !== max ? '<small>a partir de </small>' : '') + brl(min);
  }
  function catNome(id) { var c = DADOS.categorias.filter(function (c) { return c.id === id; })[0]; return c ? c.nome : id; }
  function temCor(p) { return p.variacoes && p.variacoes.length > 1; }
  function kitsVisiveis() { return DADOS.produtos.filter(function (p) { return p.categoria === 'kits' && visivel(p); }).sort(function (a, b) { return a.n - b.n; }); }

  /* ---------- cartões ---------- */
  function fundoCor(v) { return v.cor2 ? 'background:linear-gradient(135deg,' + cor(v.cor) + ' 50%,' + cor(v.cor2) + ' 50%)' : 'background:' + cor(v.cor); }
  function bolinhas(vs) {
    if (!vs || vs.length < 2) return '';
    return '<span class="bolinhas" aria-label="' + vs.length + ' opções de cor">' +
      vs.slice(0, 6).map(function (v) { return '<i style="' + fundoCor(v) + '"></i>'; }).join('') + '<span>' + vs.length + ' cores</span></span>';
  }
  function resumo(p) { return String(p.descricao || '').replace(/\s*\[[^\]]*\]/g, ''); }

  function card(p) {
    var esg = !p.estoque, foto = fotoCapa(p), id = esc(p.id);
    var capa = p.kit ? colagem(p) : (foto ? img(foto, p.nome) : desenho(p));
    return '<article class="pc' + (esg ? ' esgotado' : '') + '" data-id="' + id + '">' +
      '<button class="pc__abre" type="button" data-abre="' + id + '" aria-label="' + esc(p.nome + ', número ' + p.n + '. Ver detalhes') + '">' +
        '<span class="pc__foto">' + capa + '<span class="num">#' + esc(p.n) + '</span>' +
          (esg ? '<span class="selo">Esgotado</span>' : p.destaque ? '<span class="selo">Destaque</span>' : '') + '</span>' +
        '<span class="pc__corpo"><span class="pc__nome">' + esc(p.nome) + '</span>' +
          '<span class="pc__desc">' + esc(p.kit ? p.kit.map(function (k) { return porId[k] ? porId[k].nome : ''; }).join(' + ') : resumo(p)) + '</span>' +
          bolinhas(p.variacoes) + '</span>' +
      '</button>' +
      '<div class="pc__pe"><div class="pc__preco"><b>' + precoCard(p) + '</b><small>' + (p.marca ? esc(p.marca) : esc(catNome(p.categoria))) + '</small></div>' +
        '<div class="pc__compra">' +
          '<div class="qtd-mini" role="group" aria-label="' + esc('Quantidade de ' + p.nome) + '"><button type="button" data-cq="-1" aria-label="Menos um">−</button><output>01</output><button type="button" data-cq="1" aria-label="Mais um">+</button></div>' +
          '<button class="carrinho" type="button" data-por="' + id + '" aria-label="' + esc((temCor(p) ? 'Escolher a cor de ' : 'Pôr na sacola: ') + p.nome) + '"' + (esg ? ' disabled' : '') + '>' + ICONE_SACOLA + '</button>' +
        '</div></div>' +
    '</article>';
  }

  function setas(id) {
    return '<div class="setas"><button type="button" data-rola="' + id + '" data-dir="-1" aria-label="Voltar"><svg aria-hidden="true"><use href="#ic-seta"/></svg></button>' +
      '<button type="button" data-rola="' + id + '" data-dir="1" aria-label="Avançar"><svg aria-hidden="true"><use href="#ic-seta"/></svg></button></div>';
  }

  /* ---------- vitrine: categorias, prateleiras, kits ---------- */
  function doGrupo(g) {
    return DADOS.produtos.filter(function (p) { return visivel(p) && (g.cats || []).indexOf(p.categoria) > -1; })
      .sort(function (a, b) { return a.n - b.n; });
  }
  function grupos() { return (DADOS.vitrine || []).filter(function (g) { return doGrupo(g).length; }); }

  function desenhaNav() {
    var gs = grupos(), kits = kitsVisiveis().length > 0;
    var links = gs.map(function (g) { return '<a href="#p-' + esc(g.id) + '">' + esc(g.nome) + '</a>'; }).join('') + (kits ? '<a href="#kits">Kits</a>' : '');
    $('#cats-nav').insertAdjacentHTML('beforeend', links);
    $('#menu-lista').innerHTML = links + '<hr><a href="#como">Como funciona</a><a href="#entrega">Entrega</a><a href="#duvidas">Dúvidas</a>';
    $('#rodape-cats').insertAdjacentHTML('beforeend', links);
    $('#cats-cards').innerHTML = gs.map(function (g) {
      var f = g.arte ? 'img/arte/' + esc(g.arte) : null;
      var q = g.arteV ? '?v=' + esc(g.arteV) : ''; // marca do conteúdo: trocou a arte, troca o endereço (cache de 30 dias)
      var fig = f ? '<img src="' + f + '-480.webp' + q + '" srcset="' + f + '-480.webp' + q + ' 480w, ' + f + '-720.webp' + q + ' 720w" sizes="(min-width: 1000px) 300px, (min-width: 640px) 31vw, 62vw" width="480" height="600" alt=""' + (STILL ? '' : ' loading="lazy"') + '>'
        : img(g.capa, '', '(min-width: 1000px) 300px, (min-width: 640px) 31vw, 62vw');
      return '<a class="cc" href="#p-' + esc(g.id) + '">' + fig + (f ? '<span class="cc__ia" aria-hidden="true">ilustração</span>' : '') + '<span class="cc__n" aria-label="' + doGrupo(g).length + ' produtos">' + doGrupo(g).length + '</span>' +
        '<span class="cc__rot"><b>' + esc(g.nome) + '</b>' + (g.desc ? '<span>' + esc(g.desc) + '</span>' : '') + '</span></a>';
    }).join('');
  }

  function desenhaPrateleiras() {
    var destaques = DADOS.produtos.filter(function (p) { return visivel(p) && p.destaque && p.categoria !== 'kits'; })
      .sort(function (a, b) { return a.n - b.n; });
    var lista = (destaques.length ? [{ id: 'destaques', nome: 'Destaques', itens: destaques }] : [])
      .concat(grupos().map(function (g) { return { id: g.id, nome: g.nome, itens: doGrupo(g) }; }));
    $('#prateleiras').innerHTML = lista.map(function (g, i) {
      var id = esc(g.id);
      return '<section class="sec prat' + (i % 2 ? ' sec--escura' : '') + '" id="p-' + id + '"><div class="in">' +
        '<div class="sec__cab"><h2>' + esc(g.nome) + '</h2>' + setas('t-' + id) + '</div>' +
        '<div class="trilho" id="t-' + id + '">' + g.itens.map(card).join('') + '</div></div></section>';
    }).join('');
  }

  function desenhaKits() {
    var ks = kitsVisiveis();
    if (!ks.length) { $('#kits').hidden = true; $$('[data-precisa-kits]').forEach(function (a) { a.hidden = true; }); return; }
    $('#kits-trilho').innerHTML = ks.map(card).join('');
    var fotos = [];
    ks.forEach(function (k) { (k.kit || []).forEach(function (id) { var f = porId[id] && fotoCapa(porId[id]); if (f && fotos.indexOf(f) < 0) fotos.push(f); }); });
    $('#kits-arte').innerHTML = fotos.slice(0, 3).map(function (f) { return img(f, '', '(min-width: 900px) 300px, 46vw'); }).join('');
    if (TB.previa) $('#kits-nota').innerHTML = ph('Prévia: kits sugeridos com as peças das fotos. Confirmar quais vão existir e o preço de cada um (nunca acima dos itens avulsos).');
  }

  /* ---------- busca ---------- */
  function casa(p, q) {
    var num = q.replace(/^#/, '');
    if (/^\d+$/.test(num)) return String(p.n) === num;
    var alvo = norm([p.nome, catNome(p.categoria), p.marca, p.descricao].concat((p.variacoes || []).map(function (v) { return v.nome; })).join(' '));
    return norm(q).split(/\s+/).every(function (w) { return alvo.indexOf(w) > -1; });
  }
  function busca(q, rola) {
    q = q.trim();
    var sec = $('#resultado');
    if (!q) { sec.hidden = true; return; }
    var ps = DADOS.produtos.filter(function (p) { return visivel(p) && casa(p, q); }).sort(function (a, b) { return a.n - b.n; });
    sec.hidden = false;
    $('#r-tit').textContent = ps.length ? 'Busca: ' + ps.length + (ps.length === 1 ? ' produto' : ' produtos') : 'Busca';
    $('#r-grade').innerHTML = ps.length ? ps.map(card).join('') :
      '<div class="vazio"><p>Nada com “' + esc(q) + '” por aqui.</p><div>' +
      '<a class="btn btn--verde" href="#encontre" id="ver-cats">Ver as categorias</a>' +
      '<a class="btn btn--linha" target="_blank" rel="noopener" href="' + esc(zap('Oi, Tabaterê! Vocês têm ' + q + '?')) + '">Perguntar no WhatsApp</a></div></div>';
    if (rola) sec.scrollIntoView({ behavior: MOVE ? 'smooth' : 'auto' });
  }

  /* ---------- trilhos ---------- */
  function rola(id, dir) {
    var t = document.getElementById(id); if (!t) return;
    var c = t.firstElementChild, passo = c ? c.getBoundingClientRect().width + 16 : t.clientWidth * .8;
    t.scrollBy({ left: dir * passo * (innerWidth >= 1000 ? 2 : 1), behavior: MOVE ? 'smooth' : 'auto' });
  }
  function marcaSetas() {
    $$('.setas').forEach(function (s) {
      var bs = $$('button', s), t = document.getElementById(bs[0].getAttribute('data-rola')); if (!t) return;
      bs[0].disabled = t.scrollLeft <= 4;
      bs[1].disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
      s.hidden = t.scrollWidth <= t.clientWidth + 4;
    });
  }

  /* ---------- banners ---------- */
  var retomaBanners = function () {};
  function banners() {
    var sec = $('.banners'), trilho = $('#banners'), pontos = $('#b-pontos');
    // banner de produto que não está à venda sai (site oficial sem preço, kit que não existe)
    if (!visivel(porId.t01)) { var b2 = $('.banner--cores'); if (b2) b2.remove(); }
    if (!kitsVisiveis().length) { var b3 = $('.banner--kit'); if (b3) b3.remove(); }
    var slides = $$('.banner', trilho), i = 0, timer = null;
    var est = { visto: true, mouse: false, foco: false, pausa: false };
    if (slides.length < 2) { $$('.banners__seta', sec).forEach(function (b) { b.hidden = true; }); pontos.hidden = true; return; }
    pontos.innerHTML = slides.map(function (s, k) { return '<button type="button" data-ponto="' + k + '" aria-label="Banner ' + (k + 1) + ' de ' + slides.length + '"></button>'; }).join('') +
      (MOVE ? '<button type="button" class="banners__pausa" id="b-pausa" aria-pressed="false" aria-label="Pausar os banners"></button>' : '');
    function vai(k) {
      i = (k + slides.length) % slides.length;
      trilho.style.transform = 'translateX(' + (-100 * i) + '%)';
      slides.forEach(function (s, n) { s.inert = n !== i; s.setAttribute('aria-hidden', n !== i); s.setAttribute('aria-label', (n + 1) + ' de ' + slides.length); });
      $$('[data-ponto]', pontos).forEach(function (b, n) { b.setAttribute('aria-current', n === i); });
    }
    function para() { clearInterval(timer); timer = null; }
    function anda() {
      para();
      if (MOVE && est.visto && !est.mouse && !est.foco && !est.pausa && !aberta && !document.hidden) timer = setInterval(function () { vai(i + 1); }, 6500);
    }
    retomaBanners = anda;
    $('#b-ant').onclick = function () { vai(i - 1); anda(); };
    $('#b-prox').onclick = function () { vai(i + 1); anda(); };
    pontos.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'b-pausa') {
        est.pausa = !est.pausa;
        b.setAttribute('aria-pressed', est.pausa);
        b.setAttribute('aria-label', est.pausa ? 'Retomar os banners' : 'Pausar os banners');
      } else vai(+b.getAttribute('data-ponto'));
      anda();
    });
    sec.addEventListener('mouseenter', function () { est.mouse = true; para(); });
    sec.addEventListener('mouseleave', function () { est.mouse = false; anda(); });
    sec.addEventListener('focusin', function () { est.foco = true; para(); });
    sec.addEventListener('focusout', function (e) { if (!sec.contains(e.relatedTarget)) { est.foco = false; anda(); } });
    var x0 = null;
    sec.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    sec.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { vai(i + (dx < 0 ? 1 : -1)); anda(); }
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { est.visto = es[0].isIntersecting; anda(); }).observe(sec);
    document.addEventListener('visibilitychange', anda);
    vai(0); anda();
  }

  /* ---------- folha do produto ---------- */
  function galeria(p, v) {
    if (!p.variacoes || !p.variacoes.length) return (p.fotos || []).slice(0, 4);
    var vv = p.variacoes[v], deCor = p.variacoes.map(function (x) { return x.foto; });
    var fs = [vv.foto].concat((p.fotosExtras && p.fotosExtras[vv.nome]) || []);
    (p.fotos || []).forEach(function (f) { if (deCor.indexOf(f) < 0 && fs.indexOf(f) < 0) fs.push(f); });
    return fs.slice(0, 4);
  }

  function abre(id, q) {
    var p = porId[id]; if (!visivel(p)) return;
    atual = { p: p, v: 0, f: 0, q: q || 1 };
    desenhaProduto();
    mostra($('#produto'));
  }

  function desenhaProduto() {
    var p = atual.p, vv = p.variacoes && p.variacoes[atual.v];
    var fs = galeria(p, atual.v);
    if (atual.f >= fs.length) atual.f = 0;
    $('#p-foto').innerHTML = p.kit ? colagem(p, '(min-width: 880px) 260px, 50vw') :
      fs.length ? img(fs[atual.f], p.nome + (vv ? ', ' + vv.nome : ''), '(min-width: 880px) 520px, 100vw', true) : desenho(p);
    $('#p-minis').innerHTML = fs.length > 1 ? fs.map(function (f, i) {
      return '<button type="button" data-foto="' + i + '" aria-label="Foto ' + (i + 1) + '" aria-current="' + (i === atual.f) + '">' + img(f, '', '64px') + '</button>';
    }).join('') : '';
    $('#p-cat').textContent = '#' + p.n + ' · ' + catNome(p.categoria) + (p.marca ? ' · ' + p.marca : '');
    $('#p-nome').textContent = p.nome;
    var pr = precoDe(p, vv);
    $('#p-preco').innerHTML = (pr != null ? brl(pr) : TB.previa ? ph('preço') : 'Consulte') +
      '<small class="' + (p.estoque ? '' : 'fora') + '">' + (p.estoque ? 'Em estoque' : 'Esgotado') + '</small>';
    // o colchete vira o amarelo na prévia; o texto já sai escapado, então o amarelo não escapa de novo
    $('#p-desc').innerHTML = esc(p.descricao).replace(/\[([^\]]+)\]/g, function (m, t) { return TB.previa ? '<span class="ph">[' + t + ']</span>' : ''; });
    $('#p-cores').innerHTML = p.variacoes && p.variacoes.length ? '<b>Cor: <em>' + esc(vv.nome) + '</em></b><div class="cores">' +
      p.variacoes.map(function (v, i) {
        return '<button class="cor" type="button" data-var="' + i + '" aria-pressed="' + (i === atual.v) + '" aria-label="' + esc(v.nome) + '" title="' + esc(v.nome) + '"><i style="' + fundoCor(v) + '"></i></button>';
      }).join('') + '</div>' : '';
    $('#p-kit').innerHTML = p.kit ? '<b class="pd__cat">No kit</b><ul>' + p.kit.map(function (id) {
      var i = porId[id]; if (!i) return ''; var f = fotoCapa(i);
      return '<li>' + (f ? img(f, '', '56px') : desenho(i)) + '<span>#' + esc(i.n) + ' ' + esc(i.nome) + '</span></li>';
    }).join('') + '</ul>' : '';
    $('#p-q').textContent = atual.q;
    var por = $('#p-por');
    por.disabled = !p.estoque;
    por.innerHTML = ICONE_SACOLA + (p.estoque ? 'Pôr na sacola' : 'Esgotado');
    $('#p-duvida').href = zap('Oi, Tabaterê! Tenho uma dúvida sobre o #' + p.n + ' ' + p.nome + (vv ? ' (' + vv.nome + ')' : '') + ':');
  }

  /* ---------- sacola ---------- */
  function salva() { guarda.gravar('tb-sacola', sacola); }
  function itensValidos() { return sacola.filter(function (i) { return porId[i.id]; }); }
  function conta(pula) {
    var n = itensValidos().reduce(function (s, i) { return s + i.q; }, 0);
    $('#sacola-n').textContent = n;
    $('#abre-sacola').setAttribute('aria-label', 'Abrir a sacola, ' + n + (n === 1 ? ' item' : ' itens'));
    if (pula && MOVE) { var b = $('#abre-sacola'); b.classList.remove('pulo'); void b.offsetWidth; b.classList.add('pulo'); }
  }
  function por(id, vNome, q) {
    var p = porId[id]; if (!visivel(p) || !p.estoque) return;
    var it = sacola.filter(function (i) { return i.id === id && (i.v || '') === (vNome || ''); })[0];
    if (it) it.q = Math.min(99, it.q + q); else sacola.push({ id: id, v: vNome || '', q: q });
    salva(); conta(true);
    avisa((q > 1 ? q + 'x ' : '') + p.nome + (vNome ? ' (' + vNome + ')' : '') + ' na sacola');
  }

  // a região do aviso fica sempre exposta ao leitor de tela (role=status); só o botão sai do Tab quando some
  var timerAviso;
  function avisa(t) {
    var a = $('#aviso');
    a.innerHTML = '<span>' + esc(t) + '</span><button type="button" id="aviso-ver">Ver sacola</button>';
    a.classList.add('ver');
    $('#aviso-ver').onclick = function () { escondeAviso(); abreSacola(); };
    clearTimeout(timerAviso); timerAviso = setTimeout(escondeAviso, 3800);
  }
  function escondeAviso() {
    var a = $('#aviso'), b = $('#aviso-ver');
    a.classList.remove('ver'); if (b) b.inert = true;
    setTimeout(function () { if (!a.classList.contains('ver')) a.innerHTML = ''; }, 300);
  }

  function bairroAtual() { var nome = $('#f-bairro').value; return ENTREGA.bairros.filter(function (b) { return b.nome === nome; })[0] || null; }

  function contas() {
    var its = itensValidos(), soma = 0, semPreco = 0;
    its.forEach(function (i) {
      var p = porId[i.id], v = (p.variacoes || []).filter(function (x) { return x.nome === i.v; })[0], pr = precoDe(p, v);
      if (pr == null) semPreco += i.q; else soma += pr * i.q;
    });
    var b = bairroAtual(), taxa = null, taxaTx;
    if (!b) taxaTx = 'escolha o bairro';
    else if (ENTREGA.gratisAcima != null && !semPreco && soma >= ENTREGA.gratisAcima) { taxa = 0; taxaTx = 'sem taxa'; }
    else if (b.combinar || b.taxa == null) taxaTx = 'a combinar';
    else { taxa = b.taxa; taxaTx = brl(b.taxa); }
    var completo = !semPreco && taxa != null;
    return { its: its, soma: soma, semPreco: semPreco, bairro: b, taxa: taxa, taxaTx: taxaTx,
      totalTx: completo ? brl(soma + taxa) : (soma + (taxa || 0) > 0 ? brl(soma + (taxa || 0)) + ' + a confirmar' : 'a confirmar') };
  }

  function desenhaSacola() {
    var its = itensValidos();
    $('#s-vazia').hidden = its.length > 0;
    $('#pedido').hidden = !its.length;
    $('#s-itens').innerHTML = its.map(function (i, k) {
      var p = porId[i.id], v = (p.variacoes || []).filter(function (x) { return x.nome === i.v; })[0];
      var f = v && v.foto ? v.foto : fotoCapa(p), pr = precoDe(p, v);
      return '<li class="s-item"><div class="s-item__foto">' + (p.kit ? colagem(p, '72px') : f ? img(f, '', '72px') : desenho(p)) + '</div><div>' +
        '<div class="s-item__nome">#' + esc(p.n) + ' ' + esc(p.nome) + '</div>' + (i.v ? '<div class="s-item__var">' + esc(i.v) + '</div>' : '') +
        (p.estoque ? '' : '<div class="s-item__var" style="color:var(--erro)">Esgotou: tire da sacola</div>') +
        '<div class="s-item__pe"><div class="qtd"><button type="button" data-menos="' + k + '" aria-label="Menos um">−</button><output>' + i.q + '</output><button type="button" data-mais="' + k + '" aria-label="Mais um">+</button></div>' +
        '<span class="s-item__preco">' + (pr != null ? brl(pr * i.q) : TB.previa ? ph('preço') : 'a confirmar') + '</span></div>' +
        '<button class="s-item__tirar" type="button" data-tira="' + k + '">Tirar da sacola</button></div></li>';
    }).join('');
    desenhaTotais();
  }

  function desenhaTotais() {
    var c = contas();
    $('#totais').innerHTML =
      '<div><span>Produtos</span><b>' + (c.soma ? brl(c.soma) : '') + (c.semPreco ? (c.soma ? ' + ' : '') + 'a confirmar' : '') + '</b></div>' +
      '<div><span>Entrega' + (c.bairro ? ' (' + esc(c.bairro.nome.replace(/ \(combinar\)$/, '')) + ')' : '') + '</span><b>' + esc(c.taxaTx) + '</b></div>' +
      '<div class="total"><span>Total</span><b>' + esc(c.totalTx) + '</b></div>' +
      (c.semPreco || (c.bairro && c.taxa == null) ? '<p>O que estiver "a confirmar" a gente fecha com você no WhatsApp antes de sair para a entrega.</p>' : '') +
      (TB.previa && (c.semPreco || (c.bairro && c.taxa == null)) ? '<p>' + ph('Prévia: preços e taxas ainda não estão no data/') + '</p>' : '');
  }

  function iditens(k) { return itensValidos()[k]; }
  function mexe(k, d) {
    var it = iditens(k); if (!it) return;
    it.q += d; if (it.q < 1) sacola.splice(sacola.indexOf(it), 1);
    salva(); conta(); desenhaSacola();
  }

  /* ---------- formulário do pedido ---------- */
  var PAG = [{ id: 'pix', nome: 'Pix' }, { id: 'dinheiro', nome: 'Dinheiro' }, { id: 'cartao', nome: 'Cartão na entrega' }];
  function pagamentos() {
    return PAG.filter(function (p) { return p.id !== 'cartao' || TB.cartaoNaEntrega === true || (TB.previa && TB.cartaoNaEntrega == null); });
  }
  function textoPagamento() {
    var t = pagamentos().map(function (p, i) { return i && p.id !== 'pix' ? p.nome.toLowerCase() : p.nome; });
    return t.slice(0, -1).join(', ') + ' ou ' + t[t.length - 1];
  }

  function montaForm() {
    $('#f-bairro').innerHTML = '<option value="">Escolha o bairro</option>' + ENTREGA.bairros.map(function (b) { return '<option>' + esc(b.nome) + '</option>'; }).join('');
    $('#f-pag').innerHTML = pagamentos().map(function (p) {
      return '<label><input type="radio" name="pag" value="' + p.id + '">' + esc(p.nome) +
        (p.id === 'cartao' && TB.cartaoNaEntrega == null && TB.previa ? ' ' + ph('se tiver maquininha') : '') + '</label>';
    }).join('');
    var d = guarda.ler('tb-dados', {}) || {};
    if (d.bairro) $('#f-bairro').value = d.bairro;
    if (d.nome) $('#f-nome').value = d.nome;
    if (d.end) $('#f-end').value = d.end;
    if (d.ref) $('#f-ref').value = d.ref;
    if (d.pag) { var r = $('#f-pag input[value="' + esc(d.pag) + '"]'); if (r) r.checked = true; }
    $('#troco').hidden = d.pag !== 'dinheiro';
  }

  function pedidoNumero() { return 'T' + (1000 + Math.floor(Math.random() * 9000)); }

  function envia(e) {
    e.preventDefault();
    var c = contas(), erro = '';
    $$('.pedido .invalido').forEach(function (el) { el.classList.remove('invalido'); });
    var pag = ($('#f-pag input:checked') || {}).value;
    var falta = function (sel) { $(sel).classList.add('invalido'); };
    if (!c.its.length) erro = 'A sacola está vazia.';
    else if (c.its.some(function (i) { return !porId[i.id].estoque; })) erro = 'Tem peça esgotada na sacola: tire antes de mandar.';
    else if (!c.bairro) { erro = 'Escolha o bairro da entrega.'; falta('#f-bairro'); }
    else if (!$('#f-nome').value.trim()) { erro = 'Diga o seu nome.'; falta('#f-nome'); }
    else if (!$('#f-end').value.trim()) { erro = 'Diga o endereço da entrega.'; falta('#f-end'); }
    else if (!pag) erro = 'Escolha como vai pagar.';
    else if (!$('#f-18').checked) erro = 'Confirme que você tem 18 anos ou mais.';
    $('#f-erro').textContent = erro;
    if (erro) { var inv = $('.pedido .invalido'); (inv || $('#f-erro')).scrollIntoView({ block: 'center' }); if (inv) inv.focus(); return; }

    var dados = { nome: $('#f-nome').value.trim(), bairro: c.bairro.nome, end: $('#f-end').value.trim(), ref: $('#f-ref').value.trim(), pag: pag };
    guarda.gravar('tb-dados', dados);
    var n = pedidoNumero();
    var linhas = c.its.map(function (i) {
      var p = porId[i.id], v = (p.variacoes || []).filter(function (x) { return x.nome === i.v; })[0], pr = precoDe(p, v);
      return '• ' + i.q + 'x ' + p.nome + (i.v ? ' (' + i.v + ')' : '') + ' · #' + p.n + ' · ' + (pr != null ? brl(pr * i.q) : 'preço a confirmar');
    });
    var pagTx = pagamentos().filter(function (p) { return p.id === pag; })[0].nome;
    var troco = $('#f-troco').value.replace(/[^\d,.]/g, '').replace(',', '.');
    if (pag === 'dinheiro' && troco && !isNaN(parseFloat(troco))) pagTx += ', troco para ' + brl(parseFloat(troco));
    var obs = $('#f-obs').value.trim();
    var msg = ['*Pedido #' + n + ' · Tabaterê*', '', '*Itens*'].concat(linhas).concat([
      '',
      '*Produtos:* ' + (c.soma ? brl(c.soma) : '') + (c.semPreco ? (c.soma ? ' + ' : '') + 'a confirmar' : ''),
      '*Entrega (' + c.bairro.nome.replace(/ \(combinar\)$/, '') + '):* ' + c.taxaTx,
      '*Total:* ' + c.totalTx, '',
      '*Nome:* ' + dados.nome,
      '*Bairro:* ' + dados.bairro,
      '*Endereço:* ' + dados.end
    ]);
    if (dados.ref) msg.push('*Referência:* ' + dados.ref);
    msg.push('*Pagamento:* ' + pagTx);
    if (obs) msg.push('*Observação:* ' + obs);
    msg.push('', 'Tenho 18 anos ou mais e vou mostrar um documento na entrega.');
    var url = zap(msg.join('\n'));
    // sem 'noopener' no window.open: com ele o navegador devolve null e a loja abriria o WhatsApp duas vezes
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e2) {} } else location.href = url;
    $('#enviado-n').textContent = 'Pedido #' + n;
    $('#enviado-sem').hidden = !!numero || !TB.previa;
    $('#pedido').hidden = true; $('#s-itens').hidden = true;
    $('#enviado').hidden = false;
    $('#enviado-n').focus();
  }

  /* ---------- camadas (folha, gavetas, portão) ---------- */
  function trava(sim) {
    document.body.classList.toggle('trava', sim);
    ['.pular', '.topo', 'main', '.rodape', '.zap-flutua', '#faixa', '.avisos'].forEach(function (s) { var el = $(s); if (el) el.inert = sim; });
    if (!sim) { var z = $('.zap-flutua'); z.inert = !z.classList.contains('ver'); }
  }
  function mostra(el) {
    escondeAviso();
    if (aberta && aberta !== el) esconde(aberta, true);
    voltaFoco = voltaFoco || document.activeElement;
    el.hidden = false; aberta = el; trava(true);
    var f = $('.fechar', el); if (f) f.focus();
  }
  function esconde(el, troca) {
    el.hidden = true; if (aberta === el) aberta = null;
    if (!troca) {
      trava(false);
      if (voltaFoco && voltaFoco.focus && document.contains(voltaFoco)) voltaFoco.focus({ preventScroll: true });
      voltaFoco = null;
      retomaBanners();
    }
  }
  function abreSacola() {
    $('#enviado').hidden = true; $('#s-itens').hidden = false;
    desenhaSacola(); mostra($('#sacola'));
  }

  function portao() {
    if (html.classList.contains('maior') || STILL) { $('#portao').hidden = true; return; }
    trava(true);
    var sim = $('#portao-sim');
    setTimeout(function () { sim.focus(); }, 50);
    sim.onclick = function () {
      try { localStorage.setItem('tb-18', 'sim'); } catch (e) {} // texto puro: o <head> lê assim
      html.classList.add('maior'); $('#portao').hidden = true; trava(false);
    };
    $('#portao-nao').onclick = function () {
      $('.portao__pergunta').hidden = true; $('.portao__nao').hidden = false;
      $('.portao__nao h2').focus();
    };
  }

  /* ---------- textos que vêm do config ---------- */
  function preencheInfos() {
    var horario = TB.horario ? esc(TB.horario) : TB.previa ? ph('horário de atendimento') : '';
    $('#intro-horario').innerHTML = TB.horario ? ' (' + esc(TB.horario) + ')' : TB.previa ? ' ' + ph('horário') : '';
    $('#i-horario').innerHTML = horario || 'Pergunte no WhatsApp.';
    $('#i-prazo').innerHTML = 'No mesmo dia, dentro do horário. ' + (ENTREGA.prazo ? 'Em média, ' + esc(ENTREGA.prazo) + '.' : TB.previa ? ph('tempo médio da entrega') : '');
    $('#f-prazo').innerHTML = ENTREGA.prazo ? 'Em média, ' + esc(ENTREGA.prazo) + '.' : TB.previa ? ph('tempo médio da entrega') : '';
    $('#i-pagamento').innerHTML = esc(textoPagamento()) + (TB.cartaoNaEntrega == null && TB.previa ? ' ' + ph('cartão só se tiver maquininha') : '') + '.';
    $('#f-pagamento').innerHTML = esc(textoPagamento() + '. Nada é pago pelo site: o pagamento é na conversa (Pix) ou na entrega.') +
      (pagamentos().some(function (p) { return p.id === 'dinheiro'; }) ? ' No dinheiro, diga na sacola se precisa de troco.' : '');
    $('#r-horario').innerHTML = horario;
    $('#r-razao').innerHTML = TB.razaoSocial ? esc(TB.razaoSocial) : TB.previa ? ph('nome empresarial') : 'Tabaterê Tabacaria';
    $('#r-cnpj').innerHTML = TB.cnpj ? esc(TB.cnpj) : TB.previa ? ph('CNPJ do MEI') : '';
    $('#r-cnpj-l').hidden = !TB.cnpj && !TB.previa;
    $('#r-end').innerHTML = TB.endereco ? esc(TB.endereco) : TB.previa ? ph('endereço do cadastro do MEI: o Decreto 7.962/2013 pede endereço físico no site') : '';
    $('#r-end-l').hidden = !TB.endereco && !TB.previa;
    $('#s-historia').innerHTML = TB.previa ? ph('Desde quando, quem faz as entregas e por que Tabaterê: contar com as palavras do Matheus.') : '';
    var nz = numero.replace(/^55/, '');
    $('#r-zap').innerHTML = numero ? 'WhatsApp (' + esc(nz.slice(0, 2)) + ') ' + esc(nz.slice(2, -4)) + '-' + esc(nz.slice(-4)) : 'WhatsApp' + (TB.previa ? ' ' + ph('número') : '');
    $('#bairros').innerHTML = ENTREGA.bairros.map(function (b, i, a) {
      var t = b.combinar ? 'a combinar' : b.taxa != null ? brl(b.taxa) : TB.previa ? ph('taxa') : 'a combinar';
      return '<li' + (a.length % 2 === 0 && i === a.length - 2 ? ' class="sem-linha"' : '') + '><b>' + esc(b.nome) + '</b><span>' + t + '</span></li>';
    }).join('');
  }

  /* ---------- eventos ---------- */
  function liga() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-abre],[data-por],[data-cq],[data-rola],[data-var],[data-foto],[data-fecha],[data-fecha-link],[data-menos],[data-mais],[data-tira],#menu-lista a,#ver-cats');
      if (!t) return;
      if (t.hasAttribute('data-abre')) abre(t.getAttribute('data-abre'));
      else if (t.hasAttribute('data-por')) {
        var p = porId[t.getAttribute('data-por')], pc = t.closest('.pc'), out = pc && $('.qtd-mini output', pc);
        var q = out ? +out.textContent : 1;
        if (!p) return;
        if (temCor(p)) abre(p.id, q); else por(p.id, p.variacoes && p.variacoes[0] ? p.variacoes[0].nome : '', q);
        if (out) out.textContent = '01';
      }
      else if (t.hasAttribute('data-cq')) {
        var o = $('output', t.parentNode), v = Math.max(1, Math.min(99, +o.textContent + +t.getAttribute('data-cq')));
        o.textContent = (v < 10 ? '0' : '') + v;
      }
      else if (t.hasAttribute('data-rola')) rola(t.getAttribute('data-rola'), +t.getAttribute('data-dir'));
      else if (t.hasAttribute('data-var')) { atual.v = +t.getAttribute('data-var'); atual.f = 0; desenhaProduto(); }
      else if (t.hasAttribute('data-foto')) { atual.f = +t.getAttribute('data-foto'); desenhaProduto(); }
      else if (t.hasAttribute('data-fecha')) esconde(t.closest('.folha, .gaveta'));
      else if (t.hasAttribute('data-fecha-link') || t.closest('#menu-lista')) esconde(t.closest('.gaveta'));
      else if (t.id === 'ver-cats') { $('#q').value = ''; busca(''); }
      else if (t.hasAttribute('data-menos')) mexe(+t.getAttribute('data-menos'), -1);
      else if (t.hasAttribute('data-mais')) mexe(+t.getAttribute('data-mais'), 1);
      else if (t.hasAttribute('data-tira')) { var it = iditens(+t.getAttribute('data-tira')); sacola.splice(sacola.indexOf(it), 1); salva(); conta(); desenhaSacola(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aberta) esconde(aberta); });
    document.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('trilho')) marcaSetas(); }, { capture: true, passive: true });
    addEventListener('resize', marcaSetas);

    $('#p-menos').onclick = function () { atual.q = Math.max(1, atual.q - 1); $('#p-q').textContent = atual.q; };
    $('#p-mais').onclick = function () { atual.q = Math.min(99, atual.q + 1); $('#p-q').textContent = atual.q; };
    $('#p-por').onclick = function () {
      var p = atual.p, vv = p.variacoes && p.variacoes[atual.v];
      por(p.id, vv ? vv.nome : '', atual.q);
      esconde($('#produto'));
    };
    $('#abre-sacola').onclick = abreSacola;
    $('#abre-menu').onclick = function () { mostra($('#menu')); };
    var tq;
    $('#q').addEventListener('input', function () { clearTimeout(tq); tq = setTimeout(function () { busca($('#q').value); marcaSetas(); }, 150); });
    $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); busca($('#q').value, true); } });
    $('#limpa-busca').onclick = function () { $('#q').value = ''; busca(''); $('#q').focus(); };

    $('#f-bairro').addEventListener('change', desenhaTotais);
    $('#f-pag').addEventListener('change', function () { $('#troco').hidden = ($('#f-pag input:checked') || {}).value !== 'dinheiro'; });
    $('#pedido').addEventListener('submit', envia);
    $('#esquecer').onclick = function () {
      guarda.apagar('tb-dados');
      ['#f-nome', '#f-end', '#f-ref', '#f-obs', '#f-troco'].forEach(function (s) { $(s).value = ''; });
      $('#f-bairro').value = ''; $$('#f-pag input').forEach(function (r) { r.checked = false; });
      desenhaTotais(); avisa('Dados apagados deste aparelho');
    };
    $('#limpar').onclick = function () { sacola = []; salva(); conta(); esconde($('#sacola')); };
    $('#voltar').onclick = function () { $('#enviado').hidden = true; $('#s-itens').hidden = false; desenhaSacola(); $('#f-nome').focus(); };

    // WhatsApp flutuante depois dos banners; avisos e letreiro só andam à vista
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var v = es[0].isIntersecting, z = $('.zap-flutua');
        z.classList.toggle('ver', !v);
        if (!aberta && !document.body.classList.contains('trava')) z.inert = v;
      }).observe($('.banners'));
      if (MOVE) $$('.avisos, .letreiro').forEach(function (el) {
        new IntersectionObserver(function (es) { el.classList.toggle('anima', es[0].isIntersecting); }).observe(el);
      });
    }
  }

  /* ---------- início ---------- */
  function inicia(prod, ent) {
    DADOS = prod; ENTREGA = ent;
    DADOS.produtos.forEach(function (p) { porId[p.id] = p; });
    desenhaNav(); desenhaPrateleiras(); desenhaKits(); montaForm(); preencheInfos(); conta();
    banners();
    requestAnimationFrame(marcaSetas);
    if (location.hash && location.hash.length > 1) { var alvo = document.getElementById(location.hash.slice(1)); if (alvo) alvo.scrollIntoView(); }
  }

  ligaZaps();
  portao();
  liga();
  Promise.all([
    fetch('data/produtos.json?v=' + V).then(function (r) { return r.json(); }),
    fetch('data/entrega.json?v=' + V).then(function (r) { return r.json(); })
  ]).then(function (r) { inicia(r[0], r[1]); }).catch(function () {
    banners();
    $('#prateleiras').innerHTML = '<section class="sec"><div class="in"><div class="vazio"><p>Não consegui carregar a vitrine agora.</p><div><a class="btn btn--verde" href="' + esc(zap(MSG.topo)) + '" target="_blank" rel="noopener">Pedir pelo WhatsApp</a></div></div></div></section>';
  });
})();

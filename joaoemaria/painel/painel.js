/* João & Maria · painel de estoque.
   Lê e grava pelo ../js/estoque.js (Supabase com login, ou demonstração neste aparelho).
   Estoque 0 tira a peça do site; "Mostrar no site" desmarcado esconde mesmo com estoque. */
(function () {
  'use strict';
  const E = window.JMEstoque;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CAT = { moveis: 'Móveis', mesa: 'Mesa posta', decoracao: 'Decoração' };
  const ROTULO = { 'no-site': 'No site', esgotada: 'Esgotada · fora do site', escondida: 'Escondida do site' };
  const DEMO = E.modoPainel === 'demo';

  let pecas = [], filtro = 'todas', busca = '', editando = null, fotoNova = null, fotoPrevia = null;
  const pendentes = new Map(); // id -> timer da gravação do estoque

  function estado(p) { return !p.ativo ? 'escondida' : p.estoque > 0 ? 'no-site' : 'esgotada'; }
  function dinheiro(v) { return v == null ? 'Consulte o valor' : 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fotoHtml(p) {
    const url = E.urlFoto(p.foto, '../');
    return url ? '<img class="p-item__foto" src="' + esc(url) + '" alt="" loading="lazy" decoding="async">'
      : '<span class="p-item__foto" aria-hidden="true"><svg><use href="#jm-telhado"/></svg></span>';
  }

  /* ---------- aviso ---------- */
  let tAviso;
  function avisa(t, erro) {
    const a = $('#aviso');
    a.textContent = t; a.classList.toggle('erro', !!erro); a.classList.add('ver');
    clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), erro ? 5000 : 2600);
  }
  function mensagem(e) {
    if (!e) return 'Algo deu errado. Tente de novo.';
    if (e.name === 'QuotaExceededError' || /quota/i.test(e.message)) return 'A demonstração ficou sem espaço neste aparelho. Recomece a demonstração ou use menos fotos.';
    if (e.status === 401) return 'Sua sessão terminou. Entre de novo.';
    if (e.status === 403 || /row-level security|permission/i.test(e.message)) return 'Este e-mail não está na lista de donos da loja.';
    if (/Invalid login credentials/i.test(e.message)) return 'E-mail ou senha não conferem.';
    if (/Email not confirmed/i.test(e.message)) return 'Este e-mail ainda não foi confirmado no Supabase.';
    if (e instanceof TypeError) return 'Sem conexão com o servidor. Confira a internet e tente de novo.';
    return e.message || 'Algo deu errado. Tente de novo.';
  }
  function sessaoCaiu(e) {
    if (e && e.status === 401 && !DEMO) { mostraEntrar('Sua sessão terminou. Entre de novo.'); return true; }
    return false;
  }

  /* ---------- telas ---------- */
  function mostraEntrar(msg) {
    $('#app').hidden = true; $('#entrar').hidden = false; $('#sair').hidden = true;
    const erro = $('#erro-entrar');
    erro.hidden = !msg; erro.textContent = msg || '';
    $('#form-entrar [name=email]').focus();
  }
  function mostraApp() {
    $('#entrar').hidden = true; $('#app').hidden = false;
    $('#sair').hidden = DEMO; $('#demo').hidden = !DEMO;
    carrega();
  }

  async function carrega() {
    $('#carregando').hidden = false; $('#lista').innerHTML = '';
    try {
      if (DEMO) {
        const d = await fetch('../data/pecas.json?v=2', { cache: 'no-cache' }).then((r) => r.json());
        E.prepararDemo(d.pecas);
      }
      pecas = await E.todas();
      desenha();
    } catch (e) {
      if (sessaoCaiu(e)) return;
      $('#lista').innerHTML = '<li class="p-vazio">' + esc(mensagem(e)) + ' <button type="button" class="p-link" data-recarregar>Tentar de novo</button></li>';
    } finally {
      $('#carregando').hidden = true;
    }
  }

  /* ---------- lista ---------- */
  function resumo() {
    const n = { 'no-site': 0, esgotada: 0, escondida: 0 };
    pecas.forEach((p) => { n[estado(p)]++; });
    $('#resumo').innerHTML =
      '<button type="button" class="no-site" data-filtro="no-site" aria-pressed="' + (filtro === 'no-site') + '"><b>' + n['no-site'] + '</b><span>no site agora</span></button>' +
      '<button type="button" class="esgotada" data-filtro="esgotada" aria-pressed="' + (filtro === 'esgotada') + '"><b>' + n.esgotada + '</b><span>esgotadas, fora do site</span></button>' +
      '<button type="button" class="escondida" data-filtro="escondida" aria-pressed="' + (filtro === 'escondida') + '"><b>' + n.escondida + '</b><span>escondidas por você</span></button>';
  }
  function linha(p) {
    const s = estado(p);
    return '<li class="p-item ' + s + '" data-id="' + esc(p.id) + '">' +
      '<button type="button" class="p-item__abrir" data-editar="' + esc(p.id) + '" aria-label="Editar ' + esc(p.nome) + '">' + fotoHtml(p) +
      '<span class="p-item__txt"><b>' + esc(p.nome) + '</b><small>' + CAT[p.categoria] + ' · ' + dinheiro(p.valor) + '</small>' +
      '<span class="p-selo ' + s + '">' + ROTULO[s] + '</span></span></button>' +
      '<div class="p-estoque" role="group" aria-label="Estoque de ' + esc(p.nome) + '">' +
      '<button type="button" data-mexe="-1" aria-label="Tirar 1 do estoque"' + (p.estoque < 1 ? ' disabled' : '') + '><svg aria-hidden="true"><use href="#i-menos"/></svg></button>' +
      '<output aria-live="polite">' + p.estoque + '</output>' +
      '<button type="button" data-mexe="1" aria-label="Pôr 1 no estoque"><svg aria-hidden="true"><use href="#i-mais"/></svg></button></div></li>';
  }
  function desenha() {
    resumo();
    $$('#filtros [data-filtro]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filtro === filtro));
    const termo = busca.trim().toLowerCase();
    const vis = pecas.filter((p) => (filtro === 'todas' || estado(p) === filtro) && (!termo || p.nome.toLowerCase().includes(termo)));
    $('#lista').innerHTML = vis.length ? vis.map(linha).join('')
      : '<li class="p-vazio">' + (pecas.length ? 'Nenhuma peça aqui.' : 'Nenhuma peça cadastrada ainda. Toque em <b>Nova peça</b> para começar.') + '</li>';
  }
  // depois de mudar o estoque, a linha muda no lugar (sem sair do filtro nem perder o foco)
  function atualizaLinha(p) {
    const li = $('#lista [data-id="' + CSS.escape(p.id) + '"]');
    if (!li) return;
    const s = estado(p);
    li.className = 'p-item ' + s;
    $('output', li).textContent = p.estoque;
    $('[data-mexe="-1"]', li).disabled = p.estoque < 1;
    const selo = $('.p-selo', li); selo.className = 'p-selo ' + s; selo.textContent = ROTULO[s];
    resumo();
  }

  function mexeEstoque(id, passo) {
    const p = pecas.find((x) => x.id === id);
    if (!p) return;
    const antes = p.estoque, depois = Math.max(0, antes + passo);
    if (depois === antes) return;
    if (!pendentes.has(id)) p.estoqueSalvo = antes;
    p.estoque = depois;
    atualizaLinha(p);
    // grava meio segundo depois do último toque: vários toques viram uma gravação só
    clearTimeout(pendentes.get(id));
    pendentes.set(id, setTimeout(async () => {
      pendentes.delete(id);
      const salvo = p.estoqueSalvo, alvo = p.estoque;
      try {
        await E.estoque(id, alvo);
        if (p.ativo && salvo > 0 && alvo === 0) avisa('“' + p.nome + '” saiu do site: estoque zerado.');
        else if (p.ativo && salvo === 0 && alvo > 0) avisa('“' + p.nome + '” voltou para o site.');
      } catch (e) {
        p.estoque = salvo; atualizaLinha(p);
        if (!sessaoCaiu(e)) avisa(mensagem(e), true);
      }
    }, 500));
  }

  /* ---------- editor ---------- */
  const dlg = $('#editor'), form = $('#form-peca');
  function previa(url) {
    $('#foto-quadro').innerHTML = url ? '<img src="' + esc(url) + '" alt="Foto da peça">' : '<span>Sem foto</span>';
    $('#foto-rotulo').textContent = url ? 'Trocar a foto' : 'Tirar ou escolher foto';
  }
  function abre(p) {
    editando = p || null; fotoNova = null;
    if (fotoPrevia) { URL.revokeObjectURL(fotoPrevia); fotoPrevia = null; }
    form.reset();
    $('#editor-titulo').textContent = p ? 'Editar peça' : 'Nova peça';
    $('#apagar').hidden = !p;
    $('#erro-peca').hidden = true;
    const f = form.elements;
    f.nome.value = p ? p.nome : '';
    $$('[name=categoria]', form).forEach((r) => { r.checked = r.value === (p ? p.categoria : 'moveis'); });
    f.material.value = p ? p.material : '';
    f.valor.value = p && p.valor != null ? p.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
    f.estoque.value = p ? p.estoque : 1;
    f.natal.checked = p ? p.natal : false;
    f.ideia.value = p && p.ideia ? p.ideia : '';
    f.ativo.checked = p ? p.ativo : true;
    previa(p ? E.urlFoto(p.foto, '../') : '');
    dlg.showModal();
    if (!p) f.nome.focus();
  }
  function fecha() { if (dlg.open) dlg.close(); }

  // foto: reduzida no aparelho antes de enviar (WebP; JPEG onde o navegador não gera WebP)
  function reduz(arquivo, lado, qualidade) {
    return new Promise((ok, falha) => {
      const url = URL.createObjectURL(arquivo), img = new Image();
      img.onload = () => {
        const s = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => {
          if (b && b.type === 'image/webp') return ok(b);
          c.toBlob((j) => (j ? ok(j) : falha(new Error('Não consegui preparar a foto.'))), 'image/jpeg', qualidade);
        }, 'image/webp', qualidade);
      };
      img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('Esse arquivo não parece uma foto.')); };
      img.src = url;
    });
  }
  form.elements.foto.addEventListener('change', async (e) => {
    const arq = e.target.files && e.target.files[0];
    if (!arq) return;
    try {
      // na demonstração a foto mora no aparelho: menor, para caber
      fotoNova = await reduz(arq, DEMO ? 640 : 1000, DEMO ? 0.72 : 0.8);
      if (fotoPrevia) URL.revokeObjectURL(fotoPrevia);
      fotoPrevia = URL.createObjectURL(fotoNova);
      previa(fotoPrevia);
    } catch (err) {
      fotoNova = null; avisa(mensagem(err), true);
    }
  });

  function leValor(txt) {
    txt = txt.trim();
    if (!txt) return null;
    let limpo = txt.replace(/[^\d,.]/g, '');
    if (limpo.includes(',')) limpo = limpo.replace(/\./g, '').replace(',', '.');
    else if (/\.\d{3}$/.test(limpo)) limpo = limpo.replace(/\./g, '');
    const v = Number(limpo);
    return isNaN(v) || v < 0 ? NaN : v;
  }
  function erroPeca(msg, campo) {
    const el = $('#erro-peca'); el.textContent = msg; el.hidden = false;
    if (campo) campo.focus();
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    const nome = f.nome.value.trim(), valor = leValor(f.valor.value), estoque = parseInt(f.estoque.value, 10);
    if (nome.length < 2) return erroPeca('Escreva o nome da peça.', f.nome);
    if (Number.isNaN(valor)) return erroPeca('O valor precisa ser um número, como 189,90. Ou deixe vazio.', f.valor);
    if (Number.isNaN(estoque) || estoque < 0) return erroPeca('O estoque precisa ser 0 ou mais.', f.estoque);
    $('#erro-peca').hidden = true;
    const botao = $('#salvar'); botao.disabled = true; botao.textContent = 'Salvando…';
    try {
      let foto = editando ? editando.foto : '';
      if (fotoNova) foto = await E.subirFoto(fotoNova);
      const menorOrdem = pecas.reduce((m, p) => Math.min(m, p.ordem), 0);
      const salvo = await E.salvar({
        id: editando ? editando.id : null,
        nome, valor, estoque, foto,
        categoria: (form.querySelector('[name=categoria]:checked') || {}).value,
        material: f.material.value.trim(),
        natal: f.natal.checked, ideia: f.ideia.value || null, ativo: f.ativo.checked,
        ordem: editando ? editando.ordem : menorOrdem - 1 // peça nova aparece primeiro no site
      });
      if (fotoNova && editando && editando.foto && editando.foto !== salvo.foto) E.apagarFoto(editando.foto);
      const i = pecas.findIndex((p) => p.id === salvo.id);
      if (i > -1) pecas[i] = salvo; else pecas.unshift(salvo);
      const s = estado(salvo);
      fecha(); desenha();
      avisa(s === 'no-site' ? 'Salvo. Já está no site.' : s === 'esgotada' ? 'Salvo. Fora do site enquanto o estoque for 0.' : 'Salvo. Escondida do site.');
    } catch (err) {
      if (!sessaoCaiu(err)) erroPeca(mensagem(err));
    } finally {
      botao.disabled = false; botao.textContent = 'Salvar';
    }
  });
  $$('[data-passo]', form).forEach((b) => b.addEventListener('click', () => {
    const f = form.elements.estoque;
    f.value = Math.max(0, (parseInt(f.value, 10) || 0) + Number(b.dataset.passo));
  }));
  $$('[data-fechar]', form).forEach((b) => b.addEventListener('click', fecha));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) fecha(); }); // toque fora fecha
  $('#apagar').addEventListener('click', async () => {
    if (!editando || !confirm('Apagar “' + editando.nome + '”? Isso não tem volta. Para tirar do site por um tempo, use o estoque 0 ou desmarque "Mostrar no site".')) return;
    try {
      await E.apagar(editando);
      pecas = pecas.filter((p) => p.id !== editando.id);
      fecha(); desenha(); avisa('Peça apagada.');
    } catch (err) {
      if (!sessaoCaiu(err)) erroPeca(mensagem(err));
    }
  });

  /* ---------- eventos ---------- */
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-filtro]');
    if (f) { filtro = filtro === f.dataset.filtro && f.closest('#resumo') ? 'todas' : f.dataset.filtro; desenha(); return; }
    const m = e.target.closest('[data-mexe]');
    if (m) { mexeEstoque(m.closest('[data-id]').dataset.id, Number(m.dataset.mexe)); return; }
    const ed = e.target.closest('[data-editar]');
    if (ed) { abre(pecas.find((p) => p.id === ed.dataset.editar)); return; }
    if (e.target.closest('[data-recarregar]')) carrega();
  });
  $('#busca').addEventListener('input', (e) => { busca = e.target.value; desenha(); });
  $('#nova').addEventListener('click', () => abre(null));
  $('#recomecar').addEventListener('click', () => {
    if (!confirm('Voltar a demonstração para as 12 peças do começo? O que você cadastrou aqui some.')) return;
    E.zerarDemo(); filtro = 'todas'; carrega(); avisa('Demonstração recomeçada.');
  });
  $('#sair').addEventListener('click', async () => { await E.sair(); pecas = []; mostraEntrar(); });
  $('#form-entrar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target.elements, botao = e.target.querySelector('button[type=submit]');
    if (!f.email.value.trim() || !f.senha.value) { $('#erro-entrar').hidden = false; $('#erro-entrar').textContent = 'Preencha o e-mail e a senha.'; return; }
    botao.disabled = true; botao.textContent = 'Entrando…';
    try {
      await E.entrar(f.email.value.trim(), f.senha.value);
      f.senha.value = '';
      mostraApp();
    } catch (err) {
      $('#erro-entrar').hidden = false; $('#erro-entrar').textContent = mensagem(err);
    } finally {
      botao.disabled = false; botao.textContent = 'Entrar';
    }
  });
  // estoque ainda não gravado: avisa antes de fechar a aba
  addEventListener('beforeunload', (e) => { if (pendentes.size) { e.preventDefault(); e.returnValue = ''; } });

  if (DEMO || E.sessao()) mostraApp(); else mostraEntrar();
})();

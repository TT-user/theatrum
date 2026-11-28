/* João & Maria · estoque: de onde vêm as peças, para o site e para o painel (painel/).
   Três modos, nesta ordem:
   - supabase: com JM.supabase.url e .chave no config.js. O banco só entrega ao site a peça com
     estoque acima de zero e marcada para aparecer (regra no próprio banco, ver
     docs/joaoemaria-painel.md); o painel entra com e-mail e senha.
   - demo: sem Supabase, o painel grava neste aparelho (localStorage jm-painel-demo) e o site, aberto
     no mesmo aparelho, mostra o que o painel gravou. Serve para demonstrar.
   - arquivo: o data/pecas.json, como antes.
   Nos três, o site só mostra peça com estoque > 0 e ativo. */
(function () {
  'use strict';
  var C = window.JM || {};
  var SB = C.supabase && C.supabase.url && C.supabase.chave ? { url: String(C.supabase.url).replace(/\/+$/, ''), chave: C.supabase.chave } : null;
  var DEMO = 'jm-painel-demo', SESSAO = 'jm-painel-sessao', BUCKET = 'pecas';
  var CAMPOS = 'id,nome,categoria,material,valor,estoque,natal,ideia,foto,ordem,ativo';
  var CATS = ['moveis', 'mesa', 'decoracao'], IDEIAS = ['ceia', 'casa', 'lembranca'];

  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function grava(k, v) { localStorage.setItem(k, JSON.stringify(v)); } // estoura se faltar espaço: quem chama avisa
  function apaga(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function normal(p) {
    p = p || {};
    var estoque = parseInt(p.estoque, 10), valor = p.valor === '' || p.valor == null ? null : Number(p.valor);
    return {
      id: p.id != null ? String(p.id) : null,
      nome: String(p.nome || '').trim(),
      categoria: CATS.indexOf(p.categoria) > -1 ? p.categoria : 'decoracao',
      material: p.material ? String(p.material).trim() : '',
      valor: valor == null || isNaN(valor) || valor < 0 ? null : Math.round(valor * 100) / 100,
      estoque: isNaN(estoque) || estoque < 0 ? 0 : estoque,
      natal: !!p.natal,
      ideia: IDEIAS.indexOf(p.ideia) > -1 ? p.ideia : null,
      foto: p.foto ? String(p.foto) : '',
      grande: !!p.grande,
      ordem: parseInt(p.ordem, 10) || 0,
      ativo: p.ativo !== false
    };
  }
  function visivel(p) { return p.ativo && p.estoque > 0 && p.nome; }

  // endereço da foto: nome curto (assets/pecas/<nome>-320.webp), caminho do site ou URL do Supabase
  function urlFoto(foto, base, largura) {
    base = base || '';
    if (!foto) return '';
    if (/^data:image\//.test(foto) || /^https:\/\//.test(foto)) return foto;
    if (/^assets\//.test(foto)) return base + foto;
    if (/^[a-z0-9-]+$/.test(foto)) return base + 'assets/pecas/' + foto + '-' + (largura || 320) + '.webp';
    return '';
  }

  /* ---------- Supabase (REST, sem biblioteca) ---------- */
  function api(caminho, o) {
    o = o || {};
    // sem login, só o apikey (vale para a chave anon antiga e para a publishable nova, que não é JWT)
    var h = { apikey: SB.chave };
    if (o.token) h.Authorization = 'Bearer ' + o.token;
    var corpo = o.corpo;
    if (corpo !== undefined && !(corpo instanceof Blob)) { h['Content-Type'] = 'application/json'; corpo = JSON.stringify(corpo); }
    Object.keys(o.headers || {}).forEach(function (k) { h[k] = o.headers[k]; });
    return fetch(SB.url + caminho, { method: o.metodo || 'GET', headers: h, body: corpo, cache: 'no-store' }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
        if (!r.ok) {
          var msg = d && typeof d === 'object' ? (d.error_description || d.msg || d.message || d.error) : '';
          var erro = new Error(msg || ('HTTP ' + r.status)); erro.status = r.status; throw erro;
        }
        return d;
      });
    });
  }
  function guardaSessao(d, email) {
    var s = { access_token: d.access_token, refresh_token: d.refresh_token, expira: Date.now() + (d.expires_in || 3600) * 1000, email: (d.user && d.user.email) || email };
    grava(SESSAO, s);
    return s;
  }
  function token() {
    var s = ler(SESSAO);
    if (!s) return Promise.reject(Object.assign(new Error('Entre de novo.'), { status: 401 }));
    if (s.expira - 60000 > Date.now()) return Promise.resolve(s.access_token);
    return api('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: s.refresh_token } })
      .then(function (d) { return guardaSessao(d, s.email).access_token; })
      .catch(function (e) { apaga(SESSAO); e.status = 401; throw e; });
  }
  function comToken(fn) { return token().then(fn); }

  /* ---------- demonstração (localStorage) ---------- */
  function demoLista() { return (ler(DEMO) || []).map(normal); }
  function demoGrava(lista) { grava(DEMO, lista); }

  var E = window.JMEstoque = {
    supabase: !!SB,
    normal: normal,
    visivel: visivel,
    urlFoto: urlFoto,

    /* ---------- site ---------- */
    // modo em que o site está: 'supabase', 'demo' (o painel deste aparelho gravou algo) ou 'arquivo'
    modoSite: SB ? 'supabase' : (ler(DEMO) ? 'demo' : 'arquivo'),
    publicas: function (doArquivo) {
      if (SB) {
        return api('/rest/v1/pecas?select=' + CAMPOS + '&order=ordem.asc,criado_em.desc')
          .then(function (d) { return (d || []).map(normal).filter(visivel); });
      }
      var demo = ler(DEMO);
      return Promise.resolve((demo || doArquivo || []).map(normal).filter(visivel).sort(function (a, b) { return a.ordem - b.ordem; }));
    },

    /* ---------- painel ---------- */
    modoPainel: SB ? 'supabase' : 'demo',
    sessao: function () { return SB ? ler(SESSAO) : { email: 'demonstração' }; },
    entrar: function (email, senha) {
      if (!SB) return Promise.resolve({ email: 'demonstração' });
      return api('/auth/v1/token?grant_type=password', { metodo: 'POST', corpo: { email: email, password: senha } })
        .then(function (d) { return guardaSessao(d, email); });
    },
    sair: function () {
      var s = ler(SESSAO);
      apaga(SESSAO);
      if (SB && s) return api('/auth/v1/logout', { metodo: 'POST', token: s.access_token }).catch(function () {});
      return Promise.resolve();
    },
    // demonstração: na primeira vez, começa com as peças do pecas.json
    prepararDemo: function (doArquivo) {
      if (SB || ler(DEMO)) return;
      demoGrava((doArquivo || []).map(normal));
    },
    zerarDemo: function () { apaga(DEMO); },
    todas: function () {
      if (!SB) return Promise.resolve(demoLista().sort(function (a, b) { return a.ordem - b.ordem; }));
      return comToken(function (t) {
        return api('/rest/v1/pecas?select=' + CAMPOS + '&order=ordem.asc,criado_em.desc', { token: t });
      }).then(function (d) { return (d || []).map(normal); });
    },
    salvar: function (p) {
      p = normal(p);
      var dados = { nome: p.nome, categoria: p.categoria, material: p.material || null, valor: p.valor, estoque: p.estoque, natal: p.natal, ideia: p.ideia, foto: p.foto || null, ordem: p.ordem, ativo: p.ativo };
      if (!SB) {
        var lista = demoLista(), i = -1;
        lista.forEach(function (x, n) { if (x.id === p.id) i = n; });
        if (i > -1) { dados.id = p.id; dados.grande = lista[i].foto === dados.foto ? lista[i].grande : false; lista[i] = normal(dados); }
        else { dados.id = 'demo-' + Date.now().toString(36); lista.push(normal(dados)); i = lista.length - 1; }
        demoGrava(lista);
        return Promise.resolve(lista[i]);
      }
      return comToken(function (t) {
        var pref = { Prefer: 'return=representation' };
        return p.id
          ? api('/rest/v1/pecas?id=eq.' + encodeURIComponent(p.id) + '&select=' + CAMPOS, { metodo: 'PATCH', corpo: dados, token: t, headers: pref })
          : api('/rest/v1/pecas?select=' + CAMPOS, { metodo: 'POST', corpo: dados, token: t, headers: pref });
      }).then(function (d) { return normal(Array.isArray(d) ? d[0] : d); });
    },
    estoque: function (id, n) {
      n = Math.max(0, parseInt(n, 10) || 0);
      if (!SB) {
        var lista = demoLista();
        lista.forEach(function (x) { if (x.id === id) x.estoque = n; });
        demoGrava(lista);
        return Promise.resolve(n);
      }
      return comToken(function (t) {
        return api('/rest/v1/pecas?id=eq.' + encodeURIComponent(id), { metodo: 'PATCH', corpo: { estoque: n }, token: t });
      }).then(function () { return n; });
    },
    apagar: function (p) {
      if (!SB) {
        demoGrava(demoLista().filter(function (x) { return x.id !== p.id; }));
        return Promise.resolve();
      }
      return comToken(function (t) {
        return api('/rest/v1/pecas?id=eq.' + encodeURIComponent(p.id), { metodo: 'DELETE', token: t }).then(function () {
          var marca = SB.url + '/storage/v1/object/public/' + BUCKET + '/';
          if (p.foto && p.foto.indexOf(marca) === 0) {
            return api('/storage/v1/object/' + BUCKET + '/' + p.foto.slice(marca.length), { metodo: 'DELETE', token: t }).catch(function () {});
          }
        });
      });
    },
    // foto trocada: a antiga sai do Storage (só as que estão no bucket da loja)
    apagarFoto: function (url) {
      if (!SB || !url) return Promise.resolve();
      var marca = SB.url + '/storage/v1/object/public/' + BUCKET + '/';
      if (url.indexOf(marca) !== 0) return Promise.resolve();
      return comToken(function (t) {
        return api('/storage/v1/object/' + BUCKET + '/' + url.slice(marca.length), { metodo: 'DELETE', token: t });
      }).catch(function () {});
    },
    // foto já reduzida pelo painel (Blob WebP ou JPEG): devolve o endereço para guardar na peça
    subirFoto: function (blob) {
      if (!SB) {
        return new Promise(function (ok, falha) {
          var r = new FileReader();
          r.onload = function () { ok(r.result); };
          r.onerror = function () { falha(new Error('Não consegui ler a foto.')); };
          r.readAsDataURL(blob);
        });
      }
      var ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
      var nome = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      return comToken(function (t) {
        return api('/storage/v1/object/' + BUCKET + '/' + nome, { metodo: 'POST', corpo: blob, token: t, headers: { 'Content-Type': blob.type, 'x-upsert': 'false', 'cache-control': '31536000' } });
      }).then(function () { return SB.url + '/storage/v1/object/public/' + BUCKET + '/' + nome; });
    }
  };
})();

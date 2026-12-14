# Projeto Theatrum

Site da Theatrum (usetheatrum.com.br): criação digital sob medida para pequenos
negócios no Brasil e no exterior, em português (principal) e inglês.
Posicionamento desde 06/10/2026 (proposta v2): site e landing page que
transformam visitante em cliente no WhatsApp, prontos para anúncio. Desde 16/10/2026,
condição de lançamento para os 10 primeiros clientes: entrada de R$ 990
(Essencial) e R$ 1.500 (Completo), cheios de R$ 1.500 e R$ 2.500. O que se
constrói vem primeiro (sites, landing pages, lojas virtuais, aplicativos e
sistemas web); Google Meu Negócio, tráfego pago, IA no WhatsApp e reativação
trazem gente até lá. Social media para Instagram é oferecido só como
complemento, com peso visual menor e dito abertamente que não é o forte.

> Este arquivo descreve **o que está no ar**, não um plano. Se o código e este
> arquivo divergirem, o código está certo e este arquivo está velho — conserte-o
> na mesma tarefa.

---

## Área de trabalho

Este arquivo mora em `.claude/CLAUDE.md`, e não na raiz, porque a raiz é
servida no domínio: até 03/10/2026 ele e o `PACOTE-COMPLETO.md` estavam
abertos em usetheatrum.com.br. `.claude/` e `interno/` têm `.htaccess`
negando acesso. **Documento interno nunca vai para a raiz nem para pasta
de página.**

Material de trabalho (clientes, propostas, PDFs, criativos, demos que
chegaram de fora) fica em `interno/`, mapeado em `interno/README.md`. Só
os documentos de processo de lá são versionados; o resto é ignorado.

**Todo site de cliente (prévia, demo ou site final) segue o padrão em
`.claude/padrao-sites.md`, importado aqui:** @padrao-sites.md
Quando o briefing pedir diferente, vale o briefing para aquele cliente.

Agentes em `.claude/agents/`: `revisor` (antes de todo push),
`previa-de-cliente`, `demo-de-segmento`, `proposta-comercial`,
`criativos` e `google-e-trafego`. O que cada um faz e por que não há
agente de IA no WhatsApp nem de reativação está em `interno/README.md`.

---

## Workflow de git (autorização permanente)

Após concluir cada tarefa/mudança lógica no código (não a cada Edit individual),
faça automaticamente:

1. `git add` dos arquivos relevantes
2. `git commit` com mensagem descritiva
3. `git push` direto para `origin/main`

Sem pedir confirmação a cada vez. Só pausar para confirmar em casos fora do
padrão: force-push, rebase, reset destrutivo, ou qualquer operação que reescreva
histórico já publicado.

**Cuidado com `git add` de pasta inteira.** Já levou junto arquivo bruto de vídeo
de vários MB mais de uma vez. Adicione caminhos explícitos e confira o
`--name-only` antes de commitar.

---

## Arquitetura técnica (o que restringe tudo abaixo)

- **Página única, arquivo único.** A home inteira é `index.html`, com CSS e JS
  embutidos. Não há componentes, não há empacotador, não há etapa de build.
  Instrução que fale em "bundle", "code splitting" ou "import dinâmico" não se
  aplica aqui.
- **Hospedagem Hostinger, servida direto do repositório.** O deploy é
  automático mas chega **em etapas**: o HTML primeiro, arquivos novos alguns
  minutos depois. Ao conferir uma publicação, imagem quebrada nos primeiros
  minutos costuma ser atraso de propagação, não erro.
- **Este repositório é publicado como site.** Um `.env` commitado aqui fica
  servido em texto puro no domínio. Chave de API só em arquivo que case com o
  `.gitignore` — inclusive cópias e backups (`.bak` **não** casa com `*.env`).
- **Dependências externas:** Google Fonts, GTM, gtag e o UET do Microsoft Ads
  (`bat.bing.com`, tag 187278315, autorizado em 02/10/2026) e o Web3Forms
  (`api.web3forms.com`, só no envio de formulário, desde 10/10/2026). O QR
  code usa o qrcode-generator (MIT) servido daqui, em `js/vendor/`, e só baixa
  quando alguém abre a opção do QR. Nenhuma outra. O GSAP saiu: custava 41 KB para cinco animações de entrada
  que o IntersectionObserver e o CSS já fazem. Não traga biblioteca de animação
  de volta.

### Orçamento de performance (regra permanente)

A home travava ao abrir e engasgava ao rolar. Depois do conserto ela abria com
DOM interativo em 2,1 s em 4G lento com CPU 4x. Medição de 10/10/2026 (servidor
local com gzip, terceiros de medição bloqueados, mediana de 3): DOM interativo
0,8 s, LCP 1,4 s, mas **~200 KB transferidos ao abrir** (o "10 KB" de antes não
se confirmou) e **2 tarefas longas (~290 ms) ao rolar**. Medição de 26/10/2026,
depois da repaginada (celular 412 px, CPU 4x, terceiros bloqueados, texto
medido comprimido, antes e depois na mesma régua): o HTML caiu de 88 para
49 KB comprimido e a página de 28.300 para 16.900 px de altura no celular
(17.400 para 10.400 no computador, medido com `?still=1`); DOM interativo
0,9 s; ao rolar, de 0 a 2 tarefas longas de 64 a 71 ms (antes, 1 de 103 a
129 ms) e 1,5% de quadros lentos. Ao abrir ainda vão ~300 KB, e o grosso
são as fontes do Google (126 KB, quatro famílias) e a estátua: continua
acima do teto. A vitrine não baixa nada na abertura (`rootMargin` de 200 px:
o hero ocupa a tela inteira e ela começa logo abaixo da dobra).
Qualquer mudança daqui para frente respeita isto:

| | teto |
|---|---|
| transferido ao abrir | 40 KB |
| DOM interativo (4G lento, CPU 4x) | 2,5 s |
| quadros acima de 16,7 ms ao rolar | 5% |
| tarefas longas durante a rolagem | 0 |

Três coisas que já custaram caro e não podem voltar: imagem servida em tamanho
maior do que aparece (o logo era 1024 px para exibir em 62), script de medição
no `<head>` (GTM e gtag custavam 3,9 s e 2,9 s de thread principal), e animação
infinita fora da tela. As seções abaixo da dobra usam `content-visibility:auto`
justamente para congelar o que não está à vista; por causa disso o navegador
rola por altura estimada, e há uma correção de âncora no fim do `index.html`
que não pode ser removida.

### A página é trilíngue — leia antes de escrever qualquer copy

Português, inglês e, desde 18/10/2026, espanhol (para México e Espanha:
"tú", espanhol neutro, preço continua em real). Há ~200 elementos com
`data-en` e `data-es` lado a lado, e o seletor de idioma (três bandeiras:
Brasil, EUA e Espanha, SVG em `<symbol>` no topo do `<body>`, no topo e no
menu do celular) troca o idioma **reescrevendo o `innerHTML`** de cada um.
Sem `data-es`, o elemento fica em português. O `<html lang>` vira `pt-BR`,
`en` ou `es`, e é isso que os componentes leem (`idioma()`), inclusive o
`js/leads.js` e o `js/consentimento.js`. As demos e o `/portfolio/` não têm
espanhol: com `theatrum-lang` = `es` eles abrem em português.

Duas consequências obrigatórias:

1. **Toda copy nova nasce nos três idiomas.** Texto sem `data-en`/`data-es`
   fica em português quando o visitante escolhe outro idioma. Componente com
   objeto de textos ganha a chave `es` junto da `en`.
2. **Componente interativo não pode viver dentro de um elemento com `data-en`.**
   A troca de idioma apaga o `innerHTML` e leva junto o estado e os listeners.
   Componente com estado guarda os próprios textos num objeto JS e se
   re-renderiza quando o idioma muda — nunca depende do `data-en`.

---

## Design system (tokens reais, conferidos no `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#0B0A08` | fundo principal |
| `--bg-2` | `#100E0B` | fundo alternado |
| `--card` | `#1A1815` | cards escuros |
| `--accent` | `#E3B341` | dourado: destaques, CTAs, highlights |
| `--accent-soft` | `#F0D488` | dourado claro, hover |
| `--accent2` | `#8E1F2F` | carmim: acento secundário |
| `--cream` | `#F6F1E7` | seções claras |
| `--muted` | `#A39B8D` | parágrafo secundário |
| `--ink` | `#141210` | texto sobre fundo claro |
| `--danger` | `#D64545` | negativos e itens riscados |

Fontes: Plus Jakarta Sans 800 (títulos), Inter (corpo), JetBrains Mono
(rótulos), Instrument Serif (detalhe manuscrito). O Space Grotesk saiu: o
público é dono de negócio, não dev, e o espaçamento negativo apertado dele
atrapalhava a leitura. Com o Plus Jakarta, letter-spacing de título fica entre
-.005em e -.012em; mais que isso as letras encostam.

Leitura antes de estilo: corpo e lead em 16 a 18 px, menu em Inter 14,5 px sem
caixa-alta espaçada. O menu da home tem sete links, na ordem da página
(Trabalhos, Calculadora, Serviços, Como funciona, Investimento, FAQ, Blog), e vira hambúrguer em
1320 px ou menos: abaixo de ~1290 px o CTA vai para a margem (medido em
português e espanhol em 26/10/2026). Link novo no menu, meça de novo.

Rótulos de seção: minúsculo de verdade (sem `text-transform`), mono, no formato
`[nn] nome da seção`.

---

## Arquitetura de conversão

### A escada de compromisso

A página inteira existe para levar o visitante de degrau em degrau. O erro que
esta arquitetura corrige: durante muito tempo a página só oferecia o degrau 4.

| Degrau | O que o visitante faz | Atrito |
|---|---|---|
| 1 | vê a demonstração rodando | zero |
| 2 | usa a calculadora e vê o próprio número | zero, sem cadastro |
| 3 | pede o raio-x por escrito (negócio + WhatsApp) | baixo |
| 4 | diagnóstico ao vivo, 30 min | médio |
| 5 | proposta | alto |

**Regra permanente: nenhuma seção pode oferecer só o degrau 4.** Toda seção que
pede contato oferece um degrau mais baixo ao lado.

### Ordem das seções

Repaginada em 26/10/2026 no molde da Agrega Marketing
(`/acervo/agrega/marketing/`), a pedido: menos seções, só as que convertem.
Cabeçalho de seção com título à esquerda e lead à direita, serviços
numerados, trilha que se desenha na rolagem, FAQ em caixas e CTA final em
faixa dourada. Sem biblioteca de animação (a regra da home continua):
IntersectionObserver, CSS e um ouvinte de rolagem só na trilha. Fundo
alternando `--bg` e `--bg-2` (classe `.alt`); as seções claras (`.light`)
saíram.

```
[01] hero (+ letreiro dourado)         [02] trabalhos
[03] a calculadora                     [04] o que fazemos
[05] como funciona                     [06] investimento
[07] quem faz                          [08] FAQ
[09] CTA final ("vamos conversar")
```

A ordem segue ver que funciona, ver o próprio buraco, ver o que fecha cada
buraco, saber que vê antes de pagar, ver o preço, conhecer quem faz. Desde
11/11/2026 a calculadora vem antes de "o que fazemos" (era a `[05]`), pelo
Método FG de vendas: conexão e dor antes da apresentação, e a apresentação
"enganchada" na dor que a pessoa acabou de ver. Fundo: `[02]` escuro,
`[03]` `.alt`, `[04]` escuro, `[05]` `.alt`. Saíram em
26/10/2026, por repetirem outra seção ou alongarem sem converter: "não é só
um site" (os quatro pontos viraram o texto do card 01 do `[04]`), "para quem
fazemos" (os segmentos estão nos selos do `[02]`), "dores e soluções" (as
abas de Google, tráfego e atendimento), a demonstração interativa (`#sistema`,
o caminho de um cliente em cinco etapas; a vitrine já é a demonstração
rodando), a seção `entregas` que estava escondida, o letreiro de marcas
(`#marcas`) embaixo da vitrine, o bloco "é para você se / não é para você se" do investimento, o
card de entrada do hero, o card do raio-x de 70% e o botão flutuante de
WhatsApp do celular (ficava escondido atrás da barra do celular). Tudo isso
está no git antes do commit da repaginada. Os logos de `assets/img/marcas/`
continuam no repositório.

Palavra "sistema" ficou só onde é sistema mesmo (aplicativos e sistemas web,
o plano Sob medida). Para falar da oferta, é site, Google e anúncio.

- **Hero:** desde 11/11/2026 abre com conexão e dor, não com o produto
  (auditoria pelo Método FG de vendas: conexão, valor, apresentação
  enganchada, desafio). Título à esquerda "Indicação é ótima. Até o mês em
  que ela *não vem.*", tirado da história do Matheus no `[07]`, com o
  destaque em serif itálico dourado (o ponto entra no destaque, como nos
  `.lm`); o subtítulo diz o que é: "Sites e landing pages que levam quem
  procura no Google direto para o seu WhatsApp, prontos para anúncio. Para
  o cliente novo te achar mesmo no mês em que ninguém indica." A meta
  description saiu do "GTM, GA4 e Pixel do Meta" pelo mesmo motivo e diz
  "Você vê a prévia do seu site antes de pagar".
  Botões "Fazer diagnóstico gratuito" (WhatsApp, degrau 4) e "Ver
  quanto eu perco por mês" (calculadora, degrau 2) e quatro números com
  origem, cada um com barra dourada: 27 sites no ar para abrir e testar
  (contador que sobe de 0; são os da vitrine, logo abaixo), 7 a 10 dias
  úteis, R$ 0 antes de ver a prévia (US$ 0 e 0 € nos outros idiomas) e 100%
  no seu nome. À direita, colada na borda e na altura da tela, a estátua de
  gravura de óculos dourados (`assets/img/hero/estatua-{480,816}.webp`, 40 e
  119 KB): vem sobre preto e entra com `mix-blend-mode:screen`; abaixo de
  980 px fica a 20% atrás do texto, espelhada, com 62svh de altura. Na frente
  dela, o cartão do Matheus (`.hx-eu`, foto `assets/img/matheus-128.webp`,
  2 KB): "Eu também já dependi de indicação. Sei como pesa o mês fraco.
  Quem te responde no WhatsApp sou eu." É a frase do card do `[07]`,
  resumida: mudou lá, mude aqui (os dois lados têm comentário). Até
  12/11/2026 dizia "Antes do código, assentei piso"; saiu a pedido. "Te
  responde", e não "responde no seu WhatsApp": logo acima, "o seu WhatsApp"
  é o do negócio do visitante, e o cartão pareceria prometer atender os
  clientes dele. Entrou no lugar do terminal de enfeite ("$ deploy
  seu-negocio"), que falava a língua de programador. No HTML o cartão fica
  no texto, logo depois dos botões (a ordem de leitura é a do celular); no
  computador ele vai para a coluna da estátua por `position:absolute` no
  `.hero-in`, com o `left` tirado da conta das colunas (`--hgap`: mudou
  `1.25fr/.75fr` ou o vão, mude a conta). No celular os números ficam no pé
  da primeira tela, cortados (412x900), ou abaixo dela (375x667). O vidro
  líquido (filtro SVG `#hx-vidro`) saiu na repaginada. Relâmpagos no fundo,
  em `.hero-raio` (precisa ser filho direto do `header.hero`): uma descarga a
  cada 4 a 10 s, raio desenhado em SVG na hora e clarão em degradê, só a
  opacidade anima; no computador cai atrás da estátua, no celular vai a 40%
  porque passa atrás do texto. No máximo dois piscos por descarga
  (fotossensibilidade). Só com o hero à vista e a aba aberta; desligado com
  `prefers-reduced-motion` e `?still=1`. No pé do hero, o letreiro dourado
  (`#letreiro`) com os serviços, parado fora da tela. **No computador o hero
  inteiro, letreiro incluído, cabe na primeira tela** (medido em 1920x1080,
  1536x864, 1440x900, 1366x768 e 1280x720): espaços e título vão em `vh`, e
  abaixo de 800 px de altura uma regra aperta botões, números e letreiro.
- **`[02]` trabalhos:** logo depois do hero. Os vinte e sete sites em quatro
  blocos (2x2 no computador, empilhados no celular), como espaço de anúncio:
  cada bloco passa um site por vez (troca em degradê, cada bloco defasado
  1,3 s do anterior) com "site para {tipo}", nome e selo "demonstração" ou
  "cliente real" embaixo. Seis sites no segundo bloco e sete nos outros
  (lista no objeto `VS`); desde 28/10/2026 a Aceno abre o primeiro bloco, a
  pedido, como destaque. Todo bloco dá a volta no mesmo tempo
  (`CICLO`, 7 x 5,2 s): o de sete segura cada site 5,2 s e o de seis, 6,1 s.
  Com tempo igual por site, blocos de tamanhos diferentes se desencontram e
  toda combinação acaba acontecendo. A ordem sai do
  `scripts/vitrine-ordem.mjs` (recozimento simulado, simulando o relógio):
  dois blocos nunca mostram o mesmo tipo ao mesmo tempo, contando marcenaria
  (Ateliê Verga, Cerne) como tipo separado de planejados, e no máximo um par
  do mesmo tipo vem em sequência no mesmo bloco, como na ordem de 13/10/2026.
  Mexeu na lista, rode `node scripts/vitrine-ordem.mjs` para conferir e, se
  colidir, a busca (`--busca --fixo aceno --vizinhos 1`, com `--tamanhos`
  somando o total). A Caparaó Solar saiu da vitrine em 13/10/2026, a pedido (a demo
  continua no ar). Imagens em `assets/img/vitrine/home/` a 480 e
  800 px por srcset (redução do `*-desktop.webp`, WebP q72); cada bloco só
  baixa a atual e a próxima quando ele mesmo chega perto da tela, e só troca
  à vista. Para no mouse; setas nas laterais da tela e bolinhas grandes (a
  atual vira pílula dourada) trocam na mão; sem rotação com
  `prefers-reduced-motion` e `?still=1`. Acima dos blocos, os tipos de
  negócio desses sites numa linha só de selos amarelos, centralizada (no
  celular ela rola de lado dentro dela mesma). "Agências" entrou no lugar de
  "Dentistas" em 28/10/2026 (a Arco cabe em "Clínicas e consultorias"): com um
  selo a mais a linha estourava em 1440 px; assim ela cabe em português até
  1280 px. Nunca chame as marcas das
  demos de "parceiras": são fictícias, e o lead da seção diz "marcas
  inventadas". Links das telas levam `?de=home`.
- **`[03]` calculadora (`#calculadora`):** componente com estado (objeto
  `T`, sem `data-en`). Quatro perguntas e três linhas de perda ("o cliente
  esfria", "ninguém te acha", "ninguém volta"). Desde 11/11/2026 cada linha
  diz "o que resolve" (aviso de cada contato e IA no WhatsApp; site rápido,
  Google Meu Negócio e anúncio; chamar de volta quem já comprou: o mesmo que
  os cards do `[04]` oferecem), a linha que mais pesa ganha o selo "o que
  mais pesa" e o valor em dourado, o botão diz "Quero ver como fechar esses
  R$ X/mês" e a mensagem do WhatsApp cita essa linha (ver a tabela abaixo):
  a conversa começa pela dor, não pelo plano. Com tudo zerado, nenhuma linha
  ganha selo. Com as constantes do `F` de hoje, o selo depende só da 4ª
  pergunta: "ninguém te acha" (35%) ganha sempre, menos com "no dia seguinte
  ou mais" (45%), quando ganha "o cliente esfria"; "ninguém volta" (20%)
  nunca ganha. A nota do resultado declara essas porcentagens como
  suposições da Theatrum, não pesquisa (regra do número com origem), e é
  montada a partir do `F`: recalibrou o `F`, a nota acompanha sozinha. Os
  links de calculadora do `[04]` e do `[05]` não dizem mais "antes" (a
  calculadora agora fica acima deles). Monta quando chega perto da tela; em
  `?still=1`, já na abertura.
- **`[04]` o que fazemos (`#servicos`):** título "O que a gente constrói, e o
  que leva cliente até lá". Seis cards numerados (número em Instrument
  Serif dourado), em ordem de peso: 01 sites e landing pages (rápido no
  celular, texto escrito por nós, pronto para anúncio, aviso de cada contato,
  ou a reformulação), 02 lojas virtuais e 03 aplicativos e sistemas web, os
  três com fundo dourado e "para construir" no pé; 04 Google Meu Negócio, 05
  tráfego pago e 06 IA no WhatsApp e reativação, com "para trazer cliente".
  Embaixo, a faixa tracejada de social media, marcada "complemento", e o CTA
  com a calculadora ao lado.
- **`[05]` como funciona (`#como-funciona`):** diagnóstico, prévia antes de
  fechar, ajustes e publicação em 7 a 10 dias úteis, anúncio rodando. A linha
  dourada entre os círculos cresce com a rolagem (`--p` de 0 a 1 no `#passos`)
  e cada círculo acende quando ela chega nele; na vertical (até 900 px) ela
  para no centro do último círculo (`--fim`, medido pelo script). O ouvinte
  de rolagem só existe com a seção à vista. Sem movimento e em `?still=1`,
  tudo aceso. CTA "Começar pelo diagnóstico" com a calculadora ao lado.
- **`[06]` investimento (`#investimento`):** desde 16/10/2026, condição de
  lançamento para os 10 primeiros clientes. **Todo preço da home sai do
  `data/precos.json`** (núcleo `window.TheatrumPrecos`, script "PREÇOS: um
  lugar só" entre o `[05]` e o `[06]`; o `PADRAO` de lá é o mesmo JSON com zero vagas,
  para o primeiro desenho e para falha no fetch; o JSON só baixa quando o
  `[06]` chega perto). O Matheus só mexe em `vagasPreenchidas`
  (passo a passo em `docs/como-atualizar-vagas.md`): de 0 a 2 vale o preço de
  lançamento (Essencial R$ 990, Completo R$ 1.500 no Pix, 50% no início e 50% na
  entrega, ou R$ 1.800 em 3x de R$ 600 no cartão, desde 20/10/2026; Sob medida a
  partir de R$ 2.500, manutenção R$ 97/mês), de 3 a 9 o intermediário
  (R$ 1.200, R$ 1.800, R$ 2.500, R$ 97), e em 10 voltam os cheios sem risco (R$ 1.500, R$ 2.500, a partir de
  R$ 4.900, R$ 197). O intermediário do Sob medida (R$ 2.500) não foi
  definido pelo Matheus: é o mesmo do lançamento até ele decidir. Cheio em
  `<del>`, novo em `<strong>`, com texto só para leitor de tela. No celular
  o Completo vem primeiro. Embaixo dos cards, lado a lado, o que é mensal:
  manutenção (fidelidade de 12 meses) e, desde 26/10/2026, a gestão de
  tráfego (R$ 697/mês + verba na conta do cliente; antes ela aparecia na
  demonstração, que saiu). O "é para você se / não é para você se" saiu na
  repaginada. Tudo que tem número é desenhado pelo script do fim da seção
  (objeto `TX`, sem `data-en`); o HTML é o estado com zero vagas. O selo do
  Completo é "recomendado", não "mais escolhido": com zero cliente seria
  prova social inventada. Cada card abre o WhatsApp citando plano e preço e
  dispara `plano_click`.
  Desde 20/10/2026 o preço da faixa é o do Pix (50% no início, 50% na
  entrega) e cada plano tem também o total no cartão em 3x, Pix + 20%
  arredondado (`precoCartaoLancamento`, `...Intermediario`, `...Cheio`):
  Essencial 1.200 / 1.440 / 1.800, Completo 1.800 / 2.160 / 3.000, Sob
  medida 3.000 / 3.000 / 5.880. O card mostra o selo "economize R$ X no
  Pix" (diferença entre os dois). A manutenção mensal fica fora disso.
  Mudou valor de plano (não só as vagas)? Mude também o `PADRAO` e o HTML
  estático do `[06]`, que é o que aparece sem JS ou se o fetch falhar.
  Desde 18/10/2026 a moeda segue o idioma: real em português, dólar em
  inglês, euro em espanhol, **com os mesmos números** (R$ 990, US$ 990,
  990 €). Sem câmbio, a pedido: só o `fmt()` do núcleo troca o símbolo e o
  formato. Os R$ 697 da gestão de tráfego seguem a mesma regra
  (`data-pr-px="trafego"`, preenchido pelo script do `[06]`), e a calculadora
  mostra a moeda do idioma. A mensagem de WhatsApp dos planos continua em
  português e em reais.
- **`[07]` quem faz (`#quem-faz`):** no molde do "time" da Agrega. O Matheus
  num card alto (foto redonda, "fundador · orquestra e aprova", dois
  parágrafos e o CNPJ) e, ao lado, cinco agentes de `.claude/agents/` com
  nome de cliente (sites e sistemas = `previa-de-cliente`, demonstrações,
  Google e tráfego, marketing e criativos = `criativos`, revisão =
  `revisor`). O de proposta comercial saiu em 18/10/2026, a pedido: não
  mostrar. Não há agente de marketing próprio; não invente card de agente
  que não existe. Agente novo ou removido lá, mude aqui. O último card é o
  convite dourado ("Quer esse time no seu negócio?"), com o WhatsApp e a
  calculadora.
- **`[08]` FAQ (`#faq`):** nove perguntas, só as que decidem a compra (site
  de R$ 300, textos, prazo, resultado, já me decepcionei, domínio e saída,
  já tenho site, minha cidade, social media). Embaixo, "Ficou alguma
  dúvida?" com o WhatsApp e a calculadora.
- **`[09]` CTA final (`#diagnostico`):** faixa dourada. À esquerda o
  diagnóstico no WhatsApp e a calculadora; à direita o raio-x por escrito
  (degrau 3: nome do negócio e WhatsApp), pelo `TheatrumLeads.enviar` do
  `js/leads.js`, com `lead_callback` e honeypot. Sem envio, a caixa vira um
  link de WhatsApp com o recado escrito. Textos de resposta no objeto `RX`.
- No celular, a barra fixa de baixo (Calcular e WhatsApp) aparece depois da
  primeira tela; escondida, fica `inert` (fora do alcance do teclado).
- Destaque em título (`.lm`) é serif itálico dourado. Título de seção entra
  por trás de uma máscara (`.rv-t`, `clip-path`); o script observa o bloco
  pai, porque o Chrome desconta o `clip-path` do próprio elemento e o título
  nunca "entraria".
- Os CTAs principais (`.ima`) seguem o mouse alguns pixels, só com mouse de
  verdade e sem movimento reduzido.
- O modo QA `?still=1` desliga animações e o `content-visibility`, baixa
  todas as imagens e monta a calculadora, para print da página inteira no
  Chrome headless. Página acima de 16.384 px de altura (a do celular tem
  ~17.000) sai repetida no print inteiro do Chrome: fotografe em fatias.

### Regras de copy da marca

- Frases curtas. Segunda pessoa. Zero jargão de agência.
- **Número só entra com origem declarada.** Se veio do que o visitante digitou,
  o texto diz isso.
- **Nenhuma prova social inventada** — nem nome, nem print, nem nota, nem
  estatística de mercado sem fonte. Slot vazio é preferível a slot fabricado.
- Rótulo de seção em minúsculo com índice `[nn]`.
- Sem travessão (—) na copy publicada.
- Palavras proibidas no site e nos anúncios: "barato", "preço baixo",
  "promoção", "grátis" (vale "gratuito"), "a partir de R$ 99", "site em 24h".

### Mensagens do WhatsApp por origem do clique

Todo botão usa link `wa.me` direto, nunca widget de terceiro, e leva mensagem
diferente conforme de onde a pessoa clicou. Na home e em `/site-que-vende/`,
quem veio do Google (gclid, gbraid, wbraid ou `utm_source=google`, guardados
na aba) manda a mensagem com " (G)" no fim, posto pelo `js/conversoes.js` na
hora do toque (ver "Microsoft Ads (UET) e consentimento"); a tabela mostra a
mensagem sem ele:

| Origem | Mensagem |
|---|---|
| hero (botão principal) | "Vim do site da Theatrum. Quero o diagnóstico gratuito." |
| topo, menu do celular, barra do celular, "Falar no WhatsApp" do investimento e rodapé | "Vim do site da Theatrum. Quero o raio-x do meu negócio." |
| o que fazemos | "Vim do site da Theatrum. Quero um site ou sistema para o meu negócio." |
| como funciona | "Vim do site da Theatrum. Quero começar pelo diagnóstico gratuito." |
| calculadora | "Vim do site. A calculadora deu R$ {N} por mês, e o que mais pesa é "{linha}". Quero entender como fechar isso." ({linha} = "o cliente esfria", "ninguém te acha" ou "ninguém volta"; com tudo zerado: "Vim do site. A calculadora deu R$ 0 por mês. Quero entender o meu caso.") |
| quem faz | "Vim do site da Theatrum. Quero falar com o Matheus sobre o meu negócio." |
| FAQ | "Tenho uma dúvida antes do diagnóstico:" |
| CTA final | "Quero meu diagnóstico gratuito." |
| CTA final, raio-x por escrito sem envio | "Vim do site. Meu negócio é {negócio}. Quero o raio-x por escrito." |
| investimento (cards) | "Olá! Vi a condição de lançamento e quero o plano {plano} ({preço}) (no Completo: "R$ 1.500 no Pix ou 3x de R$ 600 no cartão")" (depois das 10 vagas: "Olá! Vim do site da Theatrum e quero o plano...") |
| blog (topo, menu e rodapé) | "Vim do blog da Theatrum. Quero o diagnóstico gratuito." |
| blog (CTA do artigo) | "Vim do blog da Theatrum, do artigo "{título}". Quero o diagnóstico gratuito." |
| página `/site-que-vende/` (botões `lp-*`) | as da home trocando "Vim do site da Theatrum" por "Vim da página da Theatrum"; conversas: "...Quero o meu cliente chegando assim no WhatsApp."; retorno: "Vim da página da Theatrum. A simulação deu R$ {N} por mês. Quero o diagnóstico."; Google: "...Quero aparecer no Google e anunciar."; é o seu caso: "...É o meu caso, quero o diagnóstico."; raio-x sem envio: "Vim da página da Theatrum. Meu negócio é {negócio}. Quero o raio-x por escrito."; planos, FAQ e CTA final iguais aos da home |

### WhatsApp no computador, formulários e pop-up de saída (`js/leads.js`)

Carregado em todas as páginas do site principal (as mesmas do UET). Desde
10/10/2026.

- **Celular** (user agent móvel, iPad incluído, ou tela abaixo de 1024 px):
  todo link de WhatsApp abre o `wa.me` direto.
- **Computador:** clique simples em link `wa.me`/`api.whatsapp.com` abre um
  modal em duas colunas, tudo à vista numa tela (desde 19/10/2026): à
  esquerda o formulário, com duas abas, diagnóstico por e-mail (nome,
  empresa, e-mail, site opcional; a aba aberta) e "me chamem no WhatsApp"
  (nome, empresa, WhatsApp com máscara); à direita o QR code do link
  clicado, o WhatsApp Web e o app. Abaixo de 760 px as colunas empilham.
  Ctrl/Cmd+clique passa direto.
- **Envio:** Web3Forms, chave em `ACCESS_KEY` no topo do `js/leads.js`
  (pública por desenho; o destino é o e-mail dono da chave, que não aparece
  no código). Assunto "🔥 Novo lead Theatrum – {nome} – {empresa}", com
  página e botão de origem, idioma, aparelho e gclid/utm. Honeypot
  `botcheck`. **Sem chave, não aparece formulário nenhum:** o modal mostra só
  a coluna do WhatsApp e o pop-up de saída não arma. Falha com chave mostra "não
  consegui enviar" e oferece o WhatsApp Web com os dados escritos.
- **Pop-up de saída:** só no computador, mouse saindo pelo topo, armado
  depois de 8 s, uma vez por visita (`sessionStorage` `theatrum-saida`) e
  nunca para quem já enviou formulário (`localStorage` `theatrum-lead` =
  `enviado`). Pede só o e-mail para "3 melhorias para o site da sua
  empresa". O antigo pop-up do raio-x em 24 h saiu.
- **Raio-x por escrito no CTA final da home, "Não quer falar agora?"** (desde
  26/10/2026, no lugar do card que aparecia a 70% da página): usa o mesmo
  envio (`TheatrumLeads.enviar`, origem `cta-final-raiox`) e dispara
  `lead_callback` e, desde 03/11/2026, a conversão "Raio-x por escrito" do
  Google Ads. Sem envio, vira um link de WhatsApp com o recado escrito.
- **Promessas publicadas, valem assim que a chave entrar:** o "me chame"
  diz "vou te chamar no WhatsApp em poucos minutos (horário comercial)";
  o diagnóstico por e-mail e as 3 melhorias do pop-up dizem que chegam no
  e-mail; o raio-x por escrito do CTA final da home diz "Vou mandar o raio-x
  para esse número". Cada lead precisa ser atendido nesse ritmo.
- Textos num objeto JS, não em `data-en`; a caixa abre no idioma da página.

---

## Demais páginas do domínio

- `/portfolio/` — **desativada desde 13/10/2026:** o `.htaccess` da pasta manda
  para `/#trabalhos`, onde os vinte e sete passam em quatro blocos, e a
  home não linka mais para cá. Para reativar, apague o bloco "DESATIVADA" e
  volte os links "Trabalhos" e "Portfólio" da home para `portfolio/`. A
  página: a vitrine dos vinte e quatro sites, em cinco
  esteiras: planejados, nutrição, imóveis, negócios locais e, por último,
  lojas. Botão "Voltar para
  usetheatrum.com.br" no topo e no fim, levando a `../#trabalhos`; a home
  corrige a âncora de quem chega com `#secao` no endereço. Quem abre uma demo a partir daqui volta para cá: os links levam
  `?de=portfolio` e os seis `_demo.js` (imóveis, lojas, planejados, negócios, nutrição e solar) conhecem essa origem.
  Exceção: o card do Little Trees (cliente real, faixa de lojas) aponta para o
  site dele no ar, `littletrees-indol.vercel.app`, cujo código mora em repositório
  próprio (`Desktop/littletrees`), fora deste site.
- `/projetos/` — **todos os sites da Theatrum numa página, aberta para quem tem o link, desde
  09/11/2026** (até então era o `/acervo/`, com senha): as prévias de negócio real, a Little Trees e a
  TM Sports (sites no ar fora daqui) e as 28 demonstrações (as 26 da vitrine da home, a Caparaó
  Solar e a Anil, que ainda não entrou na vitrine), em nove segmentos (academias, saúde, nutrição, pousadas e viagens, imóveis, planejados,
  lojas, agro, serviços), com filtro por segmento e por "negócio real" ou "projeto conceito". Cada
  negócio real leva também o selo "prévia" ou "site no ar": a página não chama de cliente quem só
  recebeu prévia. Noindex, sem UET, fora do sitemap e de qualquer menu; no rodapé, "Quero um site
  assim" leva ao `#diagnostico` da home. Lista no `SITES` do `projetos/index.html`; capa das prévias
  em `projetos/img/<pasta>-{480,800}.webp` (primeira tela em 1280x800 com `?still=1`, sem a marca
  d'água, WebP q72), e as demos usam as capas da vitrine da home. O contador do topo diz "para
  negócios reais", não "negócios reais", para não ser lido como número de clientes. As demos abertas daqui levam
  `?de=projetos` e voltam para cá pela barra (o `?de=acervo` dos links antigos também).
  **As prévias de negócio real abertas moram em `projetos/<tipo>-<cidade>/`, sem o nome do negócio
  no endereço**, a pedido: `academia-espera-feliz` (Zini), `academia-garopaba` (RAR),
  `odontologia-arapiraca` (Doctors), `estetica-espera-feliz` (Clínica Estética),
  `medicina-do-trabalho-cataguases` (AML), `pousada-domingos-martins` (Canto dos Pássaros),
  `cabanas-alto-caparao` (Vila Serena), `chales-alto-caparao` (Recanto),
  `imobiliaria-rio-de-janeiro` (Antonio's), `cafe-especial` (CXF),
  `agroveterinaria-dores-do-rio-preto` (Inovar), `armazem-de-cafe-caparao` e
  `sistema-armazem-caparao` (Armazém Gerais Caparaó), `advocacia-espera-feliz` (Cabral & Miranda),
  `engenharia-manhuacu` (THS), `consultoria-ambiental-dores-do-rio-preto` (Eng+) e `chaveiro`
  (Bruno Chaves). O endereço que cada cliente recebeu, na raiz, continua só com o `.htaccess` que
  manda para a home. **Com a chave do acervo** (cookie `theatrum_acervo`), a página busca o
  `../acervo/fechados.json` e mostra também as prévias que continuam com senha, com o selo "com
  senha" e o botão "Sair do acervo"; sem a senha certa, o servidor devolve o `entrar.html` no lugar
  do JSON e elas não aparecem. **Prévia nova** nasce na raiz (`<pasta>/`) enquanto o cliente decide
  e entra no `SITES` com `{ raiz: true }`; capa em `projetos/img/`. Se já tiver material que
  espera autorização, ela entra no `fechados.json` com `"raiz": true` (capa em `acervo/img/`): abre
  pelo próprio link, mas só aparece na lista para quem tem a chave, com o selo "fora da lista
  pública". É o caso da Viaje com Cirene (avaliações do Google com nome e a foto do grupo). Quando sair do ar:
  `git mv <pasta> projetos/<tipo>-<cidade>`; nas URLs absolutas (og, canonical, schema),
  `usetheatrum.com.br/<pasta>/` vira `usetheatrum.com.br/projetos/<tipo>-<cidade>/`; em `<pasta>/`
  fica só o `.htaccess` que manda para a home (copie o de `rar/`); a linha do `SITES` troca a pasta e
  perde o `{ raiz: true }`; e os scripts de `interno/clientes/<pasta>/` que gravam na pasta passam a
  apontar para a nova. Se ela tiver antes e depois, depoimento ou avaliação com nome de cliente sem
  autorização, vai para `acervo/<pasta>/` com o bloco do cookie (ver `/acervo/`) e entra no
  `fechados.json`, não no `SITES`. **O repositório no GitHub é público:** quem lê o repositório vê
  o código de todos os sites e o valor do cookie; a senha só fecha a porta para quem chega pelo link.
- `/acervo/` — **com senha desde 24/10/2026; desde 09/11/2026, só as prévias que esperam
  autorização:** O2, Mega, Team Fornari, Gabriela Carolina, Bia De Luca e Nerd Club, que têm
  antes e depois, depoimentos ou avaliações com nome de cliente. Lista no `acervo/fechados.json`
  (lido pela `/projetos/`; nele estão também a Viaje com Cirene e, desde 29/11/2026, a Agrega, que
  ficam na raiz e abrem pelo link sem senha, mas só aparecem na lista para quem tem a chave) e capas
  em `acervo/img/`; o `index.html` daqui só leva para `/projetos/`.
  O `.htaccess` da pasta devolve o `entrar.html` para qualquer endereço dela sem o cookie
  `theatrum_acervo`, que o `entrar.html` grava (um ano, domínio inteiro) com o SHA-256 de
  `theatrum-acervo:` + senha. A senha não está no repositório; o Matheus tem. Cada prévia daqui tem
  `.htaccess` com `RewriteEngine` próprio, que anula a regra do acervo nela: por isso cada uma repete
  a condição do cookie e, sem ele, mostra o `entrar.html`. Trocou a senha, troque o valor em todos
  os `.htaccess` daqui (procure por `theatrum_acervo`). Saiu a autorização de uma delas?
  `git mv acervo/<pasta> projetos/<tipo>-<cidade>`, tire o bloco do cookie do `.htaccess` dela,
  troque as URLs absolutas, mova a capa para `projetos/img/` e troque a linha do `fechados.json` por
  uma `real(...)` no `SITES`. Das prévias com senha, o público vê só as versões de marca fictícia da
  vitrine, com uma exceção: a cópia aberta da O2 em `/exemplo-academia-v3q9/` (ver a O2, abaixo).
  Histórico: em 28/10/2026 as prévias foram fechadas pelo cookie; em 29/10 vieram todas para cá,
  porque o link que o cliente recebeu continuava abrindo e o Matheus pediu o endereço trocado; em
  09/11 as que não esperam autorização saíram para `/projetos/`.
- `/us/` — landing separada, só em inglês, para anúncios nos EUA e Reino Unido.
  Oferta reduzida: site US$ 500, site + Google Business Profile US$ 700.
  **Desativada desde 18/10/2026:** o `.htaccess` da pasta manda para a home
  (que tem inglês e espanhol), e o link "Theatrum US" saiu do rodapé da home
  e do blog e do sitemap. As demos abertas com `?de=us` ainda apontam para
  `/us/` e caem na home. Para reativar, apague o bloco "DESATIVADA", volte o
  link do rodapé (home e `scripts/blog/modelos.mjs`) e a linha em
  `PAGINAS_SITE` do `scripts/blog/build.mjs`.
- `/moveis-planejados/` — landing do segmento de planejados. **Desativada desde
  13/10/2026:** o `.htaccess` da pasta manda só a landing para a home; as seis
  demos em `demos/` seguem no ar (vitrine da home). O `_demo.js` de lá, sem
  `?de=`, devolve para a home. Saiu do rodapé da home e do blog e do sitemap.
  Para reativar, apague o bloco "DESATIVADA" e volte o link do rodapé e a
  linha em `PAGINAS_SITE` do `scripts/blog/build.mjs`.
- `/projetos/medicina-do-trabalho-cataguases/` — prévia do site da AML (medicina e segurança do trabalho, Cataguases,
  Leopoldina e Muriaé), feita para vender o projeto. Cliente real, então leva
  `.htaccess` com noindex e os dados que faltam aparecem como placeholder
  amarelo, nunca inventados. Briefing, README de pendências e `netlify.toml`
  ficam em `interno/clientes/aml/`, fora do git.
  **Fora do ar desde 06/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.
  A versão de portfólio, com marca fictícia, está em `/negocios/demos/`.
- `/projetos/consultoria-ambiental-dores-do-rio-preto/` — prévia do site da Eng+ (consultoria ambiental e segurança do
  trabalho, Dores do Rio Preto, ES e MG), no mesmo molde da AML: noindex,
  placeholder amarelo, diagnóstico em dois caminhos (produtor e empresa) e
  simulação de WhatsApp. Pendências em `interno/clientes/engmais/README.md`, fora do git.
  **Fora do ar desde 06/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.
  A versão de portfólio, com marca fictícia, está em `/negocios/demos/`.
- `/projetos/chales-alto-caparao/` — demo do site do Chalés Recanto Alto Caparaó (chalés A-frame,
  refúgio romântico), para vender o projeto. Mesmo padrão da AML: `.htaccess`
  com noindex, faixa de demonstração no topo e placeholder amarelo para todo
  dado que falta (qualquer texto entre colchetes nos JSON vira placeholder).
  **Tudo vem de dados:** chalés, extras, informações, FAQ, rodapé e o schema
  LodgingBusiness são montados pelo `js/render.js` a partir de
  `data/chales.json`, `data/extras.json` e `data/info.json`; o HTML só tem os
  contêineres. Chalé novo = bloco no `chales.json` + pasta em
  `assets/fotos/chale-N/`; o grid se ajusta de 1 a 4. Status: `ativo`,
  `pre-agendamento` (card com selo e "Quero ser um dos primeiros") ou `oculto`
  (não aparece; enquanto houver oculto, uma faixa convida para a lista dos
  primeiros, configurada em `novosChales` no `info.json`). Os chalés 3 e 4
  já estão no JSON como `oculto`. A cliente não quer pagamento nem sistema de
  reserva: `#reservar` ("Monte sua estadia") vai virar um simulador que manda o
  pedido pronto para o WhatsApp dela (próxima etapa do briefing v2).
  **Fora do ar desde 06/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.
  A versão de portfólio, com marca fictícia, está em `/negocios/demos/`.

- `/projetos/agroveterinaria-dores-do-rio-preto/` — demo do site da Inovar Agroveterinária (agropecuária, farmácia e
  clínica veterinária, lojas em Dores do Rio Preto e Guaçuí, ES). Mesmo padrão:
  `.htaccess` com noindex, faixa de demonstração e placeholder amarelo. Produtos
  só informativos (categorias + "perguntar no WhatsApp"): o cliente pediu para
  tirar catálogo, lista de pedido e seletor de loja. Agendamento de veterinário
  em 5 passos e calendário do rebanho (setas e arraste, sem barra). Números e
  rotas em `data/config.json`; calendário em `data/calendario.json`, todo
  marcado para revisão dos veterinários. Pendências em `interno/clientes/inovar/README.md`,
  não commitada.
  **Fora do ar desde 06/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.
  A versão de portfólio, com marca fictícia, está em `/negocios/demos/`.

- `/projetos/sistema-armazem-caparao/` — demo do sistema de gestão do Armazém Gerais Caparaó (romaneio,
  estoque, caderno de RV, pendências, relação de pagamentos), para vender o
  projeto. É sistema, não site: roda no navegador em ES modules sem build, com
  dados no `localStorage` e seed fictício; PDF pela impressão do navegador.
  `.htaccess` com noindex, faixa de demonstração, sem UET. As regras de cálculo
  ficam puras em `js/calculo.js`, testadas em
  `interno/clientes/armazem-caparao/testes/` (fora do git). Fica como prévia leve de venda.
  O sistema de verdade (React + Vite + Supabase, especificação de 03/10/2026) está em repositório
  próprio, `Desktop/armazem-caparao`, fora deste site: o modo demonstração dele leva um Postgres
  inteiro para o navegador (~5,5 MB) e não serve como link de venda. Pendências em `interno/clientes/armazem-caparao/README.md`.
  **Fora do ar desde 06/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/projetos/armazem-de-cafe-caparao/` — prévia do site institucional do mesmo cliente (o sistema é `/projetos/sistema-armazem-caparao/`),
  inspirada na estrutura da atlanticacoffee.com, mas para mercado interno: três caminhos (vender,
  guardar, comprar café), serviços tirados da operação real e placeholder amarelo para tudo que
  depende da entrevista. Contatos do cartão são reais; endereço, números e história não. `.htaccess`
  com noindex, sem UET. O roteiro da entrevista é um artifact privado no claude.ai (link em
  `interno/clientes/armazem-caparao/README.md`), que guarda as respostas para preencher a prévia.
  **Fora do ar desde 06/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.
- `/acervo/gabriela-carolina/` — prévia do site da Gabi (Gabriela Carolina: psicanálise, comportamento e
  Reiki, atendimento online; vende também os sprays e florais da Myano). Feita fora daqui e trazida
  em 05/10/2026. Mesmo padrão das outras prévias: `.htaccess` e meta com noindex, faixa de
  demonstração, sem UET, placeholder amarelo. Atendimentos, "Por onde começar?" (assistente de 5
  perguntas que monta a mensagem do WhatsApp), prints de depoimento em marquee e vitrine Myano vêm
  de `data/*.json`. Os prints são stories que ela mesma publicou; ainda falta autorização por
  escrito de cada cliente antes de virar site oficial. Prints originais e README do projeto em
  `interno/clientes/gabriela-carolina/`, fora do git.
  A versão de portfólio, com marca fictícia, é a Lívia Amaral, em `/negocios/demos/livia-amaral/`.
  O `css/style.css` daqui tem um `@media (min-width: 600px) {` sem fechar (linha 340) que deixa
  metade da página sem estilo abaixo de 600 px; corrigido na Lívia em 11/10/2026, não aqui.
  **Fora do ar desde 11/10/2026.** Desde 29/10/2026 mora no acervo, com senha (ver `/acervo/`), e o endereço antigo manda para a home. Ficou com senha quando as outras abriram, em 09/11/2026: tem material que espera autorização (ver `/projetos/`).
- `/acervo/bia-de-luca/` — prévia de redesenho do biadeluca.com.br (terapeuta vibracional quântica e
  palestrante, São Paulo, atende a distância), feita para prospecção em 05/10/2026. Conteúdo e
  fotos tirados do site atual dela, sem nada inventado; promessas de saúde suavizadas e aviso de
  terapia complementar. Mesmo padrão: `.htaccess` e meta com noindex, faixa de demonstração, sem
  UET, placeholder amarelo. "Por onde começar" e florais clicáveis montam a mensagem do WhatsApp.
  Pendências e argumentos de venda em `interno/clientes/bia-de-luca/README.md`, fora do git.
  **Fora do ar desde 06/10/2026.** Desde 29/10/2026 mora no acervo, com senha (ver `/acervo/`), e o endereço antigo manda para a home. Ficou com senha quando as outras abriram, em 09/11/2026: tem material que espera autorização (ver `/projetos/`).
- `/projetos/imobiliaria-rio-de-janeiro/` — prévia do site da Antonio's Corretagem de Imóveis (Recreio dos Bandeirantes, RJ,
  CNPJ ativo há 18+ anos), feita para prospecção em 06/10/2026 no molde da demo Vista Imóveis,
  mas clara (areia, azul-petróleo, coral). Vídeo do hero montado em ffmpeg a partir de três fotos
  do Wikimedia Commons (Recreio, Barra, Rio do alto), com crédito no rodapé; o vídeo só carrega
  depois do `load` e pausa fora da tela. Catálogo com filtros, comparador e simulador Price na
  gaveta do imóvel, mas os doze imóveis são **exemplo** (selo amarelo, fotos reaproveitadas das
  demos de imóveis). Avaliação em quatro passos monta a mensagem do WhatsApp. O número do WhatsApp
  ainda é o fixo do CNPJ (`ZAP` no topo do `js/main.js`). Mesmo padrão: `.htaccess` e meta com
  noindex, faixa de demonstração, sem UET. Pendências em `interno/clientes/antonios/README.md`.
  A versão de portfólio, com marca fictícia, é a Maré Mansa, em `/imoveis/demos/mare-mansa/`.
  **Fora do ar desde 11/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.
- `/projetos/odontologia-arapiraca/` — prévia do site da Doctors Odontologia Especializada (Arapiraca Garden Shopping,
  Arapiraca, AL), feita para prospecção em 12/10/2026 com as fotos da clínica e os cards da equipe
  que eles mesmos publicam (sete dentistas com CRO e a gerente). Paleta e tipografia (Jost) tiradas
  do banner deles: creme, dourado e grafite. Hero com a foto numa moldura em "D" (a marca deles),
  rostos da equipe num card e um marquee dourado de tratamentos, que só anda à vista
  (IntersectionObserver) e para com `prefers-reduced-motion`. O menu destaca a seção na tela.
  Cards da equipe entram em cascata e, no hover, sobem, dão zoom, ganham um brilho dourado e
  mostram o CRO (no celular o CRO fica sempre à vista). Atrás do site, um degradê dourado fixo
  (`body::before`) deriva devagar só com transform; seções claras são semitransparentes para
  ele aparecer.
  Tratamentos e equipe vêm dos objetos `TRATS` e
  `EQUIPE` do `js/main.js`; cada card e cada dentista abre o WhatsApp com mensagem própria, e o
  "Por onde começar" (três perguntas) indica o especialista e monta a mensagem. Avaliações são
  slot vazio, responsável técnico e EPAO do CRO-AL ficam como placeholder (o CFO exige no
  anúncio). O WhatsApp (`ZAP`) é o do link da bio; o banner mostra outro número, a confirmar.
  Mapa só carrega no clique. Marca d'água fixa no canto inferior esquerdo ("Site feito pela
  Theatrum", logo em `assets/img/theatrum-64.webp`) leva à home com
  `utm_source=previa&utm_medium=marca-dagua&utm_campaign=doctors`; sai na versão final. O
  servidor manda o navegador guardar CSS e JS por 7 dias: mudou um dos dois, sobe o `?v=` no
  `index.html`. Mesmo padrão: `.htaccess` e meta com noindex, faixa de prévia, sem
  UET. Fotos originais e pendências em `interno/clientes/doctors/`, fora do git.
  A versão de portfólio, com marca fictícia, é a Arco, em `/negocios/demos/arco/`.
  **Fora do ar desde 20/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.
- `/acervo/fornari/` — prévia da landing do Felipe Fornari (Team Fornari: treinador com consultoria
  online e presencial, sócio da Espaço Saúde em Caparaó, MG; presencial em Caparaó e Alto Caparaó), feita para prospecção em
  12/10/2026. Substitui o caminho bio → Linktree → Google Forms de 50 perguntas: o seguidor vê os
  resultados e faz uma aplicação de 7 perguntas (`js/aplicacao.js`, regras do plano no topo) que
  monta a mensagem do WhatsApp; a anamnese completa fica para depois do pagamento. Estética de
  guerreiro nórdico nas cores dele (preto-pedra, verde `#08A577`, neon `#2EE38A` em brilho e destaque, um toque
  de ouro), tudo em SVG próprio: emblema do clã, nós entrelaçados, barras com traços e marcas de
  inspiração rúnica desenhadas por `js/runas.js` (sem fonte extra), cartas de antes/depois em leque e a
  serra do Caparaó com o Pico da Bandeira no rodapé, com um atleta rompendo a pedra. **Nada de
  símbolo pagão** (Odin, Thor, Valknut, Mjölnir...): ele declara fé cristã. Por isso as
  marcas do `runas.js` não são letras do Futhark: tiwaz e ansuz são runas de deuses e a
  othala tem uso neonazista. Não troque por runas de verdade. Títulos em Bebas Neue (a fonte das artes dele), corpo em Inter. Fotos dele (retrato no
  hero, à direita no computador e no topo no celular; academia em "quem é") vêm de
  `assets/fotos/felipe/`, tiradas do Instagram dele para a prévia; os originais ficam em
  `interno/clientes/fornari/originais/`. As cartas de resultado são 14 artes de antes e depois recortadas dos posts dele
  (`assets/antes-depois/`), **autorizadas só para a prévia**: no site oficial, cada aluno
  precisa autorizar o uso no site. Elas passam num carrossel (carta da vez no centro, vizinhas
  inclinadas e girando em 3D, até a borda da tela no computador com degradê nas laterais;
  troca a cada 3,2 s só à vista, para só com o mouse sobre a carta do centro ou foco de
  teclado (pausar na seção inteira travava o carrossel); setas grandes nas laterais e
  arraste com dedo ou mouse, as cartas acompanhando), e as
  divisórias (contador e troca de seção) são uma linha fina que some nas bordas, com um
  losango no centro, paradas. Títulos de
  seção têm a barra ornamental só em cima. Fundos com ritmo (12/10/2026): sem textura de pedra;
  preto `#0A0B0A` com grão de filme fixo a 5%; hero com o retrato em duotone gerado em
  arquivo (`retrato-duo-*`, sem filtro na página); serra do Caparaó em três camadas com névoa
  depois do hero (parallax leve, só à vista); holofote verde e reflexo nas cartas; "três
  passos" em branco-osso; nó gigante a 4% atrás da aplicação; "quem é" sobre a foto da
  academia já desfocada em arquivo (`academia-blur.webp`, 4 KB); "seu arsenal" em verde
  sólido; 22 brasas em CSS em cada seção de fundo preto (resultados, aplicação, feedbacks,
  planos e dúvidas: `.tem-brasas`), paradas fora da tela; cortes diagonais de 3,5°
  (`.corte`) entre as seções escuras. Contraste conferido: o menor é 5,7:1. Fontes servidas
  daqui (`fonts/`, OFL) com preload: o Google Fonts custava a troca de fonte tardia e
  deixava a Performance em 85-88. Lighthouse mobile no ar: Performance 97-99,
  Acessibilidade 100 (SEO baixo é o noindex). Logos dele (monograma "FPe" e Team Fornari)
  recortadas de print, brancas em fundo transparente, em `assets/img/`: no topo só a Team
  Fornari; o monograma fica só no ícone da aba e na página de links (só o "FPe" do centro). Cartas e números vêm de `data/resultados.json`
  e `data/config.json`, com `null` virando placeholder. `ZAP` vazio no `js/main.js` e no
  `links/`. `/acervo/fornari/links/` substitui o Linktree. Mesmo padrão: `.htaccess` e meta com
  noindex, faixa de demonstração, sem UET, marca d'água com `utm_campaign=fornari` (`fornari-links` no `/links/`).
  CSS, JS e os `fetch` dos JSON com `?v=`: mudou um deles, sobe o número (o navegador
  segurava o `resultados.json` antigo e o carrossel aparecia com as cartas de exemplo). Pendências
  em `interno/clientes/fornari/README.md`, fora do git.
  Saiu do ar em 13/10/2026 e voltou no mesmo dia, a pedido.
  **Fora do ar desde 20/10/2026.** Desde 29/10/2026 mora no acervo, com senha (ver `/acervo/`), e o endereço antigo manda para a home. Ficou com senha quando as outras abriram, em 09/11/2026: tem material que espera autorização (ver `/projetos/`).
  A versão de portfólio, com marca fictícia, é o Clã Valente, em `/negocios/demos/cla-valente/`.
- `/acervo/nerd-club/` — prévia do site da Nerd Club (loja de games, oficina de videogame e
  colecionáveis na Várzea, Teresópolis, RJ) com a InCubo (impressão 3D, marca parceira),
  para prospecção, desde 14/10/2026. O brief do cliente pedia Astro + Tailwind + Vercel;
  ficou estático no molde da casa, Astro só se ele fechar com domínio próprio. Conceito
  "INSERT COIN": fliperama synthwave (roxo `#5B1A9A`, fundo `#0B0820`, neon magenta,
  ciano e amarelo; a InCubo vira "Mundo 2" em azul `#2B3BFF` e vermelho `#E8232A`),
  Press Start 2P só em título curto e botão, VT323 em detalhe de tela, Inter no corpo,
  as três servidas daqui. Pixel art **só original**: os flyers deles usam Mario, Link e
  logos de console, o site não. Contato, horário e cupom em `js/config.js` (null vira
  placeholder) e um `whatsappLink()` só; vitrine, serviços, InCubo, avaliações e
  antes/depois em `data/*.json`, com `_leia` dizendo o que pode entrar. Os produtos são
  todos exemplo; antes/depois fica vazio até vir foto real. As avaliações são 5 reais do
  Google Maps (as que aparecem sem login, de 52, nota 5,0), texto igual ao original e
  sobrenome abreviado; horário também veio do perfil do Google. Sem `aggregateRating` no
  JSON-LD: o Google não aceita nota da própria empresa marcada no site dela (o "guia de
  limpeza" do Instagram tem "depois" de banco de imagem). Desbloqueio fora da prévia
  (`ativo: false`): os flyers prometem "jogos infinitos". O COINS do HUD é moeda que o
  visitante junta explorando, não número da loja. Em fases: 1 (base) e 2 (home)
  no ar; `/oficina`, `/loja` e `/incubo` vêm na 3, e até lá os cards e o menu levam
  às seções da home. A home: abertura de 1,7 s (uma vez por sessão, pulável, nunca com
  movimento reduzido nem em `?still=1`, que desliga tudo que se mexe), seleção de
  missão com setas do teclado e atributos tirados dos flyers (nada de "garantia", que
  ninguém confirmou; desde 16/10/2026 os cards da missão e os serviços da
  oficina são caixas de jogo amarelas, com canto em degrau feito por sombra, sem
  border-radius, e a da InCubo fica azul), diagnóstico rápido em `js/diagnostico.js` (montado por
  `[data-diagnostico]`, reaproveitável na `/oficina`; os serviços ao lado são blocos curtos em
  duas colunas, com `nomeCurto` e `curto` do `servicos.json`, e o texto longo fica para a
  `/oficina`; o prazo é uma linha só, `prazos` no `config.js`, placeholder enquanto `null`), antes/depois arrastável,
  vitrine em cartuchos, InCubo com o "warp" de entrada, high scores e mapa só no clique. O título do hero vai em linhas curtas e
  caixa-alta: em Press Start, frase longa em minúscula não se lê. O menu do topo e o de
  pausa acendem a seção à vista (`aria-current`; restauração conta como oficina, rodapé
  como visite) e o botão de som mostra ON/OFF. Oito moedas secretas (`[data-moeda]`,
  `js/moedas.js`) ficam nas faixas vazias entre as seções; quem clica descobre o jogo
  (aviso "1/8"), e quem junta todas abre a tela do cupom (`NC.cupom` no `config.js`,
  `codigo` e `beneficio`). Sem código, a tela mostra placeholder e não oferece WhatsApp,
  para ninguém pedir à loja um cupom que não existe. Progresso no `localStorage`
  `nc-moedas-secretas`; quem já juntou todas reabre o cupom clicando no COINS do topo.
  O Press Start tem as maiúsculas acentuadas, mas desenha pequenas e parecem minúsculas ("VOCê"):
  evite Ê e Ó em título de pixel. Não tem ★ ▶ ◀ ♥ (caem na fonte do sistema).
  Desde a auditoria de 14/10/2026 (`interno/clientes/nerd-club/auditoria-2026-10-14.md`):
  Lighthouse mobile 97 / acessibilidade 100 / CLS 0; SEO 100 numa cópia sem noindex. O
  CLS era o título do hero mudando de altura quando a fonte de pixel chegava: as fontes
  de reserva (`Pixel Reserva`, `Tela Reserva`, `Inter Reserva`) têm a largura medida das
  de verdade, não tire. O chão synthwave é um fundo fixo da página (`.fundo`), parado, e
  as seções têm fundo translúcido com bordas em degradê para ele aparecer entre elas.
  No celular, missões em 2x2, antes/depois em carrossel e categorias da InCubo em duas
  colunas. Cache no `.htaccess` da pasta; JSON fica em 1 hora porque o dono edita.
  No pé da Oficina, uma corrida de enfeite (`#corrida`): o Nerdinho, robozinho de pixel
  original, junta moedas fugindo de duas bolas de poeira, pega a ventoinha turbo e a
  poeira foge. Foi pedido "tipo Pac-Man" e saiu assim de propósito: Pac-Man é da Bandai
  Namco, e a mecânica pode, o personagem não. A poeira é bola redonda com fiapos e
  fica bege no susto: a primeira versão, de saia ondulada que ficava azul, era o fantasma. Ciclo de 16 s só em transform e opacidade,
  anda só à vista e com a aba aberta; as moedas são montadas no `home.js` com o atraso
  calculado pela largura (mudou o tempo no CSS, muda `CICLO` lá). Mesmo padrão: `.htaccess` e meta com noindex, faixa de prévia, sem UET,
  marca d'água com `utm_campaign=nerd-club`. Brief, prints e pendências em
  `interno/clientes/nerd-club/`, fora do git. A foto da fachada veio
  de um print que o Matheus mandou junto com o brief.
  **Fora do ar desde 28/10/2026.** Desde 29/10/2026 mora no acervo, com senha (ver `/acervo/`), e o endereço antigo manda para a home. Ficou com senha quando as outras abriram, em 09/11/2026: tem material que espera autorização (ver `/projetos/`).

- `/projetos/engenharia-manhuacu/` — prévia do site da THS Engenharia e Construtora (projeto, administração e execução
  de obras, Manhuaçu, MG), feita para prospecção em 14/10/2026 a partir do Instagram
  (@engenhariaths: serviços e endereço na bio), do letreiro e do Linktree (WhatsApp, e-mail,
  Facebook). `og:image` em JPG (`assets/og.jpg`) por causa do WhatsApp. Base clara desde
  18/10/2026 (o preto do letreiro deixava o site escuro, a pedido): fundo `#F5F3EF` alternando com
  branco e areia, grafite `#26282C` só em "como trabalhamos", na faixa de prévia e no rodapé, e o
  laranja da marca (`#EE7A2A` em botão e faixa; `#C9601D` em título e `#B9541A` em texto
  pequeno sobre o claro). Mapa e "Abrir no Google Maps" pelas coordenadas do perfil THS
  Engenharia no Google (-20.2558808, -42.0346828), não pelo endereço, que punha o pino fora do
  lugar; as mesmas estão no `geo` do schema. No rodapé, desde 18/10/2026, um QR pequeno com "Avalie-nos" (a pedido: a seção
  "Já fez obra com a THS?" saiu), que também é link e leva ao formulário de avaliação do Google
  (`writereview?placeid=ChIJK2zChQwDuwARd71cV-XKYgs`, Place ID montado do `ftid` do perfil e
  conferido no Maps). Cartão de balcão A6 com o mesmo QR em
  `interno/clientes/ths/qr-avaliacao/`. No hero, desde 18/10/2026, um vídeo cobre o fundo da seção: três renders de
  uma casa (prints do Instagram deles, sem as setas do carrossel) com zoom lento e fusão, 10,8 s
  em loop. No computador, `assets/video/casa-largo.mp4` (1280x720): o render em pé, nítido,
  encostado à direita e o resto do quadro com a mesma imagem desfocada, sob um véu claro
  (`.hero__fundo::after`) que segura o texto à esquerda. Até 700 px, `casa.mp4` (640x800) em pé,
  embaixo do texto. Cada um tem o seu pôster como fundo do contêiner, e o vídeo só aparece
  (`.pronto`) quando já está tocando. Quadros no Pillow pelo
  `interno/clientes/ths/casa-102/build.py`; mudou o vídeo, sobe o `?v=` do `data-src`.
  Carrega depois do `load`, nunca com movimento reduzido, economia de dados ou `?still=1`, e
  pausa fora da tela. É render, então o rótulo diz "Projeto em 3D". No canto do hero, um selo
  redondo parado ("projeto · administração · execução" em volta da marca), ideia tirada do selo
  "padrão Loba" da loba.com.br, concorrente deles em Manhuaçu. Logo redesenhado
  em SVG (`#ths-marca` no próprio HTML e `favicon.svg`). Barlow e Barlow Condensed em caixa-alta,
  como nos posts deles, e os títulos são frases dos próprios posts. Seções: hero, números
  (placeholder), três serviços, sistema em EPS, "por onde começar" (três perguntas que montam a
  mensagem do WhatsApp), obras (galeria com filtro por etapa e lightbox, lista `OBRAS` no
  `js/main.js`; nomes dos destaques do Instagram), como trabalhamos, quem somos e contato (mapa
  só no clique). As 20 fotos em `assets/fotos/` são recortes dos prints do feed, sem texto nem
  logo, ampliados 2x: baixa resolução, pedir os originais para o site oficial. Mesmo padrão:
  `.htaccess` e meta com noindex, faixa de prévia, sem UET, placeholder amarelo, marca d'água
  com `utm_campaign=ths`. Prints e pendências em `interno/clientes/ths/`, fora do git.
  **Fora do ar desde 20/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/projetos/cabanas-alto-caparao/` — prévia do site das Cabanas Vila Serena (cabanas A-frame em construção em
  Alto Caparaó, MG, na mesma cidade do Recanto), desde 16/10/2026, a partir de um briefing em
  quatro etapas. **Divisão e visual copiados da demo Maré Mansa** (`/imoveis/demos/mare-mansa/`),
  a pedido: Fraunces, Inter e rótulo mono, hero com dois botões (o card branco de busca da Maré Mansa saiu: na Vila só repetia a lista de espera), faixa de fatos, cards
  altos de foto ("por dentro da Vila", no lugar das regiões), seção escura com passo a passo,
  quatro passos ligados (como reservar e obra), sobre (Café da Vila), dúvidas em sanfona e
  contato com mapa; as cores são as dos renders (grafite, madeira `#8A5426` no claro, âmbar nos
  botões) e o logo fica em Jost fino, como o letreiro. O card de cada cabana segue o da Pousada
  do Bezerra (concorrente): duas fotos, texto e uma fileira de comodidades com ícone desenhado
  aqui (`c-*` no HTML, nome em `icone` no `cabanas.json`). A lista de espera (etapa 2 do
  briefing) já existe: quatro passos que montam a mensagem do WhatsApp. A tela final diz "falta só enviar",
  não "vocês estão na lista", porque só entra quem envia. Sem campo de WhatsApp: a mensagem já
  sai do número da pessoa. Condição de inauguração só aparece se `condicaoInauguracao` tiver
  texto; o simulador de reserva (`modo: "reservas"`) ainda não existe. Todas as imagens são
  renders do projeto e levam o selo de imagem ilustrativa (a `og.jpg` também, gravado nela); um render tem o letreiro antigo
  "Vila da Serra chalés" e entra cortado: esse nome não aparece no site. Dúvidas, distâncias,
  por perto e obra vêm do `info.json`; colchete vira placeholder. Distâncias são estimativa
  marcada para confirmar. Carrossel arrasta com o mouse. O hero tem vídeo
  (`assets/video/hero.mp4`, 1280x720, e `hero-m.mp4`, 540x960 para celular em pé; ~2,6 MB e
  ~1,6 MB): renders alternados com quatro fotos da região do Wikimedia Commons (serra, Pico da
  Bandeira e uma rua de Alto Caparaó), créditos no rodapé. Começa e termina na fileira, que é o
  pôster. Cada quadro é gerado no Pillow com recorte fracionado, a 30 fps: o zoompan do
  ffmpeg arredonda o recorte para o pixel e o zoom lento tremia. Mudou o vídeo, sobe o `?v=` do
  `data-src`. Carrega depois do `load`, nunca com movimento reduzido, economia de dados ou
  `?still=1`, e pausa fora da tela. O vídeo não tem texto gravado (o corte do `cover` comia o
  rótulo): o selo do HTML troca de texto pelo tempo do vídeo (`ROTULOS` no `main.js`, passo de
  3,6 s); mudou a ordem ou a duração dos trechos, mude lá. Script do vídeo e fotos em
  `interno/clientes/vila-serena/video/`. "Como chegar" (menu e botão) tem bolinha vermelha
  pulsando, a pedido. O WhatsApp mora no `ZAP` do `main.js` e nos links do HTML, não no `info.json`. Mesmo padrão: `.htaccess` e meta com
  noindex, faixa de prévia, sem UET, marca d'água com `utm_campaign=vilaserena`. Renders
  originais e pendências em `interno/clientes/vila-serena/`, fora do git.
  **Fora do ar desde 19/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/projetos/estetica-espera-feliz/` — prévia do site da Clínica Estética Facial e Corporal (Centro de Espera Feliz,
  MG; Grazi Santana no facial, Amanda Simiqueli no corporal; eleita a melhor clínica de estética
  da cidade em 2025), desde 16/10/2026, a partir de um briefing em quatro prompts. Estrutura da
  Arco/Doctors (hero com foto em arco e chip da equipe, letreiro, faixa de confiança,
  tratamentos, "por onde começar", equipe, resultados com a faixa do Chá Autoestima, clínica,
  avaliações e prêmio, consulta online, dúvidas, como chegar e CTA final), identidade tirada das fotos da
  clínica: off-white, greige, café `#3B302A`, nude `#C9A99A` e o dourado do espelho em arco
  (`#B08D57`, só em fio e ícone; texto dourado usa `#7D5F33`, e o taupe de texto é `#6E6155`,
  porque o `#8F8174` do briefing dá 3,4:1). Bodoni Moda e Jost servidas daqui (`fonts/`, OFL).
  Mármore da "A clínica" é SVG de turbulência no CSS, sem imagem. Tudo que a clínica muda fica
  em dados: contato e horário em `js/config.js` (null vira placeholder), tratamentos, equipe
  (com WhatsApp por profissional, hoje os dois iguais), triagem, antes e depois e o Chá
  Autoestima em `data/*.json`, com `_leia` em cada um. Triagem de três perguntas
  (`data/triagem.json`: opção → tratamento → profissional) monta a mensagem e manda para a
  profissional indicada. Antes e depois só mostra item com `autorizado: true` e as duas
  imagens; sem nenhum, a prévia mostra cards de exemplo sem foto, com o comparador
  funcionando. `eventos.json` com `ativo: false` remove a faixa do Chá. Fora do briefing, de
  propósito: o modal de WhatsApp da Theatrum (`js/leads.js`) não entra, porque mandaria lead
  da clínica para o e-mail da Theatrum; o `aggregateRating` também não (nota da própria
  empresa no schema, mesmo caso da Nerd Club); o evento `triagem_concluida` só sai com
  `EF.rastrear = true`, no site oficial. Os rostos do chip foram recortados do post
  "Atendimento online". OG em `assets/og-image-v1.jpg`. Mesmo padrão: `.htaccess` e meta com
  noindex, faixa de prévia, sem UET, placeholder amarelo, marca d'água com
  `utm_campaign=esteticaef`. Fotos originais e pendências em `interno/clientes/esteticaef/`,
  fora do git.
  **Fora do ar desde 20/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/projetos/chaveiro/` — prévia do site do Bruno Chaves (chaveiro, DDD 32, primo do Matheus),
  desde 18/10/2026, a partir do cartão, da fachada e de fotos de chave de carro entregue
  (Toro, Ram, Civic, Ford), que são as únicas imagens: ~300 px, pedir as originais. Página
  única pensada para a emergência no celular: barra fixa embaixo com "Ligar agora" (amarelo,
  maior) e WhatsApp; no computador ela flutua no canto. Título do hero é o slogan da vitrine
  dele ("Perdeu, quebrou ou esqueceu?"). Serviços em linguagem de quem tem o problema
  (`data/servicos.json`, tirados da placa; os urgentes têm "Ligar" ao lado), seção amarela de
  chave de carro com as fotos e um pedido de 4 perguntas que monta a mensagem mastigada,
  "por que chamar o Bruno", a loja e dúvidas (`data/faq.json`). Cores do cartão (amarelo
  `#FFD21F`, vermelho `#E23B1E` só em fundo e ícone, preto), Bebas Neue e Inter servidas
  daqui. Cidade, endereço, horário, plantão, tempo de chegada, CNPJ, pagamento, mapa e áreas
  ficam em `js/config.js` (null vira placeholder). A barra fixa fica à vista desde o topo, não só depois da primeira tela como pede o padrão: na emergência a pessoa liga na hora. Logo provisório em SVG (o mascote do
  cartão não foi redesenhado). Sem `js/leads.js`, mesmo motivo da `/projetos/estetica-espera-feliz/`. Mesmo
  padrão: `.htaccess` e meta com noindex, faixa de prévia, sem UET, marca d'água com
  `utm_campaign=bruno-chaves`, OG em `og-image-v1.jpg`. Pendências em
  `interno/clientes/bruno-chaves/README.md`, fora do git.
  **Fora do ar desde 20/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/projetos/advocacia-espera-feliz/` — prévia do site do Cabral & Miranda (escritório de advocacia de duas sócias,
  Lorraine Cabral da Cunha e Alda Miranda, Rua Ernesto Grillo, 54, Centro de Espera Feliz, MG),
  desde 18/10/2026, a partir de um briefing em quatro prompts e do print do Instagram. **É
  publicidade de advocacia (Provimento 205/2021):** sem preço, "consulta gratuita", promessa de
  resultado, superlativo ou depoimento; frase que explica direito leva [REVISAR]. Verde-escuro
  `#12291F` e floresta `#1C3B2C` do logo, dourado `#C2A15F` do monograma (texto dourado pequeno
  sobre claro usa `#6E5426`, porque o `#8C6F35` do briefing dá 4,1:1), oliva só nos losangos do
  post do Dia do Advogado, pedra `#D9D6CF` da parede. Cinzel (títulos curtos; parágrafo longo vai em
  Lato, Cinzel só tem caixa-alta) e Lato servidas daqui. Monograma CM redesenhado em SVG
  (`#cm-marca`). Papel rasgado uma vez só, na entrada do "Quem somos". Áreas, triagem de três
  perguntas (área → advogada, "Não sei dizer" vai para o geral, "urgente" troca o botão),
  checklist de documentos por área (manda a lista para o próprio WhatsApp com `wa.me/?text=`) e
  dúvidas vêm de `data/*.json`; contato em `js/config.js`. **Qual número é de cada advogada não
  está confirmado** (provisório na ordem da bio) e nem quem está de vermelho ou de preto: por isso
  não há foto individual, e cards e triagem mostram as iniciais num losango. As três fotos são
  recortes do print, ampliados 2x. No computador, modal próprio de três opções (me chamem, e-mail,
  QR), com Web3Forms do escritório em `CM.web3formsKey`; sem chave, mostra o aviso de prévia. Sem
  `js/leads.js` da Theatrum, mesmo motivo da `/projetos/estetica-espera-feliz/`. Mesmo padrão: `.htaccess` e meta com
  noindex, faixa de prévia, sem UET, marca d'água com `utm_campaign=cabralmiranda`, OG em
  `og-image-v1.jpg`. Briefing, print e pendências em `interno/clientes/cabralmiranda/`, fora do git.
  **Fora do ar desde 20/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/projetos/pousada-domingos-martins/` — prévia do site da Pousada Canto dos Pássaros (chalés de madeira e tijolinho,
  café da manhã incluso, Rodovia Afonso Cláudio km 4, Aracê, Domingos Martins, ES, região de Pedra Azul),
  desde 20/10/2026, a partir do Instagram (@pousadacantodospassaros.es) e de prints dos stories. Cada
  chalé tem nome de pássaro (Sabiá, João de Barro, Canário, Colibri, pelas plaquinhas); o card leva um
  passarinho em SVG na cor da ave e "Quero o {chalé}" desce para o simulador com ele marcado. Cores das
  fotos: madeira escura `#2B1D15` (café e rodapé), verde musgo `#24361F` (reserva), cedro `#A9542A` nos
  botões, amarelo canário `#E8B84A` sobre escuro; Fraunces e Jost servidas daqui. O itálico do Fraunces
  tem o h, o b e o k apontados para as versões `.alt` (o desenho padrão tem um gancho que se lê "ĥ"):
  refez a fonte, refaça isso. Hero com quatro fotos em fusão (só opacidade e transform, para fora da tela
  e com a aba escondida) e três passarinhos em voo em CSS; cortes de serra entre as seções. "Monte sua
  estadia" (datas, adultos, crianças, chalé, ocasião) monta a mensagem mastigada; o pagamento publicado
  (50% para reservar, restante em dinheiro, Pix ou PicPay) é o do story deles. Galeria de 8 fotos em
  grade 4x4 sem buraco (a ordem do `data/espacos.json` importa, está no `_leia`) com foto ampliada.
  Diária, capacidade, camas, horários, pet, cancelamento e CNPJ são placeholder (`js/config.js` e
  `data/*.json`); depoimentos são slot vazio, com o número de seguidores do Instagram ao lado. Sem
  `js/leads.js` e sem modal: todo WhatsApp, inclusive o do simulador, abre o `wa.me` direto também
  no computador (pedido de 20/10/2026, vale para site de cliente; ver `padrao-sites.md`). No rodapé, QR
  de avaliação no Google (SVG embutido, também é link), Place ID `ChIJhW4orcCRuQARbPE3hl_OfDE` montado
  do `ftid` do Maps e conferido no Chrome em 20/10/2026. Mesmo padrão: `.htaccess` e meta com noindex, faixa de prévia, sem UET, marca
  d'água com `utm_campaign=cantodospassaros`, OG em `og-image-v1.jpg` (HTML de origem em
  `interno/clientes/cantodospassaros/og/`). Prints e pendências em `interno/clientes/cantodospassaros/`,
  fora do git.
  **Fora do ar desde 28/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/projetos/academia-espera-feliz/` — prévia do site da Zini Body Center (academia: musculação, CrossZini, personal, nutrição,
  moda fitness e Espaço Kids, R. Dom Carloto, 36, Centro de Espera Feliz, MG), desde 20/10/2026, a
  partir do perfil do Google, do Linktree, do Instagram do @crosszini e de prints dos stories. WhatsApp
  (32) 9849-7151 é o destino do `wa.me/message` do "Fale com a Zini" (conta comercial
  `academiazini@gmail.com`). Cores do letreiro: preto, amarelo do logo `#F5C400` e a luz azul do teto
  `#3D6DFF`, só em linha de luz, nunca em texto. Archivo servida daqui em dois arquivos: corpo
  variável (25 KB) e o título largo estático (wdth 125, 800, 11 KB), a letra do "ZINI BODY". Logo
  redesenhado em SVG (`#zini-marca`); o elmo do CrossZini é recorte do avatar do Instagram. Hero a
  pedido inspirado num modelo de academia: foto sangrando à direita, nota do Google embaixo dos
  botões, selo redondo girando, três programas numerados, card de números e o sábado cortesia no
  lugar de "teste grátis"; embaixo, letreiro amarelo com as palavras deles. Selo e letreiro só se
  mexem com o hero à vista e a aba aberta; com movimento reduzido ou `?still=1` o letreiro vira
  faixa parada. **As fotos do espaço são renders do projeto** (prints do Instagram) e levam o selo
  "Imagem do projeto"; só a sala com alunos é foto. Os preços são da tabela dos stories (58 semanas
  antes de 20/10/2026; o recorrente, de 226) e têm aviso de confirmar (`confirmar` no
  `data/planos.json`). Os cards de plano dividem as linhas da grade (`subgrid`): título, texto,
  tabela, observação e botão alinhados nos quatro. O de `"destaque": true` fica amarelo com o selo
  "Mais vendido", pedido do Matheus sem dado de venda: leva `[confirmar]` enquanto `confirmar` for
  true. CrossZini é o nome do CrossFit deles (o post diz "CrossFit"): o site chama a aula de
  CrossFit, a pedido. "Monte seu plano" (o quê, horário, frequência, pagamento) sai do mesmo JSON e
  manda a mensagem mastigada com o valor da tabela e o custo por treino. "Como chegar" com bolinha
  vermelha pulsando, a pedido (menu, hero, rótulo e botão de rota). Canal do Aluno e Espaço Kids
  são os Google Forms do Linktree. QR de avaliação no rodapé, Place ID
  `ChIJ3UsLz4afuwARsNOHrnFj_mI`, conferido no Chrome em 20/10/2026. Sem `js/leads.js`, WhatsApp
  direto. Mesmo padrão: `.htaccess` e meta com noindex, faixa de prévia, sem UET, marca d'água com
  `utm_campaign=zini`, OG em `og-image-v2.jpg` (HTML em `interno/clientes/zini/og/`). Prints e
  pendências em `interno/clientes/zini/`, fora do git.
  **Fora do ar desde 28/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/acervo/o2fitness/` — prévia do site da O2 Fitness Academia (musculação, R. José Grillo, 140, Centro de
  Espera Feliz, MG, a mesma cidade da Zini), desde 21/10/2026, feita a partir do `/projetos/academia-espera-feliz/` com o perfil
  do Google, a bio do Instagram (@o2_fitness_academia) e 11 fotos que o Matheus mandou. Mesma
  estrutura e motor da Zini, com o amarelo trocado pelo verde-limão do logo (`#8FCF56`) e a luz azul
  pela luz verde dos pilares do salão. Todas as imagens são fotos reais (sem selo de projeto). O
  título do hero é "A sua academia no Centro de Espera Feliz" (a frase da parede, "Seja forte quando
  estiver fraco", saiu do site em 21/10/2026, a pedido; ficou só a foto dela na galeria). A O2 não publica preço: `data/planos.json` tem três planos **de exemplo**, a pedido (Mensal
  R$ 150, Trimestral R$ 140/mês, Anual R$ 125/mês, de segunda a sexta e sábado até as 16h), com o
  aviso amarelo "valores de exemplo"; troque pela tabela real. Com `grupos` vazio, a seção vira o
  convite para pedir a tabela no WhatsApp. No lugar do "Monte seu plano", "Por onde começar": objetivo, nível, horário e frequência,
  sem preço, mandando a mensagem mastigada. A seção do CrossZini virou "A equipe" (foto do time,
  responsável técnico e CREF em placeholder). QR de avaliação no rodapé, Place ID `ChIJvSfPO0yfuwAReEiejl2uP5k`, conferido no Chrome em
  21/10/2026. Nota 5,0 em 13 avaliações; sem login o Google só mostra 5, e 3 delas estão no
  "Por que a O2" (`data/avaliacoes.json`, texto igual ao original, sobrenome abreviado, autorização
  pendente). Página "Fale conosco" em `contato/` (ver a seção sobre ela, abaixo). Sem `js/leads.js`, WhatsApp direto. Mesmo padrão: `.htaccess` e meta com noindex, faixa
  de prévia, sem UET, marca d'água com `utm_campaign=o2fitness`, OG em `og-image-v2.jpg` (HTML em
  `interno/clientes/o2fitness/og/`). Fotos originais e pendências em `interno/clientes/o2fitness/`,
  fora do git.
  **Fora do ar desde 28/10/2026.** Desde 29/10/2026 mora no acervo, com senha (ver `/acervo/`), e o endereço antigo manda para a home. Ficou com senha quando as outras abriram, em 09/11/2026: tem material que espera autorização (ver `/projetos/`).

- `/exemplo-academia-v3q9/` — **cópia aberta, sem senha, da `/acervo/o2fitness/`**, desde 09/11/2026,
  para mandar como exemplo a academias na prospecção (a primeira foi a IronGym, de Belo Horizonte).
  O sufixo só dificulta adivinhar o endereço: o repositório é público. Igual à O2, com três
  diferenças: o `.htaccess` não tem a condição do cookie, as URLs absolutas (og, canonical, schema)
  apontam para a pasta nova, para a prévia aparecer no WhatsApp, e a marca d'água leva
  `utm_campaign=exemplo-academia`. A faixa continua dizendo que é uma demonstração para a O2.
  Noindex, fora do sitemap, da `/projetos/` e de todo menu. Mexeu na O2, a cópia não acompanha. Para
  fechar, apague a pasta.

- `/projetos/academia-garopaba/` — prévia do site da RAR Academia (musculação, cardio, plano família e loja de suplementos
  na recepção, Rod. Abílio Manoel de Lima, km 7, Encantada, Garopaba, SC), desde 22/10/2026, feita
  a partir do `/projetos/academia-espera-feliz/` com o perfil do Google, a bio e o Linktree do @rar.academia e 18 prints que o
  Matheus mandou. Amarelo dos stories (`#FCD345`) e, no lugar da luz azul da Zini, o LED amarelo em
  zigue-zague do teto deles (`#zigue`, SVG parado). Título do hero é a frase da parede da recepção
  ("Se for para sofrer, que seja na RAR"); o superlativo da bio ("a melhor academia de Garopaba")
  não entra. Planos do story (`data/planos.json`, com aviso de confirmar): Mensal, Trimestral 3x,
  Semestral 6x, Família, e "de passagem" (Semanal e Diária) em faixa própria, porque Garopaba é
  turística; a economia sobre o mensal é calculada pelo `main.js`. "Monte seu plano" pergunta se mora
  ou está de passagem e indica o plano mais barato da tabela (2 diárias, semanal a partir de 3 dias,
  mensal para mais de uma semana). **Tour 360°** (`#tour`): o photosphere do perfil do Google (RD 360
  Tour Virtual) num iframe `maps/embed?pb=...!1s<ik>` sem chave de API, só no clique (`tour360` no
  `config.js`). **Loja de suplementos** (`#suplementos`, `data/suplementos.json`): sacola no
  `localStorage` `rar-sacola`, produtos desenhados em SVG pelo `main.js`, pedido mastigado no WhatsApp
  para retirar na recepção; **todos os produtos são exemplo** até a RAR mandar a lista. Espaço kids (cercado, com grama, puff, mesinha, brinquedos e TV) no card de família, no
  hero, nos fatos, na galeria e numa dúvida; a foto dele e a do expositor de suplementos são prints
  do tour 360° com as setas de navegação apagadas ou recortadas. Na proposta,
  a loja é bônus para quem fechar os 12 meses de acompanhamento (vai no PDF, não no site). Logo é
  recorte do avatar do Instagram. QR de avaliação no rodapé, Place ID `ChIJbWaaTIXTJpURlFr3g9EC2rg`,
  conferido no Chrome em 22/10/2026. Página "Fale conosco" em `contato/`. Sem `js/leads.js`, WhatsApp
  direto. Mesmo padrão: `.htaccess` e meta com noindex, faixa de prévia, sem UET, marca d'água com
  `utm_campaign=rar`, OG em `og-image-v1.jpg` (HTML em `interno/clientes/rar/og/`). Prints e
  pendências em `interno/clientes/rar/`, fora do git.
  **Fora do ar desde 28/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde 09/11/2026 está aberta para quem tem o link, no endereço acima, sem o nome do negócio (ver `/projetos/`), e o endereço antigo manda para a home.

- `/acervo/megaacademia/` — prévia do site da Mega Academia (musculação e ginástica desde 2011, Av. Campos
  Novos, São Vicente, Itajaí, SC), desde 22/10/2026, feita a partir do `/acervo/o2fitness/` com o perfil do
  Google, a bio do @megaacademiaitajai, três flyers de preço e fotos que o Matheus mandou. Preto com
  o laranja e o ouro do anel do logo (`#F59A23`, `#FFC94A`; texto pequeno sobre claro em
  `#8F4500`); títulos sobre escuro com o degradê ouro e laranja dos flyers. Logo redesenhado em SVG
  (`#mg-marca`: anel em meia-lua e o atleta com a barra). Título do hero é o slogan do letreiro
  ("Sua saúde é nosso compromisso"). No computador o hero cabe inteiro na primeira tela (a pedido,
  23/10/2026): números e "Venha conhecer" ao lado do título, atalhos numa faixa baixa e sem o selo
  girando; sem nota do Google nem endereço embaixo dos botões. No lugar da "Equipe" da O2, a seção "Aulas coletivas"
  (`#aulas`), com os nomes escritos na fachada (jump, step, bike, ritmos, local, abdominal,
  alongamento) e a grade em placeholder. Os três planos são as promoções dos posts fixados de
  outubro (2 meses R$ 259,99 no Pix; seis meses pagando cinco; a partir de R$ 89,99 em 12x), com a
  linha `fonte` do `planos.json` pedindo para confirmar. Cards no desenho dos da RAR, a pedido:
  preço grande (`preco`, `antes`, `sobre`) no lugar da tabela. "Por onde começar" tem cinco perguntas (a 2ª: musculação, aulas ou os dois).
  Endereço do Google é 1206 e o dos flyers é 1212: placeholder até confirmar. Avaliações: o Maps só
  abre completo com o Chrome em janela (headless dá a visão limitada sem avaliação nenhuma) e, sem
  login, mostra 5 de 275; quatro entraram, a que fala de remédio de diabetes suspenso ficou de fora
  (promessa de saúde). A fachada do "Como chegar" (`fachada2-*`) é uma ampliação por IA, a pedido:
  tem letras miúdas do letreiro trocadas; trocar por foto original no site oficial. QR de avaliação no rodapé, Place ID `ChIJARTiTL7M2JQRztCm-evaBnA`, conferido no Chrome em
  22/10/2026. Página "Fale conosco" em `contato/`. Sem `js/leads.js`, WhatsApp direto. Mesmo
  padrão: `.htaccess` e meta com noindex, faixa de prévia, sem UET, marca d'água com
  `utm_campaign=megaacademia`, OG em `og-image-v1.jpg` (HTML em `interno/clientes/megaacademia/og/`).
  Fotos, avaliações extraídas, preços da proposta e pendências em `interno/clientes/megaacademia/`,
  fora do git.
  **Fora do ar desde 28/10/2026.** Desde 29/10/2026 mora no acervo, com senha (ver `/acervo/`), e o endereço antigo manda para a home. Ficou com senha quando as outras abriram, em 09/11/2026: tem material que espera autorização (ver `/projetos/`).

- `/projetos/cafe-especial/` — prévia da loja da CXF Café Especial (café especial; **não é corretora**), para mostrar ao
  cliente. **Desde 23/10/2026 é gerada pelo repositório da loja**, `Desktop/cxf-loja` (privado, Tipo E:
  Firebase, Mercado Pago, Brevo): `node scripts/previa.mjs` lá constrói a loja e grava aqui, com os
  caminhos prefixados em `/projetos/cafe-especial/`, faixa de prévia, marca d'água (`utm_campaign=cxf`), noindex,
  `js/protecao.js` e um `.htaccess` (URLs sem .html, 404 da loja). **Não edite os arquivos desta
  pasta:** mude no `cxf-loja` e rode o script de novo. A prévia antiga (Tipo W, pedido no WhatsApp)
  está em `cxf-loja/_legado/previa/`. Conteúdo, em 23/10/2026:
  - **Catálogo:** um café só (Torra Tradicional, grãos selecionados, 250 g) e kits por quantidade
    (2, 4, 8 e 20 pacotes), com preços em placeholder.
  - **Fotos de produto:** saem das embalagens fictícias que o Matheus mandou.
  - **Fotos de ambiente:** dez do Wikimedia Commons, com créditos na página `/projetos/cafe-especial/creditos`.
  - **Home:** a história "Do pé à xícara", os aromas, a sacola e o seletor de moagem. O checkout
    ainda não existe; o andamento está em `cxf-loja/docs/progresso.md`.
  - **Auditoria:** `interno/clientes/cxf/auditoria-caminho-b.md`.

  **Fora do ar desde 28/10/2026.** De 29/10 a 09/11/2026 morou no acervo, com senha; desde
  09/11/2026 está aberta para quem tem o link, no endereço acima (ver `/projetos/`), e o endereço
  antigo manda para a home. O `previa.mjs` grava em `projetos/cafe-especial/` com base
  `/projetos/cafe-especial/`, e o `.htaccess` de lá, sem a condição do cookie, também sai dele.

- `/agrega/` — prévia de duas empresas irmãs de Espera Feliz, MG, num domínio só, desde 24/10/2026,
  a partir de uma especificação em 13 seções (`interno/clientes/agrega/agrega-site.md`) e de prints do
  Instagram: a **Agrega Marketing** (@somosagrega, agência, objetivo agendar reunião) e a **Agrega
  Print** (@agrega.print, gráfica express, objetivo orçamento). Estático no molde da casa (a
  especificação pedia Astro, como a Nerd Club). Cinco páginas: portal dividido em `/acervo/agrega/`
  (Marketing à esquerda em roxo, Print à direita em azul; no hover o lado cresce a 62% e mostra a
  lista e a mídia, no clique toma a tela e navega em ~450 ms; uma variável `--split` com `@property`
  move metades, divisória, selo e pílula juntos; o rabinho do balão do selo amarelo aponta para o
  lado em foco), `marketing/`, `print/`, `projeto-completo/` (combos das duas) e `privacidade/`.
  View Transitions entre documentos: do portal, fundo e logo continuam no hero (`vt-portal`, posto
  no `pagereveal` de um script no `<head>`; o conteúdo do hero e o topo têm nome próprio para entrar
  por cima do fundo); a chave do topo entre as marcas desliza de lado (`to-print`/`to-marketing`).
  Hero da Marketing desde 24/10/2026 (a pedido; antes foi um túnel com as fotos do time, que saiu):
  texto à esquerda e, à direita, o símbolo da Agrega em movimento, em camadas de SVG empilhadas em 3D
  (`.simbolo`, cada camada com o seu `--z`): brilho, órbita com o ponto amarelo, disco, anel de letras
  (`#ag-anel` do sprite, entra varrendo por máscara e gira), o "a" e um balão "digitando". A cada 6 s o
  balão aparece, some e o "a" responde (salta e o rabinho balança). O mouse inclina o conjunto (até 14°,
  no `marketing.js`). Só CSS em transform e opacidade, pausado fora da tela; parado com movimento
  reduzido e `?still=1`. Embaixo, um letreiro amarelo com os serviços e o selo roxo. No celular o
  símbolo vai para cima do texto, menor, e a linha de números sai. Armadilhas: o `<use>` de um
  `<symbol>` precisa de `width`/`height` (sem eles ocupa a caixa toda e sai maior e descentrado), e
  `transform-origin` em elemento com `transform` escrito no SVG tira ele do lugar (por isso a regra
  vale só para as peças que animam); `.selo` já era classe do Projeto Completo.
  O ícone do WhatsApp nos botões é o do Simple Icons (CC0), no `sprite.py`.
  Poppins e Inter servidas daqui. Logos redesenhados em SVG sobre a Poppins, ícones Lucide e os QR de
  avaliação num sprite por página, gerado por `interno/clientes/agrega/sprite.py`, que também copia o
  rodapé do `marketing/index.html` (fonte única, entre `<!--rodape-->`) para as outras páginas:
  mudou ícone, logo ou rodapé, rode o script. Textos em `data/*.json`, contatos em `js/config.js`.
  WhatsApp da Marketing (32) 99913-6731 é o destino do "Agende uma reunião" da bio; a ficha do Google
  tem outro, (32) 98413-7601, a confirmar. Time de 9 numa grade de uma tela só (a pedido, era
  carrossel): 5 por linha no computador, com o décimo lugar como convite para a reunião, e a largura
  da grade tirada da altura da janela para as duas linhas caberem abaixo do topo (de 1280x720 a
  2560x1440). Card limpo desde 24/10/2026, a pedido ("muito texto e risco"): só a foto num recorte
  redondo, nome e cargo; a descrição de cada um fica só para leitor de tela. No mouse o recorte se
  abre (`clip-path` de 42% a 50%), a foto ganha cor e zoom e o fundo do card fica amarelo. Retratos
  `assets/img/time/*-redondo.webp` (480x480), centrados no rosto a partir dos prints por
  `interno/clientes/agrega/retratos.py` (rostos marcados à mão; o texto do cargo que sobrava sai por
  inpaint). Dentro do card tudo é medido em `cqi`, e nada no próprio `.pessoa` pode usar essa unidade.
  **Tela inteira (24/10/2026, a pedido):** sem largura máxima de 1240 px; `--container` acompanha a
  tela (margem `clamp(24px, 3.4vw, 96px)`, teto só em 2600 px) e a fonte base cresce a partir de
  ~1430 px (`html { font-size: clamp(100%, .42vw + 10px, 137.5%) }`: 16 px em 1440, 18 em 1920,
  21 em 2560), então tudo em `rem` acompanha; o que era teto fixo em px virou `rem` ou `vh`. Feedback: 3 avaliações do Google (texto igual, sobrenome abreviado, autorização
  pendente; a de um "Isaque Martins" ficou de fora, parece ser do time). **Na Print não há foto
  real:** as artes deles são mockup de IA com marca inventada, que a especificação proíbe; produtos
  e hero usam ilustrações provisórias em SVG (`assets/ilustra/`, geradas por
  `interno/clientes/agrega/ilustra.py`) só com a marca da
  própria Agrega, marcadas com placeholder, e a galeria "Feito aqui" mostra 12 espaços reservados.
  Gaveta de orçamento de 3 passos (painel lateral, folha de baixo no celular, foco preso, Esc); sem
  JavaScript os botões vão direto ao WhatsApp. Projeto Completo vai para a Marketing até definirem
  (`whatsappProjetoCompleto`). Eventos da seção 10 no código (`AG.track`), desligados
  (`rastrear: false`). No computador, a última linha do hero começa depois da marca d'água
  (`body:has(.theatrum)`, some sozinho no site final).
  **Animação (25/10/2026, a pedido; exceção à regra de não usar biblioteca, que vale para a home):**
  Marketing e Print carregam do jsDelivr o GSAP 3.15.0 (com ScrollTrigger e SplitText) e o Lenis
  1.3.26, em versão fixa e com `integrity` (trocou a versão, refaça o hash), ~55 KB comprimidos; o CSS
  do Lenis entra sem travar a pintura. Projeto Completo e privacidade não carregam. Tudo no
  `comum.js`: Lenis ligado ao ScrollTrigger; entradas no lugar do antigo `.rev` com
  IntersectionObserver (o `h2` sobe linha a linha com máscara do SplitText, o resto com fade e 24 px,
  cards em lote pelo `ScrollTrigger.batch`; o que já ficou para trás num salto aparece na hora);
  contadores do hero (`data-count`, vírgula decimal); CTAs amarelos principais magnéticos (até 8 px,
  só com `hover: hover`); scrollspy do menu (`.is-ativo`, sublinhado amarelo); links do menu pelo
  `lenis.scrollTo`, parando logo abaixo do topo. Esconde só com opacidade, nunca `visibility`, para o
  que não entrou continuar no Tab e no leitor de tela. O `<head>` põe `.anima` antes do primeiro quadro
  e o GSAP tira; com o CDN fora, a classe sai no `DOMContentLoaded`. Com movimento reduzido ou
  `?still=1`, sem Lenis e sem animação. Pin e rolagem lateral só acima de 900 px, por
  `AG.noLargo(fn)` ou um `mm.add` próprio. **Trilha dos passos** (Método na Marketing, Como funciona
  na Print, desde 26/10/2026): a linha tracejada do 01 ao 04 se desenha com a rolagem (scrub, por
  `clip-path` na `::after` da `.passos`, que não estica o tracejado) e cada círculo acende (borda e
  número amarelos, escala 1,1) quando ela chega nele, com título e texto subindo. Acima de 900 px a
  seção fica presa por uma tela e, enquanto presa, ocupa a tela com o conteúdo no meio
  (`.trilha-pin`; menor que a tela, sobraria faixa vazia). Abaixo, sem pin, a linha desce na
  vertical. Sem movimento, tudo aceso. Os links do menu para seção presa miram o começo exato do pin
  (sem descontar o topo, desde 26/10/2026: antes paravam 72 px antes e a fileira da vitrine
  aparecia cortada), e o scrollspy soma o tempo do pin ao fim dela. **Vitrine de vídeos**
  (`#conteudo-agrega` da Marketing, desde 26/10/2026, no lugar do player do podcast e da grade de
  fotos de evento): reels, cortes do podcast e eventos numa fileira de lado, desenhada pelo
  `js/vitrine.js` a partir do `videos` do `marketing.json` (o `_videos` de lá tem as medidas).
  Acima de 900 px, com movimento, a seção fica presa e a rolagem passa a fileira (`.vv-preso`,
  `mm.add` próprio); senão, a fileira rola de lado no dedo, com snap no centro. O primeiro e o
  último chegam ao centro por margens medidas no JS. Cada vídeo numa moldura com barra (três
  pontos e "REEL · 0:32", duração lida do próprio arquivo). `<video muted loop playsinline
  preload="none">` sem `src`: o pôster (`<arquivo>.webp`) entra a duas telas de distância e o vídeo
  a uma, `<arquivo>.mp4` no computador e `<arquivo>-m.mp4` abaixo de 641 px ou com economia de
  dados (sem o `-m`, usa o outro; sem nenhum, aviso amarelo no quadro). Só o mais perto do centro
  da tela toca e fica colorido; os outros param com `grayscale(1) brightness(.8)`. Nada toca
  fora da seção nem com a aba escondida; com movimento reduzido, economia de dados ou `?still=1`,
  nenhum toca sozinho e o do centro ganha o botão de play. Setas e contador no cabeçalho; clique
  num vídeo do lado leva ele ao centro. Por enquanto são sete placeholders. Vídeo novo sai pronto
  (as duas versões e o pôster) do `interno/clientes/agrega/videos.sh`. Menu do celular e gaveta travam a rolagem por
  `AG.travar()`, que para o Lenis junto. Lighthouse mobile local: Performance 94-95 (era 97-98 antes
  da animação; LCP simulado de 2,4 para 2,9 s), Acessibilidade 100 (SEO baixo é o noindex). No
  celular o texto do hero sobe ~25 px quando a Poppins chega (já era assim antes). Cache no `.htaccess` da pasta: CSS e JS por 30 dias com
  `?v=` (mudou, sobe o número), JSON por 1 hora, imagem por 30 dias sem versão (trocou, muda o nome).
  Mensagens de WhatsApp por origem (reunião, endereço, flutuante, rodapé), também no `href` estático
  para funcionar sem JavaScript. Mesmo padrão: `.htaccess` e meta com noindex, faixa de
  prévia, sem UET, `js/protecao.js`, marca d'água com `utm_campaign=agrega`, OG por página
  (`og-portal-v1.jpg`, `og-marketing-v1.jpg`, `og-print-v1.jpg`, HTML em
  `interno/clientes/agrega/og/`). Fontes de cada dado e pendências em
  `interno/clientes/agrega/README.md`, fora do git.
  **Fora do ar desde 28/10/2026.** De 29/10 a 29/11/2026 morou no acervo, com senha; desde 29/11/2026 está na raiz, no endereço acima, e abre pelo link sem senha (o endereço antigo que o cliente recebeu continua mandando para a home). Tem avaliações do Google com nome e autorização pendente, então fica fora da lista pública: no `fechados.json` com `"raiz": true`, só aparece na `/projetos/` para quem tem a chave do acervo.

- `/viajecomcirene/` — prévia do site da Agência Viaje com Cirene (excursões de ônibus, pacotes com
  aéreo e cruzeiro; Av. Cap. Antônio Carlos de Souza, 529, Santa Maria, Carangola, MG; perfil do Google
  "EXCURSÃO CIRENE FREITAS - CARANGOLA", 4,9 em 50), desde 02/11/2026, **na raiz enquanto a cliente
  decide** (no `acervo/fechados.json` com `"raiz": true`: abre pelo link, mas só aparece na lista
  `/projetos/` para quem tem a chave do acervo, por causa das avaliações e da foto do grupo). Feita a partir dos stories dos destaques "Agenda
  2027" e "Agenda 2026", da bio e do perfil do Google. A estrutura (agenda em cards, "esgotada" vira lista
  de espera, nota do Google) veio do site de uma agência concorrente na mesma cidade, a pedido (nome no
  README interno, fora daqui porque o repositório é público); texto e desenho são outros. Cores dos stories e do logo (marinho `#03244F`, turquesa `#087C81`
  nas caixas de preço, laranja `#F29A2E`), Montserrat nos títulos e Poppins no texto, servidas daqui; o
  hexágono dos posts é o motivo (fotos do hero, rótulos, números). Emblema redesenhado em SVG
  (`#vc-emblema`, sem o "AGÊNCIA" em arco, que some pequeno); o `<svg>` que usa o símbolo não leva
  `viewBox`, senão o desenho sai deslocado. **Tudo das viagens vem do `data/viagens.json`**: datas, o que
  inclui, transporte, `status` (`aberta`, `vagas`, `encerrada`) e preço só com o que o story diz
  (`aVista`, `parcelado`, `valorParcela`, `descontoAVista`, `porPessoa`). A viagem cujo `fim` passou sai
  sozinha da agenda e vai para "Por onde a agenda já passou" (junto do `jaPassaram` do `info.json`);
  `?hoje=AAAA-MM-DD` finge outra data. Hero com a foto da Cirene com um grupo no Beto Carrero World num
  hexágono (mandada pelo Matheus; autorização de quem aparece no grupo pendente, e a foto também está na
  `og-image-v2.jpg`), o passe de embarque da próxima saída (a primeira viagem futura), fatos e
  letreiro; cards ou agenda em lista (como o story), com filtro por transporte e mês; gaveta de cada
  viagem (`#v-<id>` abre direto) em que pessoas, pagamento e nome montam a mensagem, com o total só onde o
  story diz "por pessoa", "Tenho dúvida" e "Mandar para quem vai comigo" (`wa.me/?text=` com o link).
  "Para onde eu vou?" em quatro perguntas indica até três viagens e manda tudo para a Cirene. No celular,
  cards e avaliações em carrossel de arrastar. O retrato dela (avatar do Instagram) fica em "Quem leva você" e o
  rosto, pequeno, no botão "Falar com a Cirene". **Espanhol feito em 02/11/2026 e escondido em 03/11/2026, a
  pedido:** `var ESPANHOL = false` no script do `<head>` põe a classe `so-pt`, que esconde o seletor e deixa o
  site só em português (`?lang=es` e a escolha gravada são ignorados, e o `es.js` nem baixa); `true` volta tudo,
  como descrito a seguir. Seletor PT · ES no topo
  (grava em `localStorage` `vc-idioma` e recarrega com `?lang=`; o `<head>` esconde a página até o `main.js`
  traduzir). Textos fixos e do JS passam por `t()`, com o dicionário em `js/es.js` (chave = frase em português:
  mudou um texto, mude a chave lá); textos das viagens, dúvidas e aviso em `data/es/`, pela id; preço e data só
  em `data/viagens.json`; aviso e "já passou" em `data/es/info.json`. O `es.js` só baixa em espanhol, e se
  um JSON de `data/es/` falhar a página cai no português. Preço segue em real e as mensagens do WhatsApp saem
  em espanhol; avaliações no original, e a citação da Novais em "Quem leva você" vai traduzida e marcada assim.
  Filtro e faixa "Fora do Brasil" (tag `exterior` e `paises` no JSON; a faixa se monta das viagens que ainda
  vão sair): hoje só o cruzeiro; Chile e outros em placeholder até a Cirene confirmar. Menu sanduíche abaixo de 1300 px (com o seletor, os links quebravam em
  1280). Avaliações: 4 das 5 que o Google mostra sem login, texto
  igual e sobrenome abreviado (a de 4 estrelas que critica Ilha Grande ficou de fora). Fotos dos destinos
  do Wikimedia Commons, ilustrativas, créditos no rodapé. Valores com o aviso de confirmar; CNPJ,
  Cadastur, embarque, sinal e regra de criança em placeholder. QR de avaliação no rodapé, Place ID
  `ChIJO_UThcx7uwARChzzsBh075Q`, conferido no Chrome em 02/11/2026. Sem `js/leads.js`, WhatsApp direto.
  Mesmo padrão: `.htaccess` e meta com noindex, faixa de prévia, sem UET, `js/protecao.js`, marca d'água
  com `utm_campaign=viajecomcirene`, OG em `og-image-v2.jpg`, com a foto do grupo (HTML em `interno/clientes/viajecomcirene/og/`).
  Fontes de cada fato e pendências em `interno/clientes/viajecomcirene/README.md`, fora do git.

- `/joaoemaria/` — prévia do site da João & Maria (móveis e decoração em madeira e ferro, "feito à
  mão", Rua Padre Tintório, 226, Várzea, Teresópolis, RJ; dona Elaine), desde 28/11/2026, **na raiz
  enquanto a cliente decide** (`SITES` da `/projetos/` com `{ raiz: true }`, capa em
  `projetos/img/joaoemaria-*`). Feita a partir do cartão, de quatro fotos da loja e de um plano do
  Gemini, no formato do Plano Completo: uma página com vitrine e **lista de pedido** (cada peça tem
  "Pôr na lista"; a gaveta junta as peças com quantidade, nome opcional e "retiro na loja / quero
  saber da entrega" e manda tudo mastigado no WhatsApp, `localStorage` `jm-lista`). Peças em
  `data/pecas.json`: são recortes das fotos da loja (`interno/clientes/joaoemaria/recortes.mjs`),
  nome descritivo e `valor: null` (placeholder) até a loja confirmar; categorias Móveis, Mesa
  posta, Decoração e Natal (por tag); o material de cada uma só diz o que a foto mostra (nada de
  "maciça" ou "cerâmica" sem a loja confirmar). Seções: hero com a foto da loja em arco e sem faixa
  de confiança (cada informação uma vez só; o letreiro cobre lista outros produtos). **O hero cabe
  na primeira tela em qualquer aparelho** (medido em 28/11/2026 em janelas reais, de 1920x950 a
  360x640 e 375x560): no computador a foto acompanha a altura da janela (mínimo de 300 px abaixo de
  760 px de altura); até 900 px de largura o hero tem a altura da tela menos faixa e topo
  (`--hero-topo`, medido no `main.js`), a foto fica com o que sobra do texto, os botões ficam lado a
  lado e só a frase da ação aparece (`.lead-pc` some abaixo de 640 px); em tela baixa (até 620 px de
  altura) a foto vira fundo do texto. A faixa de prévia vira uma linha no celular. O cabeçalho da
  vitrine tem título à esquerda e texto à direita, alinhados pela base (`.cab--lado-a-lado`), e o
  título dos cartões de categoria ocupa sempre duas linhas de altura, para o texto começar junto;
  categorias e vitrine, Especial de Natal (três ideias de presente que põem as peças na lista),
  sob medida (três toques que montam a pergunta "vocês fazem?"; `sobMedida` no `js/config.js`:
  `null` mostra com aviso amarelo, `true` tira o aviso, `false` tira seção, links, dúvida e o
  caminho da lista vazia), a loja (galeria e fatos),
  dúvidas (`data/faq.json`) e como chegar. **Localização simulada** (pedido de 28/11/2026): o ponto é
  um Street View que o Matheus mandou (-22.4129079, -42.965633; o Google chama o ponto de "110 R.
  Padre Tintório", o cartão diz 226 e o texto segue o cartão), em `geo` e `streetView` no
  `js/config.js`: rota, mapa e o botão "Ver a fachada" (Street View embutido, sem chave) saem daí,
  e o schema leva o `geo`. Mapa e fachada só carregam no clique sobre a foto do balcão. Rodapé no
  molde do da Aceno (`/negocios/demos/aceno/marketing/`): marca e frase, lista de dados com ícone
  (endereço, horário, WhatsApp, Instagram, como chegar), cartão de QR "Avalie no Google" e, ao
  lado, atendimento (e-mail, pagamento, entrega, CNPJ). O QR é provisório e abre o ponto no mapa,
  com aviso amarelo: a loja não tem perfil no Google; quando tiver, gere de novo com o link de
  avaliação (`interno/clientes/joaoemaria/qr/gerar.cjs`, que lê o `js/vendor/qrcode.min.js` por
  `vm`, porque o repositório é `"type": "module"`). **Movimento no molde da Aceno** (pedido de
  28/11/2026; exceção à regra de não usar biblioteca, como na Agrega e na Aceno): GSAP 3.15.0 com
  ScrollTrigger e SplitText e Lenis 1.3.26 do jsDelivr, mesmas versões e hashes de integridade da
  Aceno, e o `js/movimento.js` (adaptado do `comum.js` de lá): rolagem suave (links internos param
  logo abaixo do topo), título do hero e das seções subindo linha a linha por trás de uma máscara,
  cards em cascata (e de novo a cada filtro da vitrine, `JMM.troca`), botões `[data-ima]`
  magnéticos, sublinhado cobre que corre no link da seção à vista, letreiro do hero andando (parado
  fora da tela), foto do hero inclinando com o mouse até 6 graus e a trilha tracejada dos passos do
  sob medida, que acende cada círculo. A gaveta da lista para o Lenis (`JMM.travar`). O `<head>`
  põe `.anima`, que esconde as entradas até o GSAP assumir; sem a CDN, com movimento reduzido ou em
  `?still=1`, tudo aparece parado. Os botões flutuantes somem no rodapé. Rótulo de seção sem o traço
  na frente e endereço como "Teresópolis, RJ", a pedido (o traço parecia travessão). Testar âncora
  com clique de mouse nas coordenadas: o `click` do Playwright rola o menu fixo até a vista e joga a
  página para o topo antes. **Painel de estoque** (`/joaoemaria/painel/`, desde 28/11/2026, a pedido):
  a loja cadastra peça com foto (câmera do celular, reduzida no aparelho para 1000 px em WebP),
  nome, categoria, descrição, valor (vazio vira "Consulte o valor"), estoque, Natal, ideia de
  presente e "Mostrar no site"; muda o estoque com − e + na lista (vários toques viram uma
  gravação). **Estoque 0 tira a peça do site sozinho** e ela volta quando o número sobe. Dados pelo
  `js/estoque.js`, em três modos: `supabase` (com `supabase.url` e `.chave` no `config.js`;
  login por e-mail e senha, só os e-mails da tabela `donos` gravam, e a regra do estoque está no
  banco: a chave pública só lê peça com estoque e ativa; SQL e passo a passo em
  `docs/joaoemaria-painel.md`; leitura anônima manda só o `apikey`, que serve para a chave anon e
  para a publishable nova), `demo` (sem Supabase: o painel grava no aparelho, `localStorage`
  `jm-painel-demo`, e o site aberto no mesmo aparelho mostra o resultado) e `arquivo` (o
  `data/pecas.json`, que agora tem `estoque`, `natal` e `ideia`; categorias e ideias de presente
  saem sempre dele). Fora da prévia o valor vazio mostra "Consulte o valor" em vez do placeholder; a
  lista de pedido não deixa pedir mais que o estoque e avisa quando uma peça dela esgotou;
  `avisoUltimas` no `config.js` liga o selo "Últimas unidades". O painel não carrega o
  `protecao.js` (é sistema, padrão 1B). Testado com uma imitação das rotas do Supabase (login,
  REST, Storage) no servidor de teste. CSS e JS com `?v=` (mudou, sobe). Cores do
  cartão (carvão `#1C1917`, cobre `#B87352`; texto cobre sobre claro `#8A4F33`) e linho da parede;
  Cormorant Garamond e Jost servidas daqui. O Cormorant do Google não tem algarismo alinhado:
  número de telefone em título vai na Jost (`.num`). Instagram @atelierjoaoemaria_ lido do QR do
  cartão. O domínio impresso no cartão, `joaoemariaartes.com.br`, está registrado e mostra uma loja
  virtual "fora de serviço". Mesmo padrão:
  `.htaccess` e meta com noindex, faixa de prévia, sem UET, `js/protecao.js`, marca d'água com
  `utm_campaign=joaoemaria` (no celular só aparece junto da barra de baixo, para não cobrir os botões
  do hero), OG em `og-image-v1.jpg` (HTML em `interno/clientes/joaoemaria/og/`). Fontes e
  pendências em `interno/clientes/joaoemaria/README.md`, fora do git.

- `/tabatere/` — **loja do próprio Matheus**, a Tabaterê Tabacaria (acessórios de narguilé com pedido
  pelo WhatsApp e entrega no mesmo dia em Teresópolis), desde 12/12/2026, a partir do briefing em
  `interno/clientes/tabatere/BRIEFING.md` e de 131 fotos da loja. **Desde 13/12/2026 a fonte é um
  repositório próprio**, como a Dalitha: `interno/clientes/tabatere/` (`github.com/TT-user/tabatere`),
  com o site em `loja/`, publicado pela Vercel (Root Directory `loja`, `vercel.json` no lugar do
  `.htaccess`) e destino final `tabatere.com.br`. **A cópia daqui é a prévia congelada no commit
  017c1af e não acompanha:** mudança na loja se faz lá. Quando a Vercel estiver no ar, esta pasta deve
  virar só um `.htaccess` mandando para o endereço novo (com o OK do Matheus). Os caminhos de script
  citados abaixo eram os de antes da mudança; os de hoje estão no `CLAUDE.md` e no README de lá. **Fora
  da `/projetos/` de propósito**: é negócio do Matheus, não trabalho para cliente. **Regras legais do
  briefing, não negociáveis:** nada de essência, fumo ou produto com tabaco (Anvisa RDC 840/2023, Lei
  9.294/96) nem vape, pod ou refil (RDC 855/2024), nada de fumaça ou pessoa fumando; portão 18+ na
  entrada (`localStorage` `tb-18`), aviso no rodapé e caixa obrigatória de 18+ no pedido; rodapé com
  nome empresarial, CNPJ, endereço físico e área de atendimento (Decreto 7.962/2013, que pede o
  endereço; no MEI pode ser o do cadastro, e até o Matheus definir fica em amarelo, `endereco` no
  `config.js`); sem loja aberta ao público e sem endereço no schema (atende só por entrega). A foto da
  mangueira na embalagem Zomo (marca de essência) ficou de fora por isso. A entrega no mesmo dia sempre
  sai com "no horário de atendimento" (oferta publicada vincula, CDC art. 30). **Estilo (refeito em
  12/12/2026, a pedido) no molde de uma loja online de tabacaria que o Matheus mandou** (o nome fica no
  README interno), só a estrutura: preto e grafite, faixa de avisos que corre no celular, topo com busca
  grande, menu de categorias (gaveta à esquerda no celular), carrossel de três banners, o h1 numa faixa
  logo abaixo dele (fora do carrossel, porque slide escondido sai da árvore de acessibilidade), letreiro
  que corre só à vista, cartões "Escolha pela peça", prateleiras que rolam de lado (a primeira,
  "Destaques", é o `destaque` do JSON, não dado de venda; o cartão tem foto, nome, resumo, cores, preço,
  botão verde de sacola e, a partir de 1000 px, a quantidade), faixa dividida dos kits, "Sobre" em
  branco e faixa de lista em brasa. O carrossel para com o mouse, com o foco, com folha ou gaveta aberta
  e com a aba escondida, e tem botão de pausa; sem movimento e em `?still=1`, não gira. **Os banners são
  HTML fixo** com as fotos da loja (o 2º abre o Prato Anubis #1, o 3º é o Kit Reposição): mudou um
  desses produtos, mude o banner; sem o produto visível, o banner sai sozinho. A cor de destaque
  continua a brasa `#F26B2F`, o verde dos botões de compra é `#15803D` (texto branco a 5:1) e a fonte é
  só a Figtree em peso forte. **Marca:** logo "tabaterê" em Young Serif em contorno, com o acento do ê
  desenhado como a serra de Teresópolis (o Dedo de Deus é o pico fino); o ê sozinho é o símbolo e o
  favicon; logo, símbolo e QR do Instagram saem de `interno/clientes/tabatere/marca/sprite.cjs`, que
  grava entre `<!--sprite-->` no `index.html` e o `favicon.svg`. **Tudo o mais vem de dados:**
  produtos, cores (cada cor com a foto da própria peça), kits, estoque e destaque em
  `data/produtos.json` (`_leia` no topo), e as prateleiras na ordem do campo `vitrine` de lá (grupos
  de categorias, com a foto do cartão em `capa` e a arte opcional em `arte`); bairros e taxas em
  `data/entrega.json`; WhatsApp, horário, CNPJ, endereço e cartão na entrega em `js/config.js`.
  `previa: true` mostra produto sem preço com o amarelo; `false` esconde (regra do briefing), e o que
  estiver `null` no config some (cartão na entrega só aparece com `true`). O que falta confirmar de
  cada peça fica em `interno/clientes/tabatere/confirmar.md`, não no JSON, que é público. **Arte dos
  cartões "Escolha pela peça"** (13/12/2026): as seis são ilustrações geradas por IA no AI Horde
  (Z-Image-Turbo, anônimo, pelo `interno/clientes/tabatere/gemini/horde.mjs`), porque o Gemini não
  estava acessível; cada cartão com arte leva o selo "ilustração" (`aria-hidden`, a imagem tem
  `alt=""`). Regras (sem fumaça, pessoa, tabaco, texto ou marca) em
  `interno/clientes/tabatere/gemini/PROMPTS.md`; a de "Peças e limpeza" tinha um fiapo parecido com
  fumaça, apagado à mão. Para trocar (pelo Gemini, por exemplo), salve `gemini/<grupo>.png` e rode o
  `aplicar.mjs` de lá: ele estende o chão da imagem antes do recorte 4:5 (38% em rosh e reposição, 32%
  em peças, 20% nas outras, no `CHAO` do script), para o objeto apoiado no chão ficar acima do rótulo
  também no celular (abaixo de 1000 px o rótulo perde a descrição e afina), grava
  `img/arte/<grupo>-{480,720}.webp` e liga `arte` e `arteV` no JSON. O `arteV` é uma marca do
  conteúdo que vai no endereço (`?v=`): trocou a arte, troca o endereço, e o cache de 30 dias não
  segura a antiga. As candidatas descartadas ficam em `gemini/candidatas/`, fora do git.
  Fotos: `interno/clientes/tabatere/fotos.mjs` recorta em 4:3 (160, 480 e 720 px, WebP, sem
  metadados; foto em pé entra inteira com os lados desfocados). A sacola monta o pedido mastigado com
  número curto (#T1234) e abre o `wa.me` direto (sem modal, padrão de cliente); sem número no config,
  abre o WhatsApp para escolher o contato. Os kits são sugestão montada com as peças das fotos,
  marcados em amarelo. `?still=1` tira o portão e o movimento. Mesmo padrão: `.htaccess` e meta com
  noindex, `js/protecao.js`, crédito "Site feito pela Theatrum" só no rodapé (`utm_campaign=tabatere`;
  sem marca d'água flutuante, porque o canto é do WhatsApp), OG em `og-image-v2.jpg` (HTML em
  `interno/clientes/tabatere/og/`). Fontes de cada dado e pendências em
  `interno/clientes/tabatere/README.md`, fora do git.

- **Página "Fale conosco" (`contato/`), na O2, na Zini, na RAR e na Mega, desde 21/10/2026:** canal oficial de
  elogio, sugestão, reclamação, dúvida e contato comercial, no menu e no rodapé delas. Canais
  (WhatsApp, telefone, e-mail, recepção) e horário de atendimento; formulário com tipo, quem fala,
  data do ocorrido (só reclamação), mensagem, envio sem identificação (reclamação e sugestão),
  retorno por WhatsApp ou e-mail e aceite de LGPD; protocolo `SIGLA-AAAAMMDD-XXXX` gerado na hora.
  Com `web3formsKey` no `config.js` vai por e-mail (Web3Forms, assunto com o tipo e o protocolo);
  sem chave, a prévia manda mastigado no WhatsApp. `js/contato.js` e `css/contato.css` são iguais
  nos quatro sites: tudo o que muda vem do `window.SITE` (nome, marca, sigla, prazo, horário). Prazo
  de resposta, horário e quem lê ficam em placeholder até a academia definir. Na Zini, as dúvidas
  apontam também para o Canal do Aluno (Google Form) que ela já usa.

- **Proteção do conteúdo nos sites de cliente (desde 21/10/2026):** todas as prévias acima, menos
  o `/projetos/sistema-armazem-caparao/` (sistema), carregam `js/protecao.js` no `<head>`, cópia do `projetos/imobiliaria-rio-de-janeiro/js/protecao.js`.
  Regra e limites em `.claude/padrao-sites.md` (seção 1B).

- `/os/` — landing de venda do **TheatrumOS**, desde 19/10/2026: infoproduto da própria Theatrum
  (sistema de trabalho no Claude Code, com memória do operador e 12 comandos: `/instalar`,
  `/previa`, `/proposta`...) para quem quer vender site e marketing a pequenos negócios. O
  sistema em si é outro repositório: `Desktop/theatrum-os/`, privado em
  github.com/TT-user/theatrum-os desde 19/10/2026. **Em prévia:**
  `.htaccess` e meta com noindex, faixa carmim de prévia, sem UET, fora do sitemap e do menu.
  Identidade da home (tokens, Plus Jakarta, Inter, JetBrains Mono, Instrument Serif via Google
  Fonts), logo e foto do fundador reaproveitados de `../assets/img/`. Checkout e WhatsApp em
  `js/config.js`: `checkoutUrl` vazio faz o botão avisar que falta. Placeholders amarelos: condição
  de lançamento, preço, formas de pagamento, garantia, atualizações, suporte/comunidade, bio do
  fundador, depoimentos (sem depoimento real, a seção `#resultados` sai), CNPJ, termos de uso. A
  referência de preço cita a tabela cheia da Theatrum (R$ 1.500 e R$ 2.500); se `data/precos.json`
  mudar, atualize. Sem promessa de faturamento, de propósito (FAQ "Quanto eu vou faturar?"). No
  lançamento: tirar faixa e noindex, entrar no sitemap.

- `/site-que-vende/` — página de conversão a partir de uma referência de agência que o Matheus
  mandou, com as ideias e os textos da Theatrum, desde 30/10/2026, a pedido. Só a estrutura
  veio de lá: texto parecido com o deles foi reescrito, e o nome deles não aparece no código. **Fora do índice** (`noindex, follow`), do sitemap e
  de todo menu enquanto o Matheus decide se ela vira a home ou a página dos anúncios; tem GTM,
  gtag, UET, `consentimento.js`, `uet-eventos.js`, `conversoes.js` e `leads.js` e o modo de
  consentimento do Google como a home e, só ela, a medição das seções (ver "Microsoft Ads (UET)
  e consentimento").
  Arquivo único (CSS e
  JS embutidos), só em português. Doze seções: hero centralizado (pílula com as vagas que restam,
  do `data/precos.json`; palco com a Cozinha Viva no navegador, o anúncio no Google e um celular
  recebendo pedidos, um a cada ~3 s, só à vista, parando depois de doze), `[02]` o problema: primeiro o print da notícia do Blog
  do Google Brasil de 21/05/2025 ("Mais oportunidades para que consumidores descubram seu
  negócio na busca do Google", `img/noticia-google-{560,1100}.webp`, com grifo nosso em amarelo e
  link para a notícia; só citações literais), depois **com a fonte no cartão** (76%: Google, Purchased Digital Diary, 2016; 53%: Google,
  The Need for Mobile Speed, 2016; 65% com o WhatsApp na tela inicial: Super Panorama Mobile
  Time/Opinion Box, junho de 2026; conferidos em 30/10/2026) e a faixa 27 / 7 a 10 / R$ 0 /
  100%, `[03]` a simulação do site indo ao ar (cinco cenas: diagnóstico no WhatsApp com o raio-x,
  prévia montando, publicação com a nota 97 do Lighthouse, busca no Google com anúncio e mapa,
  primeiro cliente com a trilha de origem; a barrinha do passo ativo é o relógio, o
  `animationend` dela troca a cena, e pausar é pausar a animação), `[04]` quatro conversas de
  WhatsApp com as demos (Arco, Cozinha Viva, Maré Mansa, Pedra Alta: o toque no botão do print
  de celular da demo, a conversa com a mensagem pronta e, ao lado, a mesma conversa sem site;
  roteiros no objeto `CV`), `[05]` simulador de retorno (tipo de negócio com valores de partida
  de exemplo, visitas, quantos chamam, quantos fecham, valor do cliente, anúncio com a gestão e
  a verba; painel com conversas, clientes e faturamento por mês, gráfico de 12 meses com a linha
  do investimento, mês em que o investimento volta, com quantos clientes o site se paga,
  contatos chegando e a tabela mês a mês; o mês 1 conta 50% e o 2, 75%; é conta de faturamento,
  não de lucro, e a nota da seção diz isso), `[06]` serviços em quatro cartões com checklist,
  `[07]` é o seu caso / não é, `[08]` seis trabalhos (carrossel de arrastar no celular), `[09]`
  investimento igual ao da home, com a barra de vagas, `[10]` quem faz, `[11]` FAQ (oito, com
  "A simulação de retorno é uma promessa?") e `[12]` a faixa dourada com o raio-x por escrito
  (origem `lp-raiox`). WhatsApp fixo no computador e barra (Simular retorno + WhatsApp) no
  celular depois da primeira tela. Um motor de conversa só (`Conversa()`); o celular é desenhado
  em 300 x 620 e escalado com `zoom` (`--s`). Prints de celular das demos em
  `site-que-vende/img/cel-*-{300,560}.webp` (390 px de largura, com `?limpo=1`); og em
  `og-v1.jpg`, origem em `scripts/og/site-que-vende.html`. Preço mudou? O núcleo de preços é
  cópia do da home: mude o `PADRAO` e o HTML estático do `[09]` daqui também. `?still=1` e
  movimento reduzido mostram tudo parado. Aqui o zoom fica livre (sem `user-scalable=no` nem
  bloqueio de Ctrl +/-), diferente da home; a proteção contra cópia continua. Em 30/10/2026: 14.400 px de altura no computador e
  23.300 no celular.

### As demonstrações, uma pasta por área

| Pasta | Demos | Área |
|---|---|---|
| `/imoveis/demos/` | 5 | imobiliário |
| `/moveis-planejados/demos/` | 6 | móveis planejados |
| `/nutricao/demos/` | 6 | nutrição |
| `/lojas/demos/` | 1 | loja online |
| `/solar/demos/` | 1 | energia solar (no portfólio, dentro de "negócios locais") |
| `/negocios/demos/` | 9 | negócios locais |

A Maré Mansa (`/imoveis/demos/mare-mansa/`, desde 11/10/2026) é a prévia da
Antonio's refeita do mesmo jeito: nome, logo, paleta (azul atlântico e dourado
de areia), história, corretora, depoimentos, CRECI ("J-0000"), telefones e
e-mail fictícios; sem endereço de rua nem CNPJ, e o mapa mostra só o bairro.
O bairro (Recreio) ficou, porque o vídeo e as fotos são de lá e levam crédito
do Wikimedia no rodapé. Códigos dos imóveis em "MM-".

A Lívia Amaral (`/negocios/demos/livia-amaral/`, desde 11/10/2026) é a prévia da
Gabriela Carolina refeita do mesmo jeito, e com mais cuidado, porque era o rosto
e a voz de uma pessoa: saíram a foto dela (no lugar, um cantinho de atendimento
do Wikimedia, CC BY 2.0, com crédito no rodapé), os prints de stories de
clientes reais (viraram cartões de mensagem gerados, com nomes e textos
inventados), os posts do Instagram dela, os lemas dela ("Comportamentos têm
histórias" e companhia), o schema com telefone e a Myano, marca real, que virou
a linha fictícia Lume, com os frascos desenhados pelo próprio main.js. Paleta
de vinho para verde-musgo. Links de Instagram e podcast caem no aviso de
demonstração.

Oito das nove de `/negocios/demos/` são as prévias de cliente refeitas como
marca fictícia, para o portfólio (a nona, a Anil, nasceu de uma referência de fora): Prumo (da AML), Vereda (da Eng+), Pedra
Alta (do Recanto), Campo Vivo (da Inovar), Lívia Amaral (da Gabriela
Carolina), Clã Valente (do Felipe Fornari), Arco (da Doctors) e Aceno (da Agrega). Nome, cidade, cores, logo,
fotos, telefones, depoimentos e números foram trocados; os WhatsApps ficam
vazios e não sobra placeholder. As prévias originais continuam intactas
nas pastas dos clientes. As fotos vêm do Wikimedia Commons, com autor e
licença no rodapé de cada demo: tirar o crédito quebra a licença.

O Clã Valente (`/negocios/demos/cla-valente/`, desde 13/10/2026) é o
`/acervo/fornari/` refeito: o treinador Caio Valente, da Forja Academia, em Juiz de
Fora; paleta trocada do verde para laranja de brasa. Ninguém real aparece:
o hero é uma mão com halter (Nenad Stojkovic, CC BY 2.0) e "quem vai te
treinar" mostra halteres (CC0), sem rosto no papel do treinador. Os doze
antes e depois são **ilustrados**, desenhados por parâmetro em
`interno/clientes/fornari/demo-fotos/artes.py` (fora do git), com nomes,
datas e pesos inventados; o rodapé diz isso. A logo é SVG no próprio HTML.
Instagram, mapa e e-mail são texto, não link; o WhatsApp cai no `_demo.js`.
A página de links (`links/`) não carrega o `_demo.js`: tem barra própria.

A Arco Odontologia (`/negocios/demos/arco/`, desde 13/10/2026) é o
`/projetos/odontologia-arapiraca/` refeito: clínica no fictício Shopping Jardins do Vale, em
Petrolina, PE; paleta trocada do dourado para verde-azulado e areia, e a
moldura em "D" (marca da Doctors) virou um arco. **Todas as fotos são
geradas por IA**, pessoas e ambientes, e o rodapé diz isso: os sete
dentistas e a gerente têm nome inventado e CRO "CRO-PE 0000". Saíram do
FLUX.1-schnell (Hugging Face, cota anônima de poucas imagens) e do
Z-Image-Turbo no AI Horde (anônimo, fila de 10 a 15 min); Higgsfield e
Gemini estavam sem saldo. O nome do cliente não aparece em arquivo público
da demo. Avaliações e FAQ preenchidos com texto fictício, mapa mostra só a
cidade, Instagram é texto.

A Aceno (`/negocios/demos/aceno/`, desde 26/10/2026) é o `/acervo/agrega/` refeito,
a pedido: agência de marketing e gráfica fictícias em Pouso Alegre, MG, com o
mesmo portal dividido, as mesmas páginas (`marketing/`, `print/`,
`projeto-completo/`, `privacidade/`) e a mesma animação. O "a" em balão da
Agrega ficou, a pedido; o anel, o logo da gráfica e o fundo dizem "aceno"
(`interno/clientes/agrega/demo-aceno/sprite.py`). Paleta trocada pelo
`cores.py` de lá: o roxo vira verde-petróleo (mesma claridade) e o azul vira
terracota com a mesma luminância de cada tom da Agrega, para os contrastes
continuarem os de lá; o amarelo fica. **Todas as fotos são geradas por IA**
(os nove do time, escritório, produtos, galeria e os quadros da vitrine), e a
faixa do topo e o rodapé dizem isso. Saíram do FLUX.1-schnell, duas pelo
Space do Hugging Face (sem conta, a cota acaba em duas) e o resto pelo AI
Horde anônimo (o Cloudflare de lá devolve 403 sem `User-Agent`); prompts em
`gerar.py`, fila em `horde.py`. Os vídeos da vitrine são cada quadro com zoom
lento de ida e volta (`vitrine.py`, Pillow e o `videos.sh` da Agrega). Os
clientes são o letreiro com os logos do `#marcas` da home (as marcas das
outras demos), a pedido; os dois casos usam a Cozinha Viva e a Maré Mansa.
Endereço só com bairro e cidade, telefones `(35) 90000-000x`, Instagram em
texto. O QR de avaliação do rodapé leva à própria demo e o clique mostra o
aviso (`data-demo-msg`). O envio dos formulários também cai no aviso
(`demo: true` no `config.js`). O `_demo.js` de `/negocios/demos/` passou a
calcular os caminhos a partir do próprio arquivo, e não da página, porque a
Aceno tem subpáginas, e guarda o `?de=` na aba para a volta funcionar depois
de trocar de página. Desde 28/10/2026 é o primeiro site do primeiro bloco da
vitrine da home, a pedido (capa do portal em `assets/img/vitrine/aceno-desktop.webp`
e `home/aceno-{480,800}.webp`), e a `/projetos/` usa a mesma capa.

A Anil (`/negocios/demos/anil/`, desde 09/11/2026) é uma agência de branding
fictícia no Setor Marista, em Goiânia, feita a pedido no molde do site de uma
agência de branding real que o Matheus mandou: a estrutura veio de lá; texto,
marca, cores, fotos e clientes são outros, e o nome da agência real fica só no
README interno (o repositório é público). Página única (`index.html`,
`css/style.css`, `js/main.js`), Outfit servida daqui (33 KB, variável de 300 a
800). Logo: "anil" em Outfit 700 convertido em contorno, com uma gota de tinta
no lugar do pingo do i (`#anil` no sprite do HTML; a gota pega a cor de
`--gota`). Cores: fundo `#ECEBE8`, grafite `#1C1B21`, anil `#3528D4` (texto e
botão sobre o claro) e lilás `#A49CFF` (sobre o escuro e na bola dos botões).
Seções: hero com o vídeo do estúdio e o nome gigante por cima, manifesto,
projetos (nove clientes fictícios com filtro por categoria, seis à vista e
"Ver todos"; cada um abre numa janela com desafio, o que fizemos e entregas, e
a Cajá abre o filme), "Onde a sua marca precisa chegar?" (seis objetivos com a
combinação de serviços de cada um; no celular o cartão abre dentro da lista),
faixa com parallax, blog (três artigos que abrem numa janela), faixa "Anil
Saúde", "Uma agência pequena de propósito" e o convite com o orçamento em
quatro campos, que não envia nada (a tela final diz isso). Projetos, objetivos
e artigos vêm de `data/*.json`. **Todas as fotos e vídeos são gerados por IA**
(FLUX.1-schnell no AI Horde anônimo), e a faixa do topo e o rodapé dizem isso;
os logos dos clientes fictícios (Íris, Brisa, Pequi, Torra Cerrado, Quadra,
Cora, Cajá, Nômade e Boreal) foram desenhados em HTML por cima das fotos e
gravados nas capas WebP, e o logo da Anil na parede da recepção também. Os vídeos são as cenas com zoom
lento e fusão entre elas, em loop sem corte: `hero.mp4` (1,5 MB),
`hero-m.mp4` (0,7 MB, abaixo de 760 px) e `caja.mp4` (0,7 MB). O do hero só
carrega depois do `load`, nunca com movimento reduzido, economia de dados ou
`?still=1`, e pausa fora da tela. Scripts (fotos, logo, capas, vídeos,
conversão e o teste com Playwright) em `interno/demos-em-producao/anil/`, fora
do git, com o passo a passo no README de lá. Não entrou na vitrine da home: a
capa já está pronta em `assets/img/vitrine/anil-desktop.webp` e
`home/anil-{480,800}.webp`, e a `/projetos/` usa a mesma.

A Beatriz Lemos e a Lara Mendonça (`/nutricao/demos/beatriz-lemos/` e
`lara-mendonca/`, desde 13/10/2026) são prévias de nutricionistas reais
refeitas como marca fictícia: a Beatriz era a da Cíntia Antunes (proposta em
`interno/clientes/nutri-cintia/`), agora em Lavras, MG, verde-azulado e
terracota, monograma "BL" em SVG; a Lara era a da Isa Rodrigues, agora
nutricionista bariátrica no fictício Centro Clínico Alameda, em Campos dos
Goytacazes, RJ, ameixa e damasco. Só a nutricionista do hero tem rosto, gerado
por IA (Z-Image-Turbo no AI Horde); as outras fotos são mão, prato e
consultório, também por IA, e o rodapé diz isso. Os posts do Instagram da Lara
são cartões desenhados em HTML. CRN "0000", telefones "0000-0000", Instagram
é texto, mapa só da cidade. As prévias originais, com as fotos delas, estão
em `interno/clientes/nutri-cintia/previa-demos/` e
`interno/clientes/isa-rodrigues/previa/`, fora do git; nunca publique.

**Demos bilíngues (PT/EN), desde 11/10/2026:** Maré Mansa, Lívia Amaral e
Pedra Alta têm botão PT · EN no próprio topo, e o card delas no portfólio leva
o selo "PT/EN". Motor único em `js/idioma-demo.js` (raiz), carregado no
`<head>` com `data-dicionario="js/en.js"`. Em inglês ele baixa o `en.js` da
demo (dicionário: texto em português → inglês), traduz nós de texto e `alt`,
`aria-label`, `placeholder` e `title`, aplica `data-en` (frase com `<em>` no
meio) e `data-en-src` (imagem), e segue traduzindo o que o JS desenha depois.
Frase montada com número no meio fica no JS da demo, em `T(pt, en)`; os JSON
vêm de `data/en/` (`Idioma.dados`), com a mesma estrutura dos de português:
**mudou preço ou texto num, muda no outro.** Trocar de idioma recarrega a
página com `?lang=`. Ordem da escolha: `?lang`, a última troca feita numa
demo (`localStorage` `theatrum-demo-idioma`), `?de=us`, o idioma da home e do
portfólio (`theatrum-lang`), português. Os `_demo.js` de `/imoveis/` e
`/negocios/` falam inglês quando a demo está em inglês. Na Lívia, os cartões
de depoimento e os posts são imagens e têm versão `-en.webp`, gerada no mesmo
desenho. Para pôr outra demo em inglês: o `<script>` no head, o botão
`.idioma` com `data-idioma-troca`, o `en.js`, `T()` no JS e `data/en/`.

Cada pasta tem o próprio `_demo.js`, que neutraliza links de contato e põe a
barra de volta, e um `.htaccess` com `X-Robots-Tag: noindex`. **O noindex não é
detalhe:** são negócios fictícios, e indexados eles competem na busca com
clientes reais e alguém pode cair num consultório que não existe vindo do
Google.

O parâmetro `?de=` diz de onde a pessoa veio e decide para onde ela volta:
`portfolio`, `us` (em inglês), `home`, ou a landing do segmento onde ela
existir. Sem o parâmetro, o referrer é o plano B.

Os quatro demos de nutrição moravam em `/moveis-planejados/demos/` por herança,
de quando aquela esteira nasceu dentro da de planejados. Há um `RedirectMatch
301` no `.htaccess` de planejados cobrindo os endereços antigos; pode sair
quando não houver mais nada apontando para lá.
- `/blog` — gerado por `npm run build:blog` (`scripts/blog/`, Node com marked,
  js-yaml, sharp e playwright-core; dependências na raiz, `node_modules/` fora
  do git) a partir de `content/blog/*.md`, desde 13/10/2026. **Nunca edite o
  HTML de `blog/`:** o build refaz a pasta inteira e apaga a página de artigo
  que saiu do `content/`. Exceção: `blog/img/posts/`, slides do Instagram que o
  MazyOS publica (o `postar-instagram.js` busca as imagens por essa URL). Topo,
  rodapé, medição e CSS (embutido) ficam em `scripts/blog/modelos.mjs` e
  `estilo.css`: mudou o topo ou o rodapé da home, mude lá e rode o build. O
  build também escreve o `sitemap.xml` da raiz (páginas do site principal
  listadas em `PAGINAS_SITE` no `build.mjs`) e o `blog/feed.xml`. Capa sem
  `cover` é desenhada pelo Chrome instalado (`capa.mjs`); cada capa sai em WebP
  (1200 e 640) e em JPG só para o `og:image`, porque WhatsApp e LinkedIn não
  mostram WebP com segurança. CTA do artigo pelo campo `cta` (diagnostico,
  planos ou caminho de página de nicho), no meio (antes do 3º H2) e no fim,
  sempre com a calculadora ao lado. Categorias em `CATEGORIAS` no
  `modelos.mjs`; só ganha chip e página a que tem artigo. Só em português.
  Passo a passo para o Matheus em `docs/como-publicar-artigo.md`. `content/`,
  `docs/` e `scripts/` têm `.htaccess` negando acesso. O blog antigo em Astro
  (`site/astro-site/`) está aposentado e continua no git, com `site/.htaccess`
  negando acesso (apagar a pasta fica para o Matheus decidir); o `npm run
  deploy` de lá sobrescreveria `blog/`. Os três artigos dele migraram com as mesmas URLs.
- `/privacidade/` — política de privacidade (PT, com versão em inglês em
  `#en`), linkada no rodapé de todas as páginas do site principal. Tem botão
  para apagar a escolha de cookies.

### Microsoft Ads (UET) e consentimento

Só no site principal: home, `/portfolio/`, `/us/`, `/moveis-planejados/`,
`/privacidade/`, `/site-que-vende/` e blog. **Nunca** nas prévias de cliente (em `/projetos/<tipo>-<cidade>/` e `/acervo/<pasta>/`, e as novas na raiz), na lista `/projetos/`, nos `*/demos/`, em `/tabatere/` nem em `/conta-frases/`.

- No `<head>`: `consent default` com `ad_storage` negado, `update` para quem
  já aceitou (`localStorage` `theatrum-cookies` = `aceito`) e o snippet
  oficial, disparado no primeiro gesto ou no ocioso, como o GTM.
- `js/consentimento.js`: aviso de cookies (Aceitar, Recusar, Saiba mais).
- Blog: `blog_cta_click` nos CTAs dos artigos e no bloco do fim do `/blog`
  (`data-blog-cta`), pelo `TheatrumLeads.evento`, com a mesma regra de
  consentimento. O compartilhar no WhatsApp leva `data-compartilhar`, que o
  `leads.js` deixa passar sem modal nem evento.
- `plano_click` (`data-plano` nos cards do `[06]`, com o plano e o `data-origem`
  do botão), pelo `TheatrumLeads.evento`, com a mesma regra de consentimento.
- `js/uet-eventos.js`: `diagnostico_click` (`data-uet-diagnostico`, nos
  botões e links "ver quanto eu perco" da home: hero, serviços, como
  funciona, investimento, quem faz, FAQ e CTA final; o "Calculadora" do menu
  e o "Calcular" da barra do celular não contam) Em `/site-que-vende/`, os links "simular o retorno" (fora a barra do celular),
  cada um com `data-origem`. Vai para o UET sempre e, desde 03/11/2026, também
  para o GA4, com a regra de consentimento do `leads.js` (antes nunca chegava
  lá e não dava para marcar como evento-chave).
- `js/leads.js`: `whatsapp_click` (qualquer abertura de WhatsApp; substituiu
  o antigo `clique_whatsapp`; no computador, o clique no WhatsApp Web ou no
  app dentro do modal, com a origem do botão que abriu o modal, desde
  03/11/2026), `whatsapp_modal` (o modal do computador abriu; não é conversão,
  é o teto de quem pode ter escaneado o QR), `lead_callback` ("me chame" e
  raio-x por escrito do CTA final) e `lead_email` (diagnóstico por e-mail e
  pop-up de saída). Vão para GA4 e UET **só para quem aceitou cookies**, menos
  na home e em `/site-que-vende/`.
- **Conversões do Google Ads (`js/conversoes.js`), só na home e em
  `/site-que-vende/`, desde 03/11/2026:** tag direta, com rótulo, não importada
  do GA4. "WhatsApp" (`AW-18362682320/vTbRCOuvx7EdENCXgbRE`, R$ 30): todo
  clique que abre o WhatsApp (`wa.me`, `api.whatsapp.com` e, no modal, o
  WhatsApp Web), por delegação no documento. No computador, o clique que só
  abre o modal não conta: lá dentro a pessoa ainda escolhe entre o WhatsApp e
  o formulário, e cada modal (`.tl-caixa`, marcado com `data-conversao`) conta
  uma conversão só, a do que ela fez primeiro, para o mesmo lead não contar
  duas vezes (desde 03/11/2026, depois do teste no Tag Assistant). Quem
  escaneia o QR não deixa rastro; o (G) na conversa é a contagem. Link que
  abrisse na mesma aba esperaria o Google até 1 s (hoje todos abrem em aba
  nova). "Raio-x por escrito" (`AW-18362682320/SRGmCOivx7EdENCXgbRE`, R$ 60):
  `TheatrumConversao.formulario(form)`, chamado logo depois de o Web3Forms
  confirmar o envio, antes do evento do GA4 e da mensagem de sucesso, uma vez
  por visita (`sessionStorage` `theatrum-conversao-raiox`). Vale para o raio-x
  por escrito do `[09]` e para os três formulários do `leads.js` (diagnóstico
  por e-mail e "me chamem" do modal, pop-up de saída), que o chamam no
  `ligaForm`; no blog e na privacidade o `conversoes.js` não carrega e a
  chamada não faz nada. Nenhum formulário abre o WhatsApp sozinho depois do
  envio. O mesmo script guarda
  a origem do Google na aba (`sessionStorage` `theatrum-origem-google`) e põe o
  " (G)" no `text=` dos links de WhatsApp (e do WhatsApp Web do modal) na hora
  do toque, sem duplicar. Ele precisa carregar **antes** do `leads.js`: os dois
  ouvem o clique na captura, e o modal tem de receber o link já marcado. Não
  importe `whatsapp_click` nem `lead_callback` do GA4 como conversão principal:
  contaria em dobro.
- **Modo de consentimento do Google na home e em `/site-que-vende/`** (na
  página dos anúncios desde 03/11/2026, na home desde o mesmo dia): o
  `<head>` tem o modo de consentimento do Google antes do `config`
  (`ad_storage`, `ad_user_data` e `ad_personalization` negados até o "Aceitar",
  `analytics_storage` liberado como no resto do site) e marca
  `window.theatrumConsentimentoGoogle`. Com essa marca, o `evento()` do
  `leads.js` e o `uet-eventos.js` mandam os eventos de todo mundo, e quem não
  aceitou entra sem cookie de anúncio; o "Aceitar" do `consentimento.js` faz o
  `update` do Google. Não tire o bloco do `<head>`: sem ele, a tag do Google
  volta a gravar cookie de anúncio antes do "Aceitar" e as conversões voltam a
  sair só de quem aceitou. A `/site-que-vende/` mede também, só no GA4 e sem ser conversão (bloco
  "MEDIÇÃO" no fim do HTML): `secao_vista` (`secao`, uma vez por seção, quando
  chega a 60% da tela), `simulador_usado` (`tipo`), `conversa_escolhida`
  (`negocio`, só clique ou seta da pessoa), `faq_aberta` (`pergunta`) e
  `trabalho_aberto` (`site`). A política de privacidade diz tudo isso, e o (G).
  O GTM `GTM-N247ZTJ5` carrega, mas está vazio (conferido em 03/11/2026). Passo
  a passo das contas em `interno/marketing/ads/google/site-que-vende/campanha.md`.
- Fora esses eventos, o consentimento só controla o UET. GTM, gtag e Google
  Ads continuam rodando sem pedir; na home e em `/site-que-vende/` também, mas
  sem cookie de anúncio até o "Aceitar".
- `consentimento.js`, `uet-eventos.js`, `conversoes.js` e `leads.js` vão com `?v=` (o servidor
  guarda JS por 7 dias): mudou um deles, suba o número em toda página que o
  carrega (home, privacidade e `/site-que-vende/`; o `conversoes.js` só nas duas
  que não são a privacidade). O blog (`scripts/blog/modelos.mjs`)
  ainda pede os endereços antigos e só recebe a versão nova quando o cache de
  quem já visitou vence; acerte lá no próximo build.

---

## Pendências de conteúdo

1. Preços de `/us/` e de `/moveis-planejados/` (as duas desativadas) ainda são os da oferta anterior.
2. Autorização por escrito dos clientes antes de pôr nome, print e link de
   cliente real na home (a seção escondida `entregas` saiu em 26/10/2026; o
   código dela está no git antes da repaginada).
3. (resolvida em 10/10/2026: chave do Web3Forms no `js/leads.js`, formulários ligados.)
4. Política de contrato. Desde 16/10/2026 a manutenção da condição de
   lançamento tem fidelidade de 12 meses, publicada no `[06]`. A pergunta "Fico preso em contrato?" saiu do FAQ
   em 13/10/2026 porque a resposta publicada era o lembrete interno
   "CONFIRMAR COM O MATHEUS"; volta quando a política existir (há um
   comentário no lugar dela no `index.html`).
5. Link real do LinkedIn (saiu do rodapé enquanto era `#`).
6. Home acima do orçamento de performance ao abrir: ~340 KB na medição de
   26/10/2026, quase tudo fontes do Google (126 KB) e imagens (~130 KB). O
   HTML caiu para 49 KB comprimido na repaginada e as tarefas longas ao
   rolar ficaram em 0 a 2, de até 71 ms com CPU 4x. Próximo passo: servir as
   fontes daqui, com subconjunto, como nas prévias de cliente.

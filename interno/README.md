# Área interna da Theatrum

O repositório é o site: tudo que é versionado fica servido em
usetheatrum.com.br. Esta pasta guarda o que é trabalho, não página. O
`.htaccess` daqui nega acesso pelo navegador, e o `.gitignore` deixa fora
do git tudo menos os documentos de processo.

```
interno/
  README.md               este mapa (versionado)
  PACOTE-COMPLETO.md      checklist de implantação por módulo (versionado)
  clientes/<cliente>/     briefing, README de pendências, prints, proposta e PDF
  comercial/              contrato modelo e o que vale para todo cliente
  marketing/              panfletos, criativos de anúncio (Microsoft Ads etc.)
  demos-em-producao/      demos que chegaram de fora e folhas de conferência de fotos
  arquivo/                cópias antigas que ainda não foram apagadas
```

Clientes hoje: `aml`, `engmais`, `inovar`, `recanto`, `armazem-caparao` (prévias no ar),
`patricia-sacramento` (proposta de 25/06/2026), `nutri-cintia` (proposta
em HTML; a prévia com as fotos dela em `previa-demos/`) e `isa-rodrigues`
(só a prévia, em `previa/`). As duas prévias viraram demos fictícias no
portfólio: Beatriz Lemos e Lara Mendonça, em `/nutricao/demos/`.

`dalitha` (loja de maquiagem: catálogo e painel de estoque, desde 09/12/2026)
é aplicação própria, com git e briefing próprios (o `CLAUDE.md` de lá). Mora
aqui só porque `interno/clientes/` fica fora do git deste site, que é público;
abra o editor na pasta dela para trabalhar nela.

`tabatere` (loja do próprio Matheus: tabacaria delivery em Teresópolis, desde
12/12/2026) é aplicação própria desde 13/12/2026, com git próprio
(`github.com/TT-user/tabatere`, site em `loja/`, publicado pela Vercel) e o
`CLAUDE.md` de lá, como a `dalitha`; abra o editor na pasta dela para trabalhar
nela. A cópia em `/tabatere/`, na raiz deste repositório, é a prévia congelada.

## Fora desta pasta, de propósito

- `MazyOS/` e `Produto Digital/`: repositórios git próprios, ignorados aqui.
- `conta-frases/`: esteira do @explicologo, outro negócio. Fica no site
  porque a API do Instagram exige URL pública para a mídia.
- `content/blog/`: fonte do blog (um `.md` por artigo); `npm run build:blog`
  gera `blog/` e o `sitemap.xml`. Passo a passo em `docs/como-publicar-artigo.md`.
- `site/astro-site/`: o blog antigo em Astro, aposentado em 13/10/2026. Não
  rode o `npm run deploy` de lá: ele sobrescreve `blog/` com a versão velha.

## Agentes (`.claude/agents/`)

| Agente | Faz | Quando |
|---|---|---|
| `revisor` | confere vazamento, noindex, UET, bilíngue, copy e performance; só lê | antes de todo push |
| `previa-de-cliente` | prévia do site do cliente no molde AML/Recanto | cliente novo ou briefing novo |
| `demo-de-segmento` | demo fictícia da vitrine + manifesto de fotos | segmento novo ou foto faltando |
| `proposta-comercial` | proposta 1280x720 em HTML + PDF | lead pediu proposta |
| `criativos` | panfletos e imagens de anúncio em tamanho exato | divulgação |
| `google-e-trafego` | pacote do Google Meu Negócio, campanhas, relatório de CSV | Theatrum ou cliente em operação |

Sem agente, por enquanto:

- **IA no WhatsApp:** falta escolher a plataforma (o `PACOTE-COMPLETO.md`
  ainda diz `[DEFINIR]`). O agente vem depois da escolha, porque o
  trabalho inteiro depende dela.
- **Reativação:** depende da lista de contatos de um cliente real. Até lá,
  o `google-e-trafego` cobre a parte de mensagem.
- **Social media:** é complemento, não o forte, e a esteira do
  @explicologo já tem processo próprio.

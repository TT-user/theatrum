/* Tudo o que a loja muda sem mexer no resto do código.
   null = ainda não confirmado: aparece como placeholder amarelo na prévia. */
window.JM = {
  nome: 'João & Maria',
  dona: 'Elaine',
  whatsapp: '5521989315580',              // do cartão: 21 98931-5580
  whatsappTexto: '(21) 98931-5580',
  email: 'joaoemaria.atelier2020@gmail.com', // do cartão
  instagram: 'https://www.instagram.com/atelierjoaoemaria_', // do QR do cartão
  instagramUser: '@atelierjoaoemaria_',
  endereco: 'Rua Padre Tintório, 226',
  bairro: 'Várzea, Teresópolis, RJ',
  // Ponto da loja: o Street View que o Matheus mandou em 28/11/2026 (o Google chama o ponto de
  // "110 R. Padre Tintório"; o cartão diz 226). Mapa, rota e fachada saem daqui.
  geo: { lat: -22.4129079, lng: -42.965633 },
  streetView: { pano: 'MZ77oXIrG9TjI8lhG0_9aQ', direcao: 210.87, inclinacao: -1.58 },
  horario: null,        // ex.: 'Segunda a sexta, 9h às 18h · Sábado, 9h às 13h'
  entrega: null,        // ex.: 'Entregamos em Teresópolis; para outras cidades, a combinar'
  pagamento: null,      // ex.: 'Pix, cartão de crédito e débito'
  cnpj: null,
  sobMedida: null,      // null: prévia mostra com aviso; true: confirmado; false: tira a seção e os links
  web3formsKey: null,   // site final: cópia da lista por e-mail
  // Painel de estoque (painel/): com url e chave, as peças vêm do Supabase e o painel pede login.
  // Sem elas, o painel funciona em demonstração, gravando só no aparelho. Passo a passo em
  // docs/joaoemaria-painel.md. A chave aqui é a "anon public" (pública de propósito); a
  // "service_role" nunca entra no site.
  supabase: { url: null, chave: null },
  avisoUltimas: 0       // com 2, por exemplo, a peça com 2 ou menos no estoque ganha o selo "Últimas unidades"
};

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
  bairro: 'Várzea, Teresópolis - RJ',
  horario: null,        // ex.: 'Segunda a sexta, 9h às 18h · Sábado, 9h às 13h'
  entrega: null,        // ex.: 'Entregamos em Teresópolis; para outras cidades, a combinar'
  pagamento: null,      // ex.: 'Pix, cartão de crédito e débito'
  cnpj: null,
  sobMedida: null,      // null: prévia mostra com aviso; true: confirmado; false: tira a seção e os links
  web3formsKey: null    // site final: cópia da lista por e-mail
};

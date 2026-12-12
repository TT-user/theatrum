/* Tabaterê Tabacaria: tudo o que é da loja e muda pouco fica aqui.
   null ou '' = ainda não definido: na prévia aparece em amarelo; no site oficial o item some. */
window.TB = {
  loja: 'Tabaterê Tabacaria',
  // WhatsApp da loja: 55 + DDD + número, só dígitos (ex.: '5521999998888').
  // Vazio: o pedido abre o WhatsApp para a pessoa escolher o contato (serve para testar).
  whatsapp: '',
  instagram: 'lojatabatere',
  email: 'oitabatere@gmail.com',
  dominio: 'tabatere.com.br',
  cidade: 'Teresópolis, RJ',
  // Ex.: 'Todos os dias, das 14h às 23h'
  horario: null,
  // Cartão só se tiver maquininha na entrega: true mostra a opção. null: na prévia aparece com o
  // amarelo; no site oficial não aparece.
  cartaoNaEntrega: null,
  // Dados legais do rodapé (Decreto 7.962/2013)
  razaoSocial: null,
  cnpj: null,
  // O Decreto 7.962/2013 pede endereço físico no site de comércio eletrônico; no MEI, pode ser o do
  // cadastro. Ex.: 'Rua Tal, 100, Várzea, Teresópolis, RJ'.
  endereco: null,
  // true = prévia: produto sem preço aparece com o amarelo [preço].
  // false = site oficial: produto sem preço some da vitrine (regra do briefing).
  previa: true
};

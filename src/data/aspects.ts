// Aspectos avaliados na pesquisa. Compartilhado entre o formulário e a API,
// que só aceita estas chaves.
export const aspects = [
  "Preços em geral",
  "Facilidade para encontrar/ler as etiquetas de preço",
  "Disponibilidade dos produtos que costumo comprar",
  "Qualidade dos produtos do setor de frutas, legumes e verduras",
  "Tempo de espera no caixa",
  "Atendimento de funcionários no caixa",
  "Atendimento de funcionários na loja (atenção e disposição para ajudar)",
  "Ambiente e climatização (temperatura) da loja",
  "Os produtos estão bem-sinalizados com etiqueta de preço",
  "Limpeza da loja",
  "Limpeza do banheiro de cliente",
] as const;

export const aspectRatingValues = ["like", "dislike", "notApply"] as const;
export const priceComparisonValues = ["worse", "equal", "better"] as const;

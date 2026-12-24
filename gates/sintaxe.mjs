// Leitura da árvore do código, comum às regras de ESLint do projeto.
const ENVOLTORIOS = new Set(['TSAsExpression', 'TSNonNullExpression', 'TSSatisfiesExpression', 'TSTypeAssertion', 'ChainExpression'])

/** Texto conhecido só de ler o código, ou null. */
export function textoFixo(no) {
  if (no?.type === 'Literal' && typeof no.value === 'string') return no.value
  if (no?.type === 'TemplateLiteral' && !no.expressions.length) return no.quasis[0].value.cooked
  return null
}

/** Nome da propriedade em a.b, a['b'] ou { b: ... }; null quando é calculado. */
export function nomeDaPropriedade(no) {
  const chave = no.property ?? no.key
  return !no.computed && chave.type === 'Identifier' ? chave.name : textoFixo(chave)
}

/** Sobe por as, ! e ?. até o uso de verdade. */
export function semEnvoltorio(no) {
  let valor = no
  while (ENVOLTORIOS.has(valor.parent.type)) valor = valor.parent
  return { valor, pai: valor.parent }
}

/** Desce por as, ! e ?. até a expressão de verdade. */
export function conteudo(no) {
  let valor = no
  while (ENVOLTORIOS.has(valor.type)) valor = valor.expression
  return valor
}

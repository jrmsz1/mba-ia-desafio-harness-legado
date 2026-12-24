// G5: o ambiente só é lido em config/. A regra acusa process.env e import.meta.env em qualquer grafia:
// em vez de procurar ".env", só libera o acesso direto a outra propriedade conhecida pelo nome.
const nomeDaPropriedade = (no) => (no.computed ? (no.property.type === 'Literal' ? String(no.property.value) : null) : no.property.name)

function acessoLiberado(no) {
  const pai = no.parent
  if (pai.type === 'TSTypeQuery' || pai.type === 'UnaryExpression') return true
  if (pai.type !== 'MemberExpression' || pai.object !== no) return false
  const nome = nomeDaPropriedade(pai)
  return nome !== null && nome !== 'env'
}

const ehModuloProcess = (no) => no?.type === 'Literal' && /^(node:)?process$/.test(no.value)
const GLOBAIS = new Set(['globalThis', 'global'])

export default {
  meta: {
    type: 'problem',
    schema: [{ enum: ['api', 'web'] }],
    messages: { env: 'Ambiente lido fora de config/ ({{ trecho }}).' },
  },
  create(contexto) {
    const acusar = (no) => contexto.report({ node: no, messageId: 'env', data: { trecho: contexto.sourceCode.getText(no).slice(0, 60) } })
    if (contexto.options[0] === 'web') {
      return {
        MetaProperty(no) {
          if (no.meta.name === 'import' && !acessoLiberado(no)) acusar(no.parent)
        },
      }
    }
    const conferirUsos = (variavel) => {
      for (const { identifier } of variavel?.references ?? []) if (!acessoLiberado(identifier)) acusar(identifier.parent)
    }
    return {
      'Program:exit'(no) {
        const escopoGlobal = contexto.sourceCode.getScope(no)
        const soltas = [...escopoGlobal.through, ...escopoGlobal.variables.filter((v) => v.defs.length === 0).flatMap((v) => v.references)]
        for (const { identifier } of soltas) {
          if (identifier.name === 'process' && !acessoLiberado(identifier)) acusar(identifier.parent)
          if (!GLOBAIS.has(identifier.name)) continue
          const pai = identifier.parent
          if (pai.type === 'MemberExpression' && pai.object === identifier) {
            const nome = nomeDaPropriedade(pai)
            if (nome === null || (nome === 'process' && !acessoLiberado(pai))) acusar(pai)
          } else if (pai.type !== 'TSTypeQuery') acusar(pai)
        }
      },
      ImportDeclaration(no) {
        if (!ehModuloProcess(no.source)) return
        for (const item of no.specifiers) {
          if (item.type === 'ImportSpecifier' && item.imported.name !== 'default') {
            if (item.imported.name === 'env') acusar(no)
          } else conferirUsos(contexto.sourceCode.getDeclaredVariables(item)[0])
        }
      },
      'ExportNamedDeclaration, ExportAllDeclaration, ImportExpression, TSExternalModuleReference'(no) {
        if (ehModuloProcess(no.source ?? no.expression)) acusar(no)
      },
      'CallExpression[callee.name="require"]'(no) {
        if (ehModuloProcess(no.arguments[0])) acusar(no)
      },
    }
  },
}

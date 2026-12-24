// O dependency-cruiser só segue import e require. Esta regra cobre createRequire e import.meta.glob com a mesma tabela
// de dependencias.cjs. Quando não dá para saber o que é carregado, reprova pela primeira regra que vale para o arquivo.
import path from 'node:path'
import dependencias from './dependencias.cjs'
import { conteudo, nomeDaPropriedade, semEnvoltorio, textoFixo } from './sintaxe.mjs'

const casa = (padroes, texto) => [padroes ?? []].flat().some((padrao) => new RegExp(padrao).test(texto))
const REGRAS = [
  ...dependencias.forbidden.filter((regra) => regra.to.path),
  { name: 'G5', from: { path: '^api/src/', pathNot: '^api/src/config/' }, to: { path: '^(node:)?process$' } },
]
const SEM_RISCO = new Set(['resolve', 'cache', 'main', 'extensions'])
const NOME = 'createRequire'
const posix = (caminho) => caminho.split(path.sep).join('/')

export default {
  meta: {
    type: 'problem',
    schema: [],
    // O messageId é o ID publicado por gates.mjs.
    messages: Object.fromEntries(REGRAS.map(({ name }) => [name, '{{ motivo }}'])),
  },
  create(contexto) {
    const arquivo = posix(path.relative(contexto.cwd, contexto.filename))
    const pasta = path.posix.dirname(arquivo)
    const regras = REGRAS.filter(({ from }) => casa(from.path, arquivo) && !casa(from.pathNot, arquivo))
    if (!regras.length) return {}

    const acusar = (no, regra, motivo) => contexto.report({ node: no, messageId: regra.name, data: { motivo } })
    const conferir = (no, alvo) => {
      for (const regra of regras) if (casa(regra.to.path, alvo)) acusar(no, regra, `carrega ${alvo}`)
    }
    const desconhecido = (no) =>
      acusar(no, regras[0], 'não dá para saber qual módulo é carregado: use import, ou texto fixo na própria chamada')

    // no: a função que createRequire devolveu. local: se ela resolve caminhos a partir deste arquivo.
    function conferirRequire(no, local) {
      const { valor, pai } = semEnvoltorio(no)
      if (pai.type === 'UnaryExpression' || pai.type === 'TSTypeQuery') return
      if (pai.type === 'MemberExpression' && pai.object === valor && SEM_RISCO.has(nomeDaPropriedade(pai))) return
      if (pai.type === 'VariableDeclarator' && pai.id.type === 'Identifier' && pai.parent.parent.type !== 'ExportNamedDeclaration') {
        const [variavel] = contexto.sourceCode.getDeclaredVariables(pai)
        for (const uso of variavel.references) if (!uso.isWrite()) conferirRequire(uso.identifier, local)
        return
      }
      const alvo = pai.type === 'CallExpression' && pai.callee === valor ? textoFixo(pai.arguments[0]) : null
      if (alvo === null || (alvo.startsWith('.') && !local)) desconhecido(pai)
      else conferir(pai, alvo.startsWith('.') ? path.posix.join(pasta, alvo) : alvo)
    }

    // no: a própria createRequire, seja qual for o nome que recebeu.
    function conferirFabrica(no) {
      const { valor, pai } = semEnvoltorio(no)
      if (pai.type === 'UnaryExpression' || pai.type === 'TSTypeQuery') return
      if (pai.type !== 'CallExpression' || pai.callee !== valor) return desconhecido(pai)
      const base = pai.arguments[0] ? contexto.sourceCode.getText(pai.arguments[0]) : ''
      conferirRequire(pai, ['__filename', 'import.meta.url', 'import.meta.filename'].includes(base))
    }
    const conferirVariavel = (variavel) => {
      for (const uso of variavel?.references ?? []) if (!uso.isWrite()) conferirFabrica(uso.identifier)
    }

    function conferirGlob(no) {
      const { valor, pai } = semEnvoltorio(no)
      if (pai.type !== 'CallExpression' || pai.callee !== valor) return desconhecido(pai)
      const [padroes, opcoes] = pai.arguments
      let origem = pasta
      if (opcoes) {
        if (opcoes.type !== 'ObjectExpression' || opcoes.properties.some((p) => p.type !== 'Property')) return desconhecido(pai)
        const base = opcoes.properties.find((p) => nomeDaPropriedade(p) === 'base')
        const texto = base && textoFixo(base.value)
        if (texto === null) return desconhecido(pai)
        if (texto) origem = path.posix.join(texto.startsWith('/') ? 'web' : pasta, texto)
      }
      for (const item of padroes?.type === 'ArrayExpression' ? padroes.elements : [padroes]) {
        const padrao = textoFixo(item)
        if (padrao === null) return desconhecido(pai)
        if (padrao.startsWith('!')) continue
        const partes = padrao.split('/')
        const curinga = partes.findIndex((parte) => /[*?[\]{}()!+@\\]/.test(parte))
        const fixas = curinga < 0 ? partes : partes.slice(0, curinga)
        const alvo = path.posix.join(padrao.startsWith('/') ? 'web' : origem, ...fixas, '/')
        // Curinga na raiz do repositório, ou acima dela, e ".." depois de um curinga podem chegar a api/.
        const podeSair = /^\.\.?\//.test(alvo) || (curinga >= 0 && partes.slice(curinga).join('/').includes('..'))
        if (podeSair) desconhecido(pai)
        else conferir(pai, alvo)
      }
    }

    return {
      ImportSpecifier(no) {
        if ((no.imported.name ?? no.imported.value) === NOME) conferirVariavel(contexto.sourceCode.getDeclaredVariables(no)[0])
      },
      ExportSpecifier(no) {
        if (no.parent.source && (no.local.name ?? no.local.value) === NOME) desconhecido(no)
      },
      'ObjectPattern > Property'(no) {
        if (nomeDaPropriedade(no) !== NOME) return
        const destino = no.value.type === 'AssignmentPattern' ? no.value.left : no.value
        const dono = contexto.sourceCode.getAncestors(no).findLast((a) => a.type === 'VariableDeclarator')
        const variavel = dono && contexto.sourceCode.getDeclaredVariables(dono).find((v) => v.name === destino.name)
        if (variavel) conferirVariavel(variavel)
        else desconhecido(no)
      },
      MemberExpression(no) {
        const nome = nomeDaPropriedade(no)
        if (nome === NOME) conferirFabrica(no)
        else if (nome === 'glob' && conteudo(no.object).type === 'MetaProperty') conferirGlob(no)
      },
    }
  },
}

// Roda todos os gates, sem parar na primeira falha, e termina com uma linha por violação: "<regra> <arquivo>".
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { conferirDocumentacao } from '../gates/documentacao.mjs'

const raiz = path.resolve(import.meta.dirname, '..')
const temporaria = fs.mkdtempSync(path.join(os.tmpdir(), 'balcao-gates-'))

const REGRAS = {
  G1: ['Zero erro de tipo em api/ e web/', 'Corrija o tipo. any e @ts-ignore também reprovam.'],
  G2: ['Lint sem erro e sem aviso', 'Remova o que não é usado e troque any pelo tipo real ou por unknown. Supressão em comentário não funciona aqui.'],
  G3: ['Testes unitários da API passam', 'Rode npm test em api/. Os unitários não usam banco nem .env: receba dependências pelo construtor.'],
  G4: ['http/ não importa @prisma/client nem repositories/', 'Chame um serviço. Quem liga serviço a repositório é api/src/composition.ts.'],
  G5: ['Ambiente só é lido em config/', 'Declare a variável em api/src/config/env.ts ou web/src/config/env.ts e receba o valor pronto.'],
  G6: ['services/ não importa express, multer nem http/', 'Receba dados simples e lance DomainError (api/src/domain/errors.ts). O http/ traduz para status.'],
  G7: ['openai só em integrations/', 'Use o cliente de api/src/integrations/ai-client.ts.'],
  G8: ['web/ não importa nada de api/', 'Declare no front o tipo do que a API responde, em web/src/api/.'],
  G9: ['Nenhum import circular', 'Mova o que os dois lados usam para um terceiro módulo, em geral domain/.'],
  G10: ['Nada sem uso: arquivo, export ou dependência', 'Apague, ou tire o export do que só o próprio arquivo usa.'],
  P1: ['Nenhum endereço ou caminho fixo fora de config/', 'Cada cópia tem as suas portas e pastas: leia de api/src/config/env.ts ou web/src/config/env.ts.'],
  P2: ['@prisma/client só em repositories/', 'Crie o método no repositório e chame-o por um serviço.'],
  P3: ['AGENTS.md e docs/ só citam o que existe', 'Corrija o caminho, o comando ou o hash. AGENTS.md tem no máximo 60 linhas; o detalhe vai para docs/.'],
}

const violacoes = []
const violar = (regra, arquivo, detalhe = '', nome = '') => violacoes.push({ regra, arquivo, detalhe, nome })
const relativo = (arquivo, base = raiz) => path.relative(raiz, path.resolve(base, arquivo)).split(path.sep).join('/')

function rodar(script, args, { cwd = raiz, env = process.env } = {}) {
  return new Promise((resolver) => {
    const filho = spawn(process.execPath, [script, ...args], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let saida = ''
    let erros = ''
    filho.stdout.on('data', (d) => (saida += d))
    filho.stderr.on('data', (d) => (erros += d))
    filho.on('close', (codigo) => resolver({ codigo, saida, erros }))
  })
}

const ferramenta = (caminho) => path.join(raiz, 'node_modules', caminho)

async function tipos(projeto) {
  const pasta = path.join(raiz, path.dirname(projeto))
  const tsc = path.join(raiz, projeto.split('/')[0], 'node_modules/typescript/bin/tsc')
  const { codigo, saida, erros } = await rodar(tsc, ['--noEmit', '--pretty', 'false', '-p', path.basename(projeto)], { cwd: pasta })
  const achados = [...saida.matchAll(/^(\S.*?)\((\d+),(\d+)\): error (TS\d+: .*)$/gm)]
  for (const [, arquivo, linha, coluna, texto] of achados) violar('G1', relativo(arquivo, pasta), `${linha}:${coluna} ${texto}`)
  if (codigo !== 0 && !achados.length) throw new Error(saida + erros)
}

// Em balcao/carregamento, o messageId já é o ID da regra violada.
const REGRA_DO_LINT = { 'balcao/env': 'G5', 'balcao/endereco': 'P1', 'no-warning-comments': 'G10' }

async function lint() {
  const { codigo, saida, erros } = await rodar(ferramenta('eslint/bin/eslint.js'), ['-c', 'gates/eslint.config.mjs', '--format', 'json', 'api', 'web'])
  if (codigo > 1 || !saida) throw new Error(erros || saida)
  for (const { filePath, messages } of JSON.parse(saida)) {
    for (const m of messages) {
      const regra = m.ruleId === 'balcao/carregamento' ? m.messageId : (REGRA_DO_LINT[m.ruleId] ?? 'G2')
      violar(regra, relativo(filePath), `${m.line ?? 0}:${m.column ?? 0} ${m.message}${m.ruleId ? ` (${m.ruleId})` : ''}`)
    }
  }
}

async function testes() {
  const pasta = path.join(raiz, 'api')
  const relatorio = path.join(temporaria, 'vitest.json')
  const env = { ...process.env, NO_COLOR: '1' }
  delete env.FORCE_COLOR
  // Unitário que depende do ambiente da máquina passa aqui e quebra na do próximo.
  for (const nome of ['DATABASE_URL', 'AI_MODE', 'OPENAI_API_KEY', 'UPLOAD_DIR', 'WEB_ORIGIN', 'JWT_SECRET', 'PORT']) delete env[nome]
  const { codigo, saida, erros } = await rodar(
    path.join(pasta, 'node_modules/vitest/vitest.mjs'),
    ['run', '--allowOnly=false', '--reporter=default', '--reporter=json', `--outputFile.json=${relatorio}`],
    { cwd: pasta, env },
  )
  if (!fs.existsSync(relatorio)) throw new Error(erros || saida)
  const { testResults } = JSON.parse(fs.readFileSync(relatorio, 'utf8'))
  if (!testResults.length) throw new Error('Nenhum teste unitário foi encontrado em api/src/.')
  const falhas = testResults.filter((arquivo) => arquivo.status !== 'passed')
  for (const { name, message, assertionResults } of falhas) {
    const quebrados = assertionResults.filter((t) => t.status === 'failed')
    for (const t of quebrados) violar('G3', relativo(name), `${t.fullName}: ${(t.failureMessages[0] ?? '').split('\n')[0]}`)
    if (!quebrados.length) violar('G3', relativo(name), (message ?? '').split('\n')[0])
  }
  // Erro fora de um teste, como promessa rejeitada sem await, reprova a execução mas só aparece no reporter padrão.
  const soltos = [...new Set([...`${saida}${erros}`.matchAll(/originated in "([^"]+)" test file/g)].map((m) => m[1]))]
  for (const arquivo of soltos) violar('G3', relativo(arquivo, pasta), 'erro não tratado durante os testes')
  if (codigo !== 0 && !falhas.length && !soltos.length) throw new Error(erros || saida)
}

async function dependencias(pasta) {
  const { saida, erros } = await rodar(ferramenta('dependency-cruiser/bin/dependency-cruiser.mjs'), [
    '--config', 'gates/dependencias.cjs', '--ts-config', `${pasta}/tsconfig.json`, '--output-type', 'json', pasta,
  ])
  if (!saida) throw new Error(erros)
  const { summary } = JSON.parse(saida)
  if (!summary.totalCruised) throw new Error(`Nenhum arquivo de ${pasta}/ foi analisado.`)
  for (const { rule, from, to, cycle } of summary.violations) {
    if (!cycle) violar(rule.name, from, `importa ${to}`)
    else for (const { name } of cycle) violar(rule.name, name, `ciclo: ${[from, ...cycle.map((c) => c.name)].join(' -> ')}`)
  }
}

async function semUso(pasta) {
  const { codigo, saida, erros } = await rodar(ferramenta('knip/bin/knip.js'), [
    '--directory', path.join(raiz, pasta), '--no-progress', '--no-config-hints', '--reporter', 'json',
    '--include', 'files,dependencies,exports,types,nsExports,nsTypes',
  ])
  if (codigo > 1 || !saida) throw new Error(erros || saida)
  const { issues, suppressed = [] } = JSON.parse(saida)
  tiposDoNodeSemUso(pasta)
  const rotulos = { files: 'arquivo', dependencies: 'dependência', devDependencies: 'dependência', exports: 'export', types: 'tipo exportado', nsExports: 'export', nsTypes: 'tipo exportado' }
  for (const item of [...issues, ...suppressed]) {
    for (const [chave, rotulo] of Object.entries(rotulos)) {
      for (const { name, line } of item[chave] ?? []) {
        violar('G10', `${pasta}/${item.file}`, `${line ? `${line} ` : ''}${rotulo} sem uso: ${name}`, rotulo === 'dependência' ? name : '')
      }
    }
  }
}

// O knip nunca acusa @types/node. Quando o tsconfig limita "types" e não o cita, ele não tem como ser usado.
function tiposDoNodeSemUso(pasta) {
  const ler = (arquivo) => JSON.parse(fs.readFileSync(path.join(raiz, pasta, arquivo), 'utf8'))
  const { dependencies, devDependencies } = ler('package.json')
  const { types } = ler('tsconfig.json').compilerOptions
  if (types && !types.includes('node') && { ...dependencies, ...devDependencies }['@types/node']) {
    violar('G10', `${pasta}/package.json`, 'dependência sem uso: @types/node', '@types/node')
  }
}

const VERIFICACOES = [
  ['G1', 'tipos da API', () => tipos('api/tsconfig.json')],
  ['G1', 'tipos das configurações de teste da API', () => tipos('api/tsconfig.config.json')],
  ['G1', 'tipos do front', () => tipos('web/tsconfig.json')],
  ['G2', 'lint, ambiente, endereços e carregamento indireto (G2, G5, P1, G4, G6, G7, G8, P2)', lint],
  ['G3', 'testes unitários da API (G3)', testes],
  ['G9', 'dependências da API (G4, G6, G7, G9, P2)', () => dependencias('api')],
  ['G9', 'dependências do front (G8, G9)', () => dependencias('web')],
  ['G10', 'sem uso na API (G10)', () => semUso('api')],
  ['G10', 'sem uso no front (G10)', () => semUso('web')],
  ['P3', 'documentação dos agentes (P3)', async () => conferirDocumentacao(raiz, (arquivo, detalhe) => violar('P3', arquivo, detalhe))],
]

for (const pasta of ['.', 'api', 'web']) {
  if (fs.existsSync(path.join(raiz, pasta, 'node_modules'))) continue
  console.error(`Faltam dependências em ${pasta === '.' ? 'raiz' : `${pasta}/`}. Rode node scripts/subir.mjs antes dos gates.`)
  process.exit(2)
}

console.log('Rodando os gates...')
const inicio = Date.now()
await Promise.all(
  VERIFICACOES.map(async ([regra, nome, verificar]) => {
    try {
      await verificar()
      console.log(`  terminou: ${nome}`)
    } catch (err) {
      // Ferramenta que quebra não aprova nada.
      console.log(`  QUEBROU: ${nome}\n${err.stack}`)
      violar(regra, '(ferramenta quebrou)', nome)
    }
  }),
)
fs.rmSync(temporaria, { recursive: true, force: true })
const segundos = ((Date.now() - inicio) / 1000).toFixed(1)

if (!violacoes.length) {
  console.log(`\nGATES OK: ${Object.keys(REGRAS).join(', ')} (${segundos}s)`)
} else {
  const ordem = Object.keys(REGRAS)
  violacoes.sort((a, b) => ordem.indexOf(a.regra) - ordem.indexOf(b.regra) || a.arquivo.localeCompare(b.arquivo))
  for (const regra of ordem) {
    const daRegra = violacoes.filter((v) => v.regra === regra)
    if (!daRegra.length) continue
    const [titulo, correcao] = REGRAS[regra]
    console.log(`\n[${regra}] ${titulo}\n  Como corrigir: ${correcao}`)
    for (const v of daRegra) console.log(`  ${v.arquivo}: ${v.detalhe}`)
  }
  const linhas = new Set(violacoes.map((v) => [v.regra, v.arquivo, v.nome].filter(Boolean).join(' ')))
  console.log(`\nGATES REPROVADOS: ${linhas.size} violações (${segundos}s)`)
  console.log([...linhas].join('\n'))
  process.exitCode = 1
}

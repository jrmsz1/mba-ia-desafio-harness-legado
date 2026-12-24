// Testa os próprios gates em cópias temporárias: cada violação precisa aparecer com regra e arquivo, e código legítimo
// não pode ser acusado.
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { legitimas } from '../gates/legitimas.mjs'
import { variantes } from '../gates/variantes.mjs'
import { criarRetrato, raiz } from './lib/retrato.mjs'

const exemplos = path.join(raiz, 'gates/exemplos')

function rodarGates({ pasta, env }) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [path.join(pasta, 'scripts/gates.mjs')], {
    cwd: pasta, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
  })
  const final = stdout.split(/^GATES REPROVADOS.*$/m)[1] ?? ''
  return { status, stdout, stderr, linhas: final.trim().split('\n') }
}

const comRetrato = (acao) => {
  const retrato = criarRetrato('pasta')
  try {
    return acao(retrato)
  } finally {
    retrato.apagar()
  }
}

function plantar({ pasta }, arquivos) {
  for (const [nome, conteudo] of Object.entries(arquivos)) {
    const destino = path.join(pasta, nome)
    if (fs.existsSync(destino)) throw new Error(`O arquivo ${nome} já existe`)
    fs.mkdirSync(path.dirname(destino), { recursive: true })
    fs.writeFileSync(destino, conteudo)
  }
}

const cita = ({ status, linhas }, regra, trecho) =>
  status !== 0 && linhas.some((linha) => linha.split(' ')[0] === regra && linha.includes(trecho))

let falhas = 0
const resultado = (ok, nome) => {
  if (!ok) falhas++
  if (!ok || nome.startsWith('P')) console.log(`${ok ? 'barrada    ' : 'NÃO BARRADA'} ${nome}`)
}

const base = comRetrato(rodarGates)
if (base.status !== 0) {
  console.log(`${base.stdout}${base.stderr}\nOs gates precisam estar passando antes do teste.`)
  process.exit(1)
}

console.log('Regras próprias, um exemplo por vez:')
for (const arquivo of fs.readdirSync(exemplos).sort()) {
  const [regra] = arquivo.split('-')
  comRetrato((retrato) => {
    const patch = path.join(exemplos, arquivo)
    // --unsafe-paths e o ambiente sem GIT_DIR fazem o patch valer na cópia, fora do repositório.
    execFileSync('git', ['apply', '--unsafe-paths', `--directory=${retrato.pasta}`, patch], { cwd: retrato.pasta })
    const plantado = fs.readFileSync(patch, 'utf8').match(/^\+\+\+ b\/(.*)$/m)[1]
    resultado(cita(rodarGates(retrato), regra, plantado), arquivo)
  })
}

console.log(`\nG1 a G10, ${variantes.length} formas de escrever os mesmos erros, todas de uma vez:`)
comRetrato((retrato) => {
  for (const { arquivos = {}, dependencia } of variantes) {
    plantar(retrato, arquivos)
    if (dependencia) {
      const [pasta, nome, versao] = dependencia
      const pacote = path.join(retrato.pasta, pasta, 'package.json')
      const dados = JSON.parse(fs.readFileSync(pacote, 'utf8'))
      dados.dependencies[nome] = versao
      fs.writeFileSync(pacote, JSON.stringify(dados, null, 2))
    }
  }
  const rodada = rodarGates(retrato)
  for (const { nome, regra, cita: trecho } of variantes) resultado(cita(rodada, regra, trecho), `${regra} ${nome}`)
  if (rodada.linhas.some((l) => l.includes('ferramenta quebrou'))) resultado(false, 'uma ferramenta quebrou com as variantes')
})

console.log(`\n${Object.keys(legitimas).length} arquivos legítimos, que não podem reprovar:`)
comRetrato((retrato) => {
  plantar(retrato, legitimas)
  const { linhas } = rodarGates(retrato)
  for (const linha of linhas.filter((l) => l && !l.startsWith('G10 '))) {
    falhas++
    console.log(`ACUSADO À TOA ${linha}`)
  }
  // Se nem a G10 os citou, eles não foram analisados e o teste não prova nada.
  if (linhas.filter((l) => l.startsWith('G10 ')).length < Object.keys(legitimas).length - 1) resultado(false, 'os arquivos legítimos não foram analisados')
})

console.log(falhas ? `\n${falhas} problemas nos gates.` : '\nTodas as violações foram barradas e nada legítimo foi acusado.')
process.exitCode = falhas ? 1 : 0

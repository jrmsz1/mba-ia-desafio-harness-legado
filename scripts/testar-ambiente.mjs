// Testa subir.mjs e derrubar.mjs de verdade, em duas cópias temporárias. Não toca no ambiente desta pasta.
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as esperar } from 'node:timers/promises'
import { parseEnv } from 'node:util'

const raiz = path.resolve(import.meta.dirname, '..')
// Espaço no caminho e uma cópia com o nome da outra no começo: os dois já causaram erro em script parecido.
const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'balcao teste-')))
const A = path.join(base, 'copia')
const B = path.join(base, 'copia-b')

const git = (pasta, ...args) => execFileSync('git', args, { cwd: pasta, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

let falhas = 0
function conferir(nome, ok, detalhe = '') {
  if (!ok) falhas++
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${ok || !detalhe ? '' : `\n${detalhe}`}`)
}

// A cópia recebe os arquivos como estão agora, mesmo sem commit.
function sobrepor(pasta) {
  for (const arquivo of git(raiz, 'ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean)) {
    const destino = path.join(pasta, arquivo)
    fs.rmSync(destino, { force: true })
    if (!fs.existsSync(path.join(raiz, arquivo))) continue
    fs.mkdirSync(path.dirname(destino), { recursive: true })
    fs.copyFileSync(path.join(raiz, arquivo), destino)
  }
}

// Na família BSD, como no macOS, o "=" de uma coluna do ps leva o resto do argumento como título.
// A cópia B usa este ps, para que um comando que só o Linux entende reprove aqui.
const psReal = process.env.PATH.split(path.delimiter).map((p) => path.join(p, 'ps')).find((p) => fs.existsSync(p))
const pastaBin = path.join(base, 'bin')
function criarPsBsd() {
  fs.mkdirSync(pastaBin)
  const codigo = `#!${process.execPath}
const args = process.argv.slice(2), saida = []
for (let i = 0; i < args.length; i++) {
  if (args[i] !== '-o') { saida.push(args[i]); continue }
  const [colunas] = args[++i].split('=')
  for (const coluna of colunas.split(',')) saida.push('-o', coluna + '=')
}
const { status } = require('node:child_process').spawnSync(${JSON.stringify(psReal)}, saida, { stdio: ['ignore', 'inherit', 'ignore'] })
process.exit(status)
`
  fs.writeFileSync(path.join(pastaBin, 'ps'), codigo, { mode: 0o755 })
}

function rodar(pasta, script, ...args) {
  const env = { ...process.env }
  if (pasta === B) env.PATH = `${pastaBin}${path.delimiter}${env.PATH}`
  return new Promise((resolver) => {
    const filho = spawn(process.execPath, [`scripts/${script}.mjs`, ...args], { cwd: pasta, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let saida = ''
    filho.stdout.on('data', (d) => (saida += d))
    filho.stderr.on('data', (d) => (saida += d))
    filho.on('close', (codigo) => resolver({ codigo, saida }))
  })
}

// Lista por conta própria, sem usar o código que está sendo testado.
function processos(pasta) {
  const { stdout } = spawnSync(psReal, ['-A', '-ww', '-o', 'pid=', '-o', 'args='], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return stdout.split('\n').filter((linha) => linha.includes(`${pasta}/`)).map((linha) => ({ pid: Number(linha.trim().split(' ')[0]), linha }))
}
const lideres = (pasta) => processos(pasta).filter(({ linha }) => / watch .*src\/(main|jobs\/triage-worker)\.ts/.test(linha) || linha.includes('vite/bin/vite.js'))

const endereco = (pasta) => parseEnv(fs.readFileSync(path.join(pasta, 'web/.env'), 'utf8')).VITE_API_URL
async function api(pasta, rota, { token, corpo } = {}) {
  const resposta = await fetch(`${endereco(pasta)}/api${rota}`, {
    method: corpo ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: corpo && JSON.stringify(corpo),
  })
  return resposta.json()
}
const entrar = async (pasta, email, password) => (await api(pasta, '/auth/login', { corpo: { email, password } })).token
const responde = async (pasta) => {
  try {
    return (await api(pasta, '/health')).status === 'ok'
  } catch {
    return false
  }
}
const totalDeChamados = async (pasta) => (await api(pasta, '/tickets', { token: await entrar(pasta, 'admin@balcao.dev', 'Admin@123') })).total

async function limpar() {
  for (const pasta of [A, B]) {
    if (fs.existsSync(path.join(pasta, 'scripts/derrubar.mjs'))) await rodar(pasta, 'derrubar', '--apagar-dados')
    for (const { pid } of processos(pasta)) spawnSync('kill', ['-9', String(pid)])
  }
  fs.rmSync(base, { recursive: true, force: true })
}
process.on('SIGINT', async () => {
  await limpar()
  process.exit(130)
})

try {
  criarPsBsd()
  git(raiz, 'clone', '-q', raiz, A)
  git(A, 'worktree', 'add', '-q', '--detach', B)
  sobrepor(A)
  sobrepor(B)

  const [a, b] = await Promise.all([rodar(A, 'subir'), rodar(B, 'subir')])
  conferir('duas cópias sobem ao mesmo tempo', a.codigo === 0 && b.codigo === 0, a.saida + b.saida)
  if (falhas) throw new Error('Sem as duas cópias no ar não há o que testar.')
  conferir('endereços diferentes', endereco(A) !== endereco(B))
  conferir('hook ativo', git(A, 'config', 'core.hooksPath').trim() === '.githooks')

  const cliente = { [A]: await entrar(A, 'cliente@balcao.dev', 'Cliente@123'), [B]: await entrar(B, 'cliente@balcao.dev', 'Cliente@123') }
  const antes = await totalDeChamados(B)
  const abertos = await Promise.all([A, B].map((pasta) => api(pasta, '/tickets', { token: cliente[pasta], corpo: { title: 'Fatura urgente', description: 'Chamado do teste de ambiente' } })))
  conferir('chamado de uma cópia não aparece na outra', (await totalDeChamados(B)) === antes + 1)
  const triados = await Promise.all([A, B].map(async (pasta, i) => {
    for (let t = 0; t < 30; t++) {
      if ((await api(pasta, `/tickets/${abertos[i].id}`, { token: cliente[pasta] })).triageStatus === 'done') return true
      await esperar(500)
    }
    return false
  }))
  conferir('cada worker tria o chamado da sua cópia', triados.every(Boolean))

  const [portaA, totalA] = [endereco(A), await totalDeChamados(A)]
  const repetida = await rodar(A, 'subir')
  conferir('subir de novo mantém endereço e dados, sem duplicar a seed', repetida.codigo === 0 && endereco(A) === portaA && (await totalDeChamados(A)) === totalA, repetida.saida)
  conferir('subir de novo deixa um processo de cada', lideres(A).length === 3)

  for (const { pid } of lideres(A)) process.kill(pid, 'SIGKILL')
  const depoisDoKill = await rodar(A, 'subir')
  conferir('subir depois de kill -9 não deixa órfão', depoisDoKill.codigo === 0 && lideres(A).length === 3 && (await responde(A)), depoisDoKill.saida)

  const manual = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', `${B}/aberto-a-mao`], { stdio: 'ignore' })
  const deA = lideres(A).map(({ pid }) => pid).sort().join()
  fs.rmSync(path.join(B, 'var'), { recursive: true, force: true })
  const semVar = await rodar(B, 'subir')
  conferir('sem var/, subir não duplica os processos', semVar.codigo === 0 && lideres(B).length === 3, semVar.saida)
  fs.rmSync(path.join(B, 'var'), { recursive: true, force: true })
  const derrubada = await rodar(B, 'derrubar')
  conferir('sem var/, derrubar encerra e informa os três serviços', /encerrados: (?=.*api)(?=.*worker)(?=.*web)/.test(derrubada.saida) && !(await responde(B)), derrubada.saida)
  conferir('o que foi aberto à mão continua no ar, e só ele', processos(B).map(({ pid }) => pid).join() === String(manual.pid))
  manual.kill()
  conferir('a outra cópia não foi afetada', lideres(A).map(({ pid }) => pid).sort().join() === deA && (await responde(A)))

  const deVolta = await rodar(B, 'subir')
  conferir('a cópia derrubada sobe de novo com os dados', deVolta.codigo === 0 && (await totalDeChamados(B)) === antes + 1, deVolta.saida)

  await Promise.all([rodar(A, 'derrubar', '--apagar-dados'), rodar(B, 'derrubar', '--apagar-dados')])
  const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const projetos = [A, B].map((pasta) => parseEnv(fs.readFileSync(path.join(pasta, '.env'), 'utf8')).COMPOSE_PROJECT_NAME)
  const sobras = projetos.flatMap((p) => [docker('ps', '-aq', '--filter', `label=com.docker.compose.project=${p}`), docker('volume', 'ls', '-q', '--filter', `label=com.docker.compose.project=${p}`)]).join('').trim()
  conferir('--apagar-dados não deixa processo, container nem volume', !sobras && !processos(A).length && !processos(B).length)
} catch (err) {
  conferir('o teste chegou ao fim', false, err.stack)
} finally {
  await limpar()
}
console.log(falhas ? `\n${falhas} verificações falharam.` : '\nAmbiente aprovado.')
process.exitCode = falhas ? 1 : 0

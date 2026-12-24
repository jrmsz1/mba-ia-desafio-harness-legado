// O ambiente de uma cópia do repositório: identidade, portas, arquivos gerados e processos.
// Só módulos do Node: roda num clone limpo, antes de qualquer npm ci.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { setTimeout as esperar } from 'node:timers/promises'

export const raiz = fs.realpathSync(path.resolve(import.meta.dirname, '../..'))
export const pastaVar = path.join(raiz, 'var')
export const pastaAnexos = path.join(pastaVar, 'anexos')
export const pastaLogs = path.join(pastaVar, 'logs')
const arquivoEstado = path.join(pastaVar, 'estado.json')
const arquivoTrava = path.join(pastaVar, 'trava')

// O caminho identifica a cópia: duas pastas com o mesmo nome em lugares diferentes não se confundem.
const hash = createHash('sha256').update(raiz).digest('hex')
const apelido = path.basename(raiz).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30)
export const projeto = `balcao-${apelido || 'copia'}-${hash.slice(0, 8)}`

const PRIMEIRA_PORTA = 20000
const BLOCOS = 3000

export class ErroDeAmbiente extends Error {}

export function lerEstado() {
  try {
    const estado = JSON.parse(fs.readFileSync(arquivoEstado, 'utf8'))
    // Pasta copiada com cp -r traz o estado da original: não é nosso.
    return estado.raiz === raiz ? estado : null
  } catch {
    return null
  }
}

export function gravarEstado(estado) {
  fs.mkdirSync(pastaVar, { recursive: true })
  fs.writeFileSync(arquivoEstado, `${JSON.stringify({ raiz, ...estado }, null, 2)}\n`)
}

export async function comTrava(acao) {
  fs.mkdirSync(pastaVar, { recursive: true })
  for (let tentativa = 0; ; tentativa++) {
    try {
      fs.writeFileSync(arquivoTrava, `${process.pid} ${raiz}`, { flag: 'wx' })
      break
    } catch (err) {
      if (err.code !== 'EEXIST') throw err
      const conteudo = fs.readFileSync(arquivoTrava, 'utf8')
      const pid = Number(conteudo.split(' ')[0])
      if (tentativa === 0 && (!conteudo.endsWith(` ${raiz}`) || !vivo(pid))) fs.rmSync(arquivoTrava, { force: true })
      else throw new ErroDeAmbiente(`Outra subida ou derrubada desta cópia está em andamento (pid ${pid}). Espere ela terminar.`)
    }
  }
  try {
    return await acao()
  } finally {
    fs.rmSync(arquivoTrava, { force: true })
  }
}

function vivo(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    return err.code === 'EPERM'
  }
}

// ---------- portas ----------

function podeOuvir(porta, host) {
  return new Promise((resolver) => {
    const servidor = net.createServer()
    servidor.once('error', (err) => resolver(err.code !== 'EADDRINUSE' && err.code !== 'EACCES'))
    servidor.listen({ port: porta, host, exclusive: true }, () => servidor.close(() => resolver(true)))
  })
}

export async function portaLivre(porta) {
  for (const host of ['127.0.0.1', '0.0.0.0', '::1', '::']) if (!(await podeOuvir(porta, host))) return false
  return true
}

// O ponto de partida sai do hash do caminho, para duas subidas simultâneas não disputarem o mesmo bloco.
export async function escolherPortas(evitar = new Set()) {
  const inicio = parseInt(hash.slice(8, 16), 16) % BLOCOS
  for (let i = 0; i < BLOCOS; i++) {
    const api = PRIMEIRA_PORTA + ((inicio + i) % BLOCOS) * 3
    if (evitar.has(api)) continue
    if ((await portaLivre(api)) && (await portaLivre(api + 1)) && (await portaLivre(api + 2))) return { api, web: api + 1, banco: api + 2 }
  }
  throw new ErroDeAmbiente('Nenhum bloco de três portas livres foi encontrado.')
}

// ---------- processos ----------

export function executar(comando, args, { cwd = raiz, env = process.env } = {}) {
  return new Promise((resolver, rejeitar) => {
    const filho = spawn(comando, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let saida = ''
    filho.stdout.on('data', (d) => (saida += d))
    filho.stderr.on('data', (d) => (saida += d))
    filho.on('error', (err) => rejeitar(new ErroDeAmbiente(`Não foi possível executar ${comando}: ${err.message}`)))
    filho.on('close', (codigo) => {
      if (codigo === 0) return resolver(saida)
      const erro = new ErroDeAmbiente(`Falhou (código ${codigo}): ${[comando, ...args].join(' ')}\n${saida.trim()}`)
      erro.saida = saida
      rejeitar(erro)
    })
  })
}

export const compose = (...args) => executar('docker', ['compose', '-p', projeto, ...args])

// Cada serviço lidera o próprio grupo, então encerrar o grupo leva junto os filhos do tsx e do vite.
export function iniciar(nome, args, { cwd, env }) {
  const log = fs.openSync(path.join(pastaLogs, `${nome}.log`), 'w')
  const filho = spawn(process.execPath, args, { cwd, env, detached: true, stdio: ['ignore', log, log] })
  fs.closeSync(log)
  filho.unref()
  return filho.pid
}

// O PID gravado pode ter sido reaproveitado por outro programa: só é nosso o grupo que tem um processo desta pasta.
export function grupoDestaCopia(pgid) {
  const { stdout, status, error } = spawnSync('ps', ['-A', '-ww', '-o', 'pgid=,args='], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (error || status !== 0) throw new ErroDeAmbiente('Não foi possível listar os processos com ps.')
  return stdout.split('\n').some((linha) => {
    const [, grupo, args] = linha.match(/^\s*(\d+)\s+(.*)$/) ?? []
    return Number(grupo) === pgid && args.includes(`${raiz}/`)
  })
}

export async function pararProcessos(processos = {}) {
  const parados = []
  for (const [nome, pgid] of Object.entries(processos)) {
    if (!grupoDestaCopia(pgid)) continue
    for (const sinal of ['SIGTERM', 'SIGKILL']) {
      try {
        process.kill(-pgid, sinal)
      } catch (err) {
        if (err.code !== 'ESRCH') throw err
      }
      for (let i = 0; i < 50 && grupoDestaCopia(pgid); i++) await esperar(100)
      if (!grupoDestaCopia(pgid)) break
    }
    if (grupoDestaCopia(pgid)) throw new ErroDeAmbiente(`O processo ${nome} (grupo ${pgid}) não encerrou.`)
    parados.push(nome)
  }
  return parados
}

export async function terminar(acao) {
  try {
    await acao()
  } catch (err) {
    console.error(err instanceof ErroDeAmbiente ? `\nERRO: ${err.message}` : err)
    process.exitCode = 1
  }
}

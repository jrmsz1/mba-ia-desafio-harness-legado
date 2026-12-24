// Sobe esta cópia do Balcão: banco, API, worker e front. Pode rodar de novo a qualquer momento.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { setTimeout as esperar } from 'node:timers/promises'
import { parseEnv } from 'node:util'
import {
  comTrava, compose, ErroDeAmbiente, escolherPortas, executar, gravarEstado, grupoDestaCopia, iniciar, lerEstado,
  pararProcessos, pastaAnexos, pastaLogs, portaLivre, projeto, raiz, terminar,
} from './lib/ambiente.mjs'

const api = path.join(raiz, 'api')
const web = path.join(raiz, 'web')
const passo = (texto) => console.log(`- ${texto}`)

async function conferirMaquina() {
  const [maior] = process.versions.node.split('.').map(Number)
  if (maior < 22) throw new ErroDeAmbiente(`O Balcão precisa do Node.js 22 ou superior; este é o ${process.version}.`)
  try {
    await executar('docker', ['info'])
    await executar('docker', ['compose', 'version'])
  } catch (err) {
    throw new ErroDeAmbiente(`O Docker com "docker compose" precisa estar instalado e no ar.\n${err.message}`)
  }
}

// npm ci respeita o lockfile. A marca evita reinstalar quando nada mudou.
async function instalar(pasta) {
  const lock = fs.readFileSync(path.join(pasta, 'package-lock.json'))
  const marca = createHash('sha256').update(lock).update(`${process.versions.modules} ${process.platform} ${process.arch}`).digest('hex')
  const arquivo = path.join(pasta, 'node_modules', '.balcao-instalado')
  if (fs.existsSync(arquivo) && fs.readFileSync(arquivo, 'utf8') === marca) return
  passo(`instalando dependências de ${path.relative(raiz, pasta) || 'gates'}`)
  await executar('npm', ['ci', '--include=dev', '--no-audit', '--no-fund'], { cwd: pasta })
  fs.writeFileSync(arquivo, marca)
}

// Caminho relativo: cada worktree usa o .githooks da própria branch.
async function ativarHook() {
  const atual = async () => {
    try {
      return (await executar('git', ['config', '--local', 'core.hooksPath'])).trim()
    } catch {
      return ''
    }
  }
  // As worktrees dividem o mesmo .git/config, que pode estar travado por outra subida.
  for (let i = 0; i < 20 && (await atual()) !== '.githooks'; i++) {
    try {
      await executar('git', ['config', '--local', 'core.hooksPath', '.githooks'])
    } catch {
      await esperar(100)
    }
  }
  if ((await atual()) !== '.githooks') throw new ErroDeAmbiente('Não foi possível ativar o hook de commit. Esta pasta é um clone do Git?')
}

function escreverEnv(arquivo, valores) {
  const linhas = Object.entries(valores).map(([chave, valor]) => `${chave}=${valor}`)
  fs.writeFileSync(arquivo, `# Gerado por scripts/subir.mjs para esta cópia.\n${linhas.join('\n')}\n`)
}

function configurar(portas) {
  const arquivoApi = path.join(api, '.env')
  const anterior = fs.existsSync(arquivoApi) ? parseEnv(fs.readFileSync(arquivoApi, 'utf8')) : {}
  const banco = `postgresql://balcao:balcao@localhost:${portas.banco}/balcao`
  const envApi = {
    DATABASE_URL: banco,
    DATABASE_URL_TEST: `${banco}_test`,
    JWT_SECRET: 'dev-secret',
    // Só o arquivo escolhe a IA real; uma variável esquecida no terminal não muda o modo.
    AI_MODE: anterior.AI_MODE || 'fake',
    OPENAI_API_KEY: anterior.OPENAI_API_KEY || '',
    UPLOAD_DIR: pastaAnexos,
    PORT: portas.api,
    WEB_ORIGIN: `http://localhost:${portas.web}`,
    TRIAGE_INTERVAL_MS: 2000,
  }
  const envWeb = { WEB_PORT: portas.web, VITE_API_URL: `http://localhost:${portas.api}` }
  escreverEnv(path.join(raiz, '.env'), { COMPOSE_PROJECT_NAME: projeto, DB_PORT: portas.banco })
  escreverEnv(arquivoApi, envApi)
  escreverEnv(path.join(web, '.env'), envWeb)
  // Variável do terminal venceria o .env, então os valores desta cópia vão também no ambiente dos processos.
  const comTexto = (valores) => Object.fromEntries(Object.entries(valores).map(([k, v]) => [k, String(v)]))
  const base = { ...process.env, NODE_ENV: 'development' }
  return { banco, envApi: { ...base, ...comTexto(envApi) }, envWeb: { ...base, ...comTexto(envWeb) } }
}

const bancoNoAr = async () => (await compose('ps', '-q', '--status', 'running', 'db')).trim() !== ''

async function subirBanco(portasAnteriores) {
  const evitar = new Set()
  let portas = portasAnteriores
  for (let tentativa = 1; ; tentativa++) {
    const servem = portas && (await portaLivre(portas.api)) && (await portaLivre(portas.web)) && ((await bancoNoAr()) || (await portaLivre(portas.banco)))
    if (!servem) portas = await escolherPortas(evitar)
    const configuracao = configurar(portas)
    try {
      await compose('up', '-d', '--wait', 'db')
      return { portas, ...configuracao }
    } catch (err) {
      // O Docker pode enxergar uma porta ocupada que o Node não vê.
      if (tentativa === 5 || !/port is already allocated|address already in use|ports are not available/i.test(err.saida ?? '')) throw err
      evitar.add(portas.api)
      portas = undefined
    }
  }
}

const lerLog = (nome) => fs.readFileSync(path.join(pastaLogs, `${nome}.log`), 'utf8')
const responde = async (url) => {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(2000) })).ok
  } catch {
    return false
  }
}

async function esperarNoAr(nome, pid, pronto) {
  const limite = Date.now() + 60_000
  while (Date.now() < limite) {
    // Com EADDRINUSE quem responde na porta é outro programa, e o tsx continua vivo esperando mudança de arquivo.
    if (!grupoDestaCopia(pid) || lerLog(nome).includes('EADDRINUSE')) break
    if (await pronto()) return
    await esperar(200)
  }
  throw new ErroDeAmbiente(`${nome} não ficou no ar. Últimas linhas de var/logs/${nome}.log:\n${lerLog(nome).trim().split('\n').slice(-20).join('\n')}`)
}

await terminar(() =>
  comTrava(async () => {
    console.log(`Subindo o Balcão em ${raiz}`)
    await conferirMaquina()

    const anterior = lerEstado()
    const parados = await pararProcessos(anterior?.processos)
    if (parados.length) passo(`reiniciando ${parados.join(', ')}`)
    await Promise.all([instalar(raiz), instalar(api), instalar(web)])

    await ativarHook()

    passo('banco')
    const { portas, banco, envApi, envWeb } = await subirBanco(anterior?.portas)
    const processos = {}
    gravarEstado({ portas, processos })
    fs.mkdirSync(pastaAnexos, { recursive: true })
    fs.mkdirSync(pastaLogs, { recursive: true })

    passo('migrations e seed')
    const tsx = path.join(api, 'node_modules/tsx/dist/cli.mjs')
    const prisma = path.join(api, 'node_modules/prisma/build/index.js')
    await executar(process.execPath, [prisma, 'generate'], { cwd: api, env: envApi })
    await executar(process.execPath, [prisma, 'migrate', 'deploy'], { cwd: api, env: envApi })
    await executar(process.execPath, [tsx, 'prisma/seed.ts'], { cwd: api, env: envApi })

    passo('API, worker e front')
    const assistir = (entrada) => [tsx, 'watch', '--clear-screen=false', path.join(api, entrada)]
    const servicos = {
      api: () => iniciar('api', assistir('src/main.ts'), { cwd: api, env: envApi }),
      worker: () => iniciar('worker', assistir('src/jobs/triage-worker.ts'), { cwd: api, env: envApi }),
      web: () => iniciar('web', [path.join(web, 'node_modules/vite/bin/vite.js')], { cwd: web, env: envWeb }),
    }
    // Grava a cada processo: se a subida cair no meio, a derrubada ainda sabe o que encerrar.
    for (const [nome, subir] of Object.entries(servicos)) {
      processos[nome] = subir()
      gravarEstado({ portas, processos })
    }
    await Promise.all([
      esperarNoAr('api', processos.api, () => responde(`${envWeb.VITE_API_URL}/api/health`)),
      esperarNoAr('worker', processos.worker, async () => lerLog('worker').includes('worker de triagem rodando')),
      esperarNoAr('web', processos.web, () => responde(envApi.WEB_ORIGIN)),
    ])

    console.log(`
Balcão no ar:
  Front:  ${envApi.WEB_ORIGIN}
  API:    ${envWeb.VITE_API_URL}
  Banco:  ${banco}
  Anexos: ${pastaAnexos}
  Logs:   ${pastaLogs}
  IA:     ${envApi.AI_MODE}

Para derrubar esta cópia: node scripts/derrubar.mjs`)
  }),
)

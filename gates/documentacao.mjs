// P3: a documentação dos agentes não mente. Confere caminhos, comandos e hashes citados em AGENTS.md e docs/.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const MAXIMO_DE_LINHAS = 60
const PARTES_DO_HARNESS = /^(scripts|gates|\.githooks|docs)\/|^(AGENTS|CLAUDE|README)\.md$|(^|\/)(knip\.json|tsconfig[^/]*\.json|vite\.config\.ts|vitest[^/]*\.mts|docker-compose\.yml|\.gitignore)$/

// API_URL=<endereço> npm test: a variável na frente não faz parte do comando.
const VARIAVEIS = /^(?:[A-Z_]+=(?:<[^>]*>|\S*)\s+)+/

export function conferirDocumentacao(raiz, violar) {
  const git = (...args) => spawnSync('git', args, { cwd: raiz, encoding: 'utf8' })
  const existe = (caminho) => fs.existsSync(path.join(raiz, caminho))
  const ler = (caminho) => fs.readFileSync(path.join(raiz, caminho), 'utf8')
  // Arquivo gerado, como var/logs/, não está no Git: basta que o .gitignore o conheça.
  const gerado = (caminho) => git('check-ignore', '-q', '--', caminho).status === 0

  // onde guarda a pasta corrente: num bloco, o cd de uma linha vale para as seguintes.
  const problemaNoComando = (comando, onde = { pasta: '.' }) => {
    for (const parte of comando.split('&&').map((p) => p.trim())) {
      const [programa, ...args] = parte.replace(VARIAVEIS, '').split(/\s+/)
      const alvo = args.find((a) => !a.startsWith('-'))
      if (programa === 'cd') {
        onde.pasta = path.join(onde.pasta, alvo ?? '')
        if (!onde.pasta.startsWith('..') && !existe(onde.pasta)) return `a pasta ${onde.pasta} não existe`
      } else if (programa === 'node' || programa === 'bash') {
        if (!alvo || !existe(path.join(onde.pasta, alvo))) return `${alvo} não existe`
      } else if (programa === 'npm') {
        const script = args[0] === 'run' ? args[1] : args[0]
        if (['ci', 'install', 'uninstall'].includes(script)) continue
        const pacote = path.join(onde.pasta, 'package.json')
        if (!existe(pacote) || !JSON.parse(ler(pacote)).scripts?.[script]) return `não há script "${script}" em ${pacote}`
      } else if (!['git', 'docker'].includes(programa)) return `programa não previsto: ${programa}`
    }
    return null
  }

  const conferirCaminho = (texto) => {
    const limpo = texto.replace(/[#?].*$/, '').replace(/^\.\//, '')
    if (/[<>]/.test(limpo)) return null
    const semCuringa = limpo.includes('*') ? limpo.slice(0, limpo.indexOf('*')).replace(/[^/]*$/, '') : limpo
    return existe(semCuringa || '.') || gerado(semCuringa) ? null : `${texto} não existe`
  }

  if (!existe('AGENTS.md')) return violar('AGENTS.md', 'o arquivo não existe')
  const linhas = ler('AGENTS.md').trimEnd().split('\n').length
  if (linhas > MAXIMO_DE_LINHAS) violar('AGENTS.md', `${linhas} linhas; o máximo é ${MAXIMO_DE_LINHAS}`)
  if (!existe('CLAUDE.md') || !ler('CLAUDE.md').includes('@AGENTS.md')) violar('CLAUDE.md', 'precisa apontar para @AGENTS.md')

  const documentos = ['AGENTS.md', ...(existe('docs') ? fs.readdirSync(path.join(raiz, 'docs'), { recursive: true }) : []).map(String).filter((d) => d.endsWith('.md')).map((d) => `docs/${d}`)]
  for (const documento of documentos) {
    const texto = ler(documento)
    const semBlocos = texto.replace(/^```.*\n([\s\S]*?)^```$/gm, (_, bloco) => {
      const onde = { pasta: '.' }
      for (const linha of bloco.split('\n').map((l) => l.replace(/\s+#.*$/, '').trim()).filter(Boolean)) {
        const problema = problemaNoComando(linha, onde)
        if (problema) violar(documento, `comando "${linha}": ${problema}`)
      }
      return ''
    })
    for (const [, trecho] of semBlocos.matchAll(/`([^`\n]+)`/g)) {
      const comando = /^(node|npm|cd|bash|git|docker) /.test(trecho.replace(VARIAVEIS, ''))
      const caminho = !comando && !/[\s@(){}'"=]/.test(trecho) && (/^[\w.-]+\/[\w./*<>-]*$/.test(trecho) || /^[\w.-]+\.(md|ts|tsx|mjs|cjs|json|yml|sh)$/.test(trecho))
      const problema = comando ? problemaNoComando(trecho) : caminho ? conferirCaminho(trecho) : null
      if (problema) violar(documento, `${comando ? 'comando' : 'caminho'} "${trecho}": ${problema}`)
    }
    for (const [, link] of semBlocos.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|#)/.test(link)) continue
      const alvo = path.join(path.dirname(documento), link.replace(/#.*$/, ''))
      if (!existe(alvo)) violar(documento, `link quebrado: ${link}`)
    }
  }

  // Clone raso não tem o histórico para conferir.
  if (existe('docs/incidentes.md') && git('rev-parse', '--is-shallow-repository').stdout.trim() === 'false') {
    for (const [, hash] of ler('docs/incidentes.md').matchAll(/\b[Cc]ommit `([0-9a-f]{7,40})`/g)) {
      const { status, stdout } = git('show', '--format=', '--name-only', hash)
      if (status !== 0) violar('docs/incidentes.md', `o commit ${hash} não existe`)
      else if (!stdout.split('\n').some((arquivo) => PARTES_DO_HARNESS.test(arquivo))) violar('docs/incidentes.md', `o commit ${hash} não mexe no harness`)
    }
  }
}

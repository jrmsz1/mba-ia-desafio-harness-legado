// Cópia temporária do repositório, para rodar os gates sem tocar na pasta de trabalho.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const raiz = path.resolve(import.meta.dirname, '../..')
const git = (...args) => execFileSync('git', args, { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })

/** origem "indice" copia o que vai entrar no commit; "pasta" copia os arquivos como estão agora. */
export function criarRetrato(origem) {
  const pasta = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'balcao-retrato-')))
  if (origem === 'indice') {
    git('checkout-index', '--all', '--force', `--prefix=${pasta}/`)
  } else {
    for (const arquivo of git('ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean)) {
      if (!fs.existsSync(path.join(raiz, arquivo))) continue
      fs.mkdirSync(path.dirname(path.join(pasta, arquivo)), { recursive: true })
      fs.copyFileSync(path.join(raiz, arquivo), path.join(pasta, arquivo))
    }
  }
  for (const dono of ['.', 'api', 'web']) {
    const instalado = path.join(raiz, dono, 'node_modules')
    const destino = path.join(pasta, dono)
    if (fs.existsSync(instalado) && fs.existsSync(destino)) fs.symlinkSync(instalado, path.join(destino, 'node_modules'))
  }
  const env = { ...process.env, GIT_DIR: git('rev-parse', '--absolute-git-dir').trim(), GIT_WORK_TREE: pasta }
  return { pasta, env, apagar: () => fs.rmSync(pasta, { recursive: true, force: true }) }
}

// Chamado por .githooks/pre-commit: roda todos os gates sobre o que está no índice, não sobre a pasta de trabalho.
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { criarRetrato } from './lib/retrato.mjs'

const retrato = criarRetrato('indice')
try {
  const { status } = spawnSync(process.execPath, [path.join(retrato.pasta, 'scripts/gates.mjs')], {
    cwd: retrato.pasta,
    env: retrato.env,
    stdio: 'inherit',
  })
  if (status !== 0) console.error('\nCommit bloqueado pelos gates. Corrija, use git add e tente de novo.')
  process.exitCode = status ?? 1
} finally {
  retrato.apagar()
}

// Derruba o que a subida desta cópia iniciou. Os dados ficam, a não ser com --apagar-dados.
import fs from 'node:fs'
import {
  comTrava, compose, ErroDeAmbiente, gravarEstado, lerEstado, pararProcessos, pastaAnexos, raiz, terminar,
} from './lib/ambiente.mjs'

await terminar(() =>
  comTrava(async () => {
    const [opcao, ...resto] = process.argv.slice(2)
    if ((opcao && opcao !== '--apagar-dados') || resto.length) throw new ErroDeAmbiente('Uso: node scripts/derrubar.mjs [--apagar-dados]')

    const estado = lerEstado()
    const parados = await pararProcessos(estado?.processos)
    await compose('down', '--remove-orphans', ...(opcao ? ['--volumes'] : []))
    if (opcao) fs.rmSync(pastaAnexos, { recursive: true, force: true })
    if (estado) gravarEstado({ portas: estado.portas, processos: {} })

    console.log(`Balcão derrubado em ${raiz}`)
    console.log(`  Processos encerrados: ${parados.join(', ') || 'nenhum estava no ar'}`)
    console.log(`  Banco e anexos: ${opcao ? 'apagados' : 'preservados para a próxima subida'}`)
  }),
)

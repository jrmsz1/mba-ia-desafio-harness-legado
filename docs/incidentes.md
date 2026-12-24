# Registro de incidentes

Erros reais de agentes neste repositório e a mudança no harness que impede a repetição. Entrada nova no fim, com o commit da mudança. A P3 confere se cada commit citado existe e mexe no harness.

## 1. Configuração que quebrava só de ser importada

- **Data e agente:** 2026-12-24, Claude Code.
- **O que aconteceu:** ao tirar a porta fixa do front, o agente fez `web/vite.config.ts` lançar erro quando `WEB_PORT` faltava. O front subia, mas o knip também importa esse arquivo, a partir da raiz, onde o `web/.env` não era encontrado. A verificação de código sem uso do front parou de funcionar.
- **Mudança:** `scripts/gates.mjs` trata ferramenta que quebra como reprovação, e foi assim que o erro apareceu (commit `e82f1df`). A configuração passou a procurar o `.env` na própria pasta e só reclama ao subir o servidor (commit `4ac8991`).

## 2. Confiança no silêncio de uma ferramenta

- **Data e agente:** 2026-12-24, Claude Code.
- **O que aconteceu:** o agente considerou a G10 pronta porque o kit do enunciado passou. Ao plantar outras dependências, os gates aprovaram um `@types/node` sem uso no front: o knip nunca acusa esse pacote.
- **Mudança:** `scripts/gates.mjs` confere esse caso por conta própria (commit `2458db1`). A forma que escapou está em `gates/variantes.mjs`, que o autoteste planta (commit `0048cfc`).

## 3. Correção declarada sem ser testada

- **Data e agente:** 2026-12-24, Claude Code.
- **O que aconteceu:** a mensagem do commit 2458db1 diz que a G3 passou a citar o arquivo de um erro não tratado. Não passou: o agente procurou um texto que o reporter escolhido do Vitest não imprime e fez o commit antes de repetir o teste que tinha falhado.
- **Mudança:** a G3 lê também o reporter padrão (commit `2593501`). Testar os gates virou um comando só, `node scripts/testar-gates.mjs`, e passo obrigatório em `docs/harness.md` e no `AGENTS.md` (commit `0048cfc`).

## 4. Lockfile reescrito ao remover uma dependência

- **Data e agente:** 2026-12-24, Claude Code.
- **O que aconteceu:** para tirar o `lodash`, o agente rodou o `npm uninstall` com uma versão do npm diferente da que gerou o lockfile. Além da remoção, dezenas de marcas `peer` mudaram em `api/package-lock.json`. Nada quebrou, mas o diff misturou ruído com a mudança.
- **Mudança:** a subida instala com `npm ci`, que não toca no lockfile (commit `83c07a8`), e o `AGENTS.md` manda conferir o diff do lockfile ao trocar dependência (commit `0048cfc`).

## 5. Derrubada que dependia de um arquivo apagável

- **Data e agente:** 2026-12-24, Claude Code. Encontrado numa avaliação do próprio trabalho.
- **O que aconteceu:** os scripts guardavam os PIDs só em `var/estado.json`. Com o ambiente no ar, um `git clean -fdx` apagava o arquivo, a derrubada dizia que nada estava rodando e a subida seguinte ligava um segundo worker ao lado do antigo.
- **Mudança:** cada processo leva na linha de comando a marca da cópia que o iniciou, e os scripts procuram a marca no sistema, não num arquivo (commit `1664904`). `node scripts/testar-ambiente.mjs` repete a situação (commit `997760a`).

## 6. Comando que só funcionava no Linux

- **Data e agente:** 2026-12-24, Claude Code. Encontrado por outro agente, em outra worktree.
- **O que aconteceu:** o agente pediu duas colunas ao `ps` numa opção só. O Linux aceita, mas os sistemas da família BSD, como o macOS, leem o resto como título e devolvem uma coluna. Nesse caso a subida terminaria com erro e a derrubada não acharia nada. O agente tinha anotado que o macOS não fora testado, mas não procurou o que poderia falhar lá.
- **Mudança:** uma opção por coluna, com o motivo ao lado do código em `scripts/lib/ambiente.mjs` (commit `1664904`). `node scripts/testar-ambiente.mjs` roda uma das cópias com um `ps` que imita o da família BSD (commit `997760a`). Num Mac de verdade, ainda não foi conferido.

## 7. Regra aprovada por outra regra

- **Data e agente:** 2026-12-24, Claude Code. Encontrado numa avaliação do próprio trabalho.
- **O que aconteceu:** `createRequire`, `import.meta.glob` e `getBuiltinModule` passavam pela G4, pela G5 e pela G8. Os testes reprovavam mesmo assim, porque o arquivo plantado não era usado e caía na G10. Num arquivo em uso, os gates ficariam verdes.
- **Mudança:** `gates/regra-carregamento.mjs` e `gates/regra-env.mjs` cobrem esses casos, e as formas entraram em `gates/variantes.mjs`, onde cada uma precisa reprovar pela regra certa (commit `d1cfce1`).

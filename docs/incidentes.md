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

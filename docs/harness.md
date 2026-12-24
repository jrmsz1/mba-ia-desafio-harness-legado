# Harness do Balcão

## Isolamento entre cópias

O caminho da pasta identifica a cópia. `scripts/lib/ambiente.mjs` tira dele:

- **o projeto do Docker Compose**, `balcao-<pasta>-<hash>`, com um Postgres e um volume por cópia;
- **o ponto de partida das portas**, um bloco de três livres a partir da 20000: API, front e banco. O bloco escolhido fica em `var/estado.json` e se repete nas próximas subidas, a não ser que outro programa tome uma das portas.

A subida gera `.env`, `api/.env` e `web/.env` e também passa os valores no ambiente dos processos, porque uma variável exportada no terminal venceria o arquivo. Para usar a IA real, troque `AI_MODE` e `OPENAI_API_KEY` em `api/.env`: são os dois valores que a subida preserva.

API, worker e front rodam em grupos de processo próprios, com `--balcao-subida=<projeto>:<serviço>` no fim da linha de comando. É por essa marca que a subida e a derrubada acham o que encerrar, mesmo sem a pasta `var/` (um `git clean -fdx` a apaga). O que não tem a marca desta cópia fica no ar, como um front que alguém abriu à mão.

`node scripts/testar-ambiente.mjs` confere tudo isso em duas cópias temporárias, uma delas com um `ps` que se comporta como o do macOS. Rode depois de mexer em `scripts/subir.mjs`, `scripts/derrubar.mjs` ou `scripts/lib/ambiente.mjs`.

Derrube a cópia antes de apagar a pasta dela. Depois de apagada, os processos e o banco continuam no ar.

## Gates

`scripts/gates.mjs` roda tudo em paralelo e termina com uma linha `<regra> <arquivo>` por violação. Ferramenta que quebra conta como reprovação.

| Regra | Ferramenta | Onde |
|---|---|---|
| G1 | TypeScript | `api/tsconfig.json`, `api/tsconfig.config.json`, `web/tsconfig.json` |
| G2 | ESLint, com `noInlineConfig` | `gates/eslint.config.mjs` |
| G3 | Vitest, sem `.env` | `api/vitest.config.mts` |
| G4, G6, G7, G8, G9, P2 | dependency-cruiser | `gates/dependencias.cjs` |
| G4, G5, G6, G7, G8, P2, por `createRequire` ou `import.meta.glob` | regra de ESLint do projeto | `gates/regra-carregamento.mjs` |
| G5 | regra de ESLint do projeto | `gates/regra-env.mjs` |
| G10 | knip | `api/knip.json`, `web/knip.json` |
| P1 | regra de ESLint do projeto | `gates/regra-endereco.mjs` |
| P3 | script do projeto | `gates/documentacao.mjs` |

O dependency-cruiser não segue `createRequire` nem `import.meta.glob`. A regra de carregamento lê esses casos e aplica a mesma tabela de `gates/dependencias.cjs`: camada nova entra só lá. Se o que é carregado não está em texto fixo na própria chamada, o arquivo reprova pela primeira regra da tabela que vale para ele (G4 em `api/src/http/`, G6 em `api/src/services/`, G8 em `web/`), porque não há como provar que respeita a camada. `process.getBuiltinModule` segue a mesma política, sempre como G5.

Três ajustes que não se deve desfazer:

- `tsPreCompilationDeps`: sem ele, o dependency-cruiser ignora imports só de tipo, e G6 e G8 deixam passar.
- `includeEntryExports` e as entradas declaradas uma a uma: com o padrão do knip, um arquivo chamado index sem uso em `api/src/` passa.
- `no-warning-comments`: o knip pula exports marcados como públicos em comentário, então a marca reprova como G10.

## Hook de commit

`.githooks/pre-commit` chama `scripts/gates-do-commit.mjs`, que copia o índice do Git para uma pasta temporária e roda os gates lá. O que conta é o que vai entrar no commit, não o que está aberto no editor. A subida ativa o hook com `core.hooksPath`.

## Criar ou mudar uma regra

1. Escreva a regra em `gates/` e dê a ela um ID e uma dica de correção em `scripts/gates.mjs`.
2. Acrescente um exemplo de violação em `gates/exemplos/`, no formato de patch que cria um arquivo novo. O nome começa pelo ID.
3. Rode `node scripts/testar-gates.mjs`. Ele planta os exemplos e as formas de `gates/variantes.mjs` em cópias temporárias e avisa se alguma escapar. Também planta `gates/legitimas.mjs`, código correto que não pode reprovar: acrescente ali o que a regra nova deve deixar passar.
4. Rode também o kit do enunciado, com o `git status` limpo: `bash kit-gates/verificar.sh . "node scripts/gates.mjs"`.

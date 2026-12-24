# Balcão

Central de chamados. Clientes abrem chamados, uma IA faz a triagem (categoria e prioridade) em segundo plano, atendentes assumem, respondem e resolvem, e o admin acompanha as estatísticas.

- `api/`: API em Express + Prisma e o worker de triagem.
- `web/`: front em React + Vite.
- `blackbox/`: testes caixa-preta da API.
- `scripts/` e `gates/`: o harness, que sobe o ambiente e confere o código.

O enunciado do desafio está em [ENUNCIADO.md](ENUNCIADO.md).

## Como rodar

**Pré-requisitos:** Linux ou macOS (no Windows, WSL), Git, Node.js 22 ou superior e Docker com `docker compose`.

Todos os comandos rodam na raiz do repositório.

| Para | Comando |
|---|---|
| Subir | `node scripts/subir.mjs` |
| Derrubar, mantendo os dados | `node scripts/derrubar.mjs` |
| Derrubar e apagar banco e anexos | `node scripts/derrubar.mjs --apagar-dados` |
| Rodar os gates | `node scripts/gates.mjs` |

A subida instala as dependências, cria o banco, aplica as migrations, carrega a seed, deixa API, worker e front no ar e ativa o hook de commit. No fim, informa os dados desta cópia (os números mudam de uma cópia para outra):

```
Balcão no ar:
  Front:  http://localhost:25734
  API:    http://localhost:25733
  Banco:  postgresql://balcao:balcao@localhost:25735/balcao
  Anexos: /home/voce/balcao/var/anexos
  Logs:   /home/voce/balcao/var/logs
  IA:     fake
```

Pode rodar a subida de novo sem derrubar: ela reinicia os processos, mantém as portas e os dados e não duplica a seed.

### Duas cópias ao mesmo tempo

```bash
git worktree add ../balcao-b
cd ../balcao-b
node scripts/subir.mjs
```

Derrube a cópia antes de apagar a pasta dela. Se a pasta sumir primeiro, os processos e o banco continuam no ar.

### Testes

Unitários, sem banco: `cd api && npm test`.

Caixa-preta, com o ambiente no ar e o endereço da API informado pela subida:

```bash
cd blackbox && npm ci
API_URL=http://localhost:25733 npm test
```

Integração, num banco separado que precisa ser criado uma vez:

```bash
docker compose exec db createdb -U balcao balcao_test
cd api
DATABASE_URL=$(node --env-file=.env -p process.env.DATABASE_URL_TEST) npx prisma migrate deploy
npm run test:integration
```

### IA

O padrão é o modo fake, que classifica por palavras-chave e não precisa de chave. Para usar a OpenAI, troque `AI_MODE=openai` e `OPENAI_API_KEY` em `api/.env` e rode a subida de novo.

## Contas da seed

| Papel | E-mail | Senha |
|---|---|---|
| admin | `admin@balcao.dev` | `Admin@123` |
| atendente | `agente@balcao.dev` | `Agente@123` |
| cliente | `cliente@balcao.dev` | `Cliente@123` |

## Gates

`node scripts/gates.mjs` roda todas as verificações, mesmo que uma falhe, e termina com uma linha `<regra> <arquivo>` por violação. O hook de commit roda as mesmas verificações sobre o que está no índice do Git.

| Regra | O que barra | Ferramenta |
|---|---|---|
| G1 | Erro de tipo em `api/` e `web/` | TypeScript |
| G2 | Erro ou aviso de lint, variável ou import sem uso, `any`, comentário de supressão | ESLint |
| G3 | Teste unitário da API que falha | Vitest |
| G4 | `api/src/http/` importar Prisma ou repositório | dependency-cruiser |
| G5 | Ler variável de ambiente fora de `config/` | regra própria de ESLint |
| G6 | `api/src/services/` importar express, multer ou `http/` | dependency-cruiser |
| G7 | `openai` fora de `api/src/integrations/` | dependency-cruiser |
| G8 | `web/` importar de `api/` | dependency-cruiser |
| G9 | Import circular | dependency-cruiser |
| G10 | Arquivo, export ou dependência sem uso | knip |
| P1 | Endereço ou caminho de máquina fixo fora de `config/` | regra própria de ESLint |
| P2 | `@prisma/client` fora de `api/src/repositories/` | dependency-cruiser |
| P3 | `AGENTS.md` e `docs/` citarem comando, caminho ou commit que não existe | script próprio |

### Por que as regras próprias

- **P1, endereço fixo.** O front tinha `localhost:4000` em três arquivos, o CORS só aceitava a porta 5173 e os anexos iam para uma pasta única em `/tmp`. Era o que impedia duas cópias, e um valor desses volta fácil num ajuste rápido.
- **P2, Prisma num lugar só.** O worker abria uma conexão própria e gravava no banco sem passar pelo repositório, fora do alcance da G4, que só olha para `http/`.
- **P3, documentação conferida.** O `CLAUDE.md` antigo mandava rodar `npm run migrate`, que não existia, e descrevia pastas inventadas. Instrução errada para agente é defeito, então reprova como defeito.

### Como aplicar os exemplos de violação

Cada exemplo é um patch em `gates/exemplos/` que cria um arquivo. Aplique, veja os gates falharem e desfaça:

```bash
git apply gates/exemplos/P1-endereco-fixo.patch
node scripts/gates.mjs     # termina com: P1 web/src/api/exemplo-p1.ts
git apply -R gates/exemplos/P1-endereco-fixo.patch
```

Os outros são `P2-prisma-fora-do-repositorio.patch` e `P2-prisma-por-createrequire.patch`, que acusam P2 no arquivo que criam em `api/src/jobs/`, e `P3-documento-que-mente.patch`, que acusa `P3 docs/exemplo-p3.md`.

`node scripts/testar-gates.mjs` faz isso com todos os exemplos e com 161 outras formas de violar G1 a G10, em cópias temporárias, sem tocar na sua pasta. Ele confere também que código legítimo não é acusado. `node scripts/testar-ambiente.mjs` testa a subida e a derrubada com duas cópias temporárias. O kit do enunciado roda com `bash kit-gates/verificar.sh . "node scripts/gates.mjs"`.

## Decisões

### Como as cópias foram isoladas

O caminho da pasta identifica a cópia. Dele saem o nome do projeto no Docker Compose, com um Postgres por cópia, e o ponto de partida para achar três portas livres. Anexos, logs e estado ficam em `var/`, dentro da própria cópia e fora do Git. A subida gera os arquivos `.env` e passa os mesmos valores aos processos, para que uma variável esquecida no terminal não mude nada.

Um Postgres por cópia custa um pouco mais de memória que uma base por cópia no mesmo servidor. Em troca, derrubar uma cópia nunca afeta outra e não há um banco compartilhado para alguém administrar.

Os scripts são em Node, sem dependências, porque é o que a máquina já precisa ter.

### Como as violações foram corrigidas

Os gates foram escritos primeiro e apontaram 50 violações. A correção seguiu a lista:

- **Serviços sem HTTP (G6):** lançam `DomainError` com um código, e `api/src/http/errors.ts` traduz o código para o status.
- **Rotas sem banco (G4):** recebem os serviços prontos. `api/src/composition.ts` é o único arquivo que liga serviço a repositório, e o worker parte dele também.
- **Ambiente num lugar só (G5):** quem precisa de um valor o recebe pelo construtor. Por isso os unitários rodam sem `.env`.
- **IA (G7):** a rota de sugestão tinha uma cópia do cliente da OpenAI. Ficou só o de `api/src/integrations/`, com o texto de prompt que a rota usava.
- **Front independente (G8):** declara os tipos do que a API responde.
- **Ciclo (G9):** a função que os dois serviços usavam foi para `domain/`.
- **Sem uso (G10):** saíram `lodash`, `axios`, o cálculo de SLA antigo e exports que ninguém importava.

As respostas da API foram comparadas com as do código original em 107 requisições, incluindo entradas inválidas que a caixa-preta não cobre, e não mudaram.

### O que mudou na documentação para agentes

O `CLAUDE.md` tinha 114 linhas, com comando e pastas que não existiam, e regras que ensinavam o erro, como usar `any` para não travar a entrega. Agora ele só aponta para o [AGENTS.md](AGENTS.md), que é um índice de até 60 linhas. O detalhe está em [docs/harness.md](docs/harness.md). O que um gate confere não precisa de parágrafo: a própria saída diz como corrigir.

## Registro de incidentes

Os erros dos agentes neste trabalho e a mudança que cada um causou no harness: [docs/incidentes.md](docs/incidentes.md).

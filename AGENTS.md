# Balcão

Central de chamados: API (Express, Prisma, Postgres), worker de triagem e front (React, Vite). Responda em português.

## Comandos

Rode da raiz do repositório.

| Para | Comando |
|---|---|
| Subir tudo, ou reiniciar e aplicar migrations novas | `node scripts/subir.mjs` |
| Derrubar esta cópia, mantendo os dados | `node scripts/derrubar.mjs` |
| Derrubar e apagar banco e anexos | `node scripts/derrubar.mjs --apagar-dados` |
| Rodar todos os gates (cerca de 2 s) | `node scripts/gates.mjs` |
| Testar os próprios gates, depois de mexer em `gates/` | `node scripts/testar-gates.mjs` |
| Testar a subida e a derrubada, depois de mexer nelas (cerca de 1 min) | `node scripts/testar-ambiente.mjs` |

A subida informa os endereços desta cópia. Cada worktree tem portas, banco, anexos e worker próprios: não fixe porta nem encerre processo que não é seu. API, worker e front recarregam ao salvar; os logs ficam em `var/logs/`.

## Contas da seed

| Papel | E-mail | Senha |
|---|---|---|
| admin | admin@balcao.dev | Admin@123 |
| atendente | agente@balcao.dev | Agente@123 |
| cliente | cliente@balcao.dev | Cliente@123 |

## Regras de camada

- `api/src/http/`: rotas e status HTTP. Chama serviços; nunca repositório nem Prisma.
- `api/src/services/`: regras de negócio. Não conhece Express; lança `DomainError`, de `api/src/domain/errors.ts`.
- `api/src/repositories/`: único lugar com Prisma.
- `api/src/integrations/`: único lugar com o pacote `openai`.
- `api/src/composition.ts`: liga serviços a repositórios, para a API e para o worker.
- `api/src/config/` e `web/src/config/`: único lugar que lê variável de ambiente ou tem endereço.
- `web/`: não importa nada de `api/`. Os tipos do que a API responde ficam em `web/src/api/`.

## Antes de terminar

1. `node scripts/gates.mjs` passa. A saída diz como corrigir cada regra. Suprimir em comentário não funciona.
2. Mudou a API ou o worker? A caixa-preta passa, com o ambiente no ar. Troque `<API>` pelo endereço que a subida informou:

```bash
cd blackbox && npm ci
API_URL=<API> npm test
```

O hook de commit roda os mesmos gates sobre o que está no índice. Em `AGENTS.md` e `docs/`, escreva caminhos e comandos completos, a partir da raiz: a P3 confere cada um. Para trocar dependência, use a versão do npm que veio com o Node e confira o diff do lockfile.

## Onde está o detalhe

- [docs/harness.md](docs/harness.md): isolamento entre cópias, ferramenta de cada gate e como criar uma regra.
- [docs/incidentes.md](docs/incidentes.md): erros de agentes e a mudança que impede cada um. Errou? Corrija o harness e registre lá.

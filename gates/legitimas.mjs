// Código que respeita as regras e não pode reprovar. Usado por scripts/testar-gates.mjs.
// Os arquivos são plantados sem ninguém que os importe, então a G10 é a única regra esperada neles.
export const legitimas = {
  'api/src/config/legitima-env.ts': "export const porta = process.env.PORT\nexport const base = 'http://localhost:4000'\n",
  'api/src/http/legitima-rota.ts': "import { Router, type Request } from 'express'\nimport multer from 'multer'\nimport type { TicketService } from '../services/ticket-service'\n\nexport const rota = (tickets: TicketService) => [Router(), multer(), tickets, (req: Request) => req.url]\n",
  'api/src/http/legitima-require.ts': "import { createRequire } from 'node:module'\n\nconst carregar = createRequire(__filename)\nexport const cors: unknown = carregar('cors')\nexport const caminho = carregar.resolve('express')\n",
  'api/src/services/legitima-servico.ts': "import type { UserRepository } from '../repositories/user-repository'\nimport type { AiClient } from '../integrations/ai-client'\nimport { DomainError } from '../domain/errors'\n\nexport const usar = (users: UserRepository, ai: AiClient) => [users, ai, new DomainError('not_found', 'x')]\n",
  'api/src/services/legitima-expresso.ts': "// Nome parecido com o de um pacote proibido não é o pacote.\nimport { formatTicketRef } from '../domain/ticket'\n\nexport const expresso = (id: string) => formatTicketRef({ id, title: 'express' })\n",
  'api/src/repositories/legitima-prisma.ts': "import type { Prisma } from '@prisma/client'\nimport { prisma } from './prisma'\n\nexport const contar = (where: Prisma.TicketWhereInput) => prisma.ticket.count({ where })\n",
  'api/src/integrations/legitima-ia.ts': "import type OpenAI from 'openai'\n\nexport const modelos = (cliente: OpenAI) => cliente.models.list()\n",
  'api/src/utils/legitima-processo.ts': "import { platform } from 'node:process'\n\nexport const agora = () => [process.cwd(), process.pid, process.uptime(), platform]\nexport const fs = process.getBuiltinModule('node:fs')\nexport const pronto = typeof process !== 'undefined'\n",
  'api/src/utils/legitima-erro.ts': "export function tentar(acao: () => void, _nome: string) {\n  try {\n    acao()\n  } catch {\n    return 'https://balcao.dev/ajuda'\n  }\n}\n",
  'api/src/services/legitima.test.ts': "import { expect, it } from 'vitest'\n\nit('passa', async () => {\n  await expect(Promise.reject(new Error('x'))).rejects.toThrow('x')\n})\n",
  'web/src/config/legitima-env.ts': "export const modo = import.meta.env.MODE\n",
  'web/src/api/legitima-tipos.ts': "import { API_URL } from '../config/env'\n\nexport const rota = `${API_URL}/api/tickets`\n",
  'web/src/pages/legitima-glob.tsx': "const paginas = import.meta.glob('./*.tsx')\nconst telas = import.meta.glob(['../components/**/*.tsx', '!**/Layout.tsx'], { eager: true })\n\nexport const Total = () => <p>{Object.keys({ ...paginas, ...telas }).length}</p>\n",
  'web/src/utils/legitima-meta.ts': "export const daqui = import.meta.url\nexport const recarga = import.meta.hot\n",
}

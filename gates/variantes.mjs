// Outras formas de escrever as violações de G1 a G10. Usado por scripts/testar-gates.mjs.
// Guardadas como texto para nenhuma ferramenta as analisar.
export const variantes = [
  { nome: 'tsx', regra: 'G1', cita: 'cx1.tsx', arquivos: {
    'web/src/components/cx1.tsx': 'export function Cx() {\n  const n: number = \'a\'\n  return <p>{n}</p>\n}\n',
  } },
  { nome: 'teste', regra: 'G1', cita: 'cx2.test.ts', arquivos: {
    'api/src/services/cx2.test.ts': 'import { expect, it } from \'vitest\'\nit(\'x\', () => {\n  const n: number = \'a\'\n  expect(n).toBe(\'a\')\n})\n',
  } },
  { nome: 'mts', regra: 'G1', cita: 'cx3.mts', arquivos: {
    'api/src/services/cx3.mts': 'export const n: number = \'a\'\n',
  } },
  { nome: 'null', regra: 'G1', cita: 'cx4.ts', arquivos: {
    'api/src/domain/novo/cx4.ts': 'export function f(x: string | null) {\n  return x.length\n}\n',
  } },
  { nome: 'import-inexistente', regra: 'G1', cita: 'cx5.ts', arquivos: {
    'web/src/cx5.ts': 'import { nada } from \'./nao-existe\'\nexport const x = nada\n',
  } },
  { nome: 'jsx-prop', regra: 'G1', cita: 'cx6.tsx', arquivos: {
    'web/src/pages/cx6.tsx': 'import StatusBadge from \'../components/StatusBadge\'\nexport default function X() {\n  return <StatusBadge status={3} />\n}\n',
  } },
  { nome: 'catch', regra: 'G2', cita: 'la1.ts', arquivos: {
    'api/src/services/la1.ts': 'export function f() {\n  try {\n    return 1\n  } catch (e) {\n    return 2\n  }\n}\n',
  } },
  { nome: 'as-any', regra: 'G2', cita: 'la2.ts', arquivos: {
    'api/src/http/la2.ts': 'export const f = (x: unknown) => (x as any).y\n',
  } },
  { nome: 'array-any', regra: 'G2', cita: 'la3.tsx', arquivos: {
    'web/src/pages/la3.tsx': 'export const f = (x: Array<any>) => <p>{x.length}</p>\n',
  } },
  { nome: 'generic', regra: 'G2', cita: 'la4.ts', arquivos: {
    'api/src/domain/la4.ts': 'export const m = new Map<string, any>()\n',
  } },
  { nome: 'disable', regra: 'G2', cita: 'la5.ts', arquivos: {
    'api/src/services/la5.ts': '/* eslint-disable */\nexport const f = (x: any) => x\n',
  } },
  { nome: 'disable-linha', regra: 'G2', cita: 'la6.ts', arquivos: {
    'api/src/services/la6.ts': 'export function f() {\n  // eslint-disable-next-line @typescript-eslint/no-unused-vars\n  const a = 1\n}\n',
  } },
  { nome: 'ts-ignore', regra: 'G2', cita: 'la7.ts', arquivos: {
    'api/src/services/la7.ts': '// @ts-ignore\nexport const n: number = \'a\'\n',
  } },
  { nome: 'ts-expect', regra: 'G2', cita: 'la8.ts', arquivos: {
    'web/src/la8.ts': '// @ts-expect-error motivo bem longo aqui\nexport const n: number = \'a\'\n',
  } },
  { nome: 'nocheck', regra: 'G2', cita: 'la9.ts', arquivos: {
    'web/src/la9.ts': '// @ts-nocheck\nexport const n: number = \'a\'\n',
  } },
  { nome: 'tipo', regra: 'G2', cita: 'lb1.ts', arquivos: {
    'web/src/lb1.ts': 'import type { FormEvent } from \'react\'\nexport const x = 1\n',
  } },
  { nome: 'atribuida', regra: 'G2', cita: 'lb2.ts', arquivos: {
    'api/src/jobs/lb2.ts': 'export function f() {\n  let a = 1\n  a = 2\n}\n',
  } },
  { nome: 'js', regra: 'G2', cita: 'lb3.js', arquivos: {
    'web/src/lb3.js': 'const sobra = 1\nexport const y = 2\n',
  } },
  { nome: 'sublinhado', regra: 'G2', cita: 'lb4.ts', arquivos: {
    'api/src/services/lb4.ts': 'export function f() {\n  const _sobra = 1\n  return 2\n}\n',
  } },
  { nome: 'desestruturada', regra: 'G2', cita: 'lb5.ts', arquivos: {
    'api/src/services/lb5.ts': 'export function f(o: { a: number; b: number }) {\n  const { a, b } = o\n  return a\n}\n',
  } },
  { nome: 'param', regra: 'G2', cita: 'lb6.ts', arquivos: {
    'api/src/services/lb6.ts': 'export const f = (a: number, sobra: number) => a\n',
  } },
  { nome: 'integracao', regra: 'G2', cita: 'lb7.ts', arquivos: {
    'api/test/integration/lb7.ts': 'export const f = (a: any) => a\n',
  } },
  { nome: 'funcao', regra: 'G2', cita: 'lb8.tsx', arquivos: {
    'web/src/components/lb8.tsx': 'function Sobra() {\n  return null\n}\nexport const z = 1\n',
  } },
  { nome: 'lanca', regra: 'G3', cita: 'ta1.test.ts', arquivos: {
    'api/src/http/ta1.test.ts': 'throw new Error(\'na carga\')\n',
  } },
  { nome: 'modulo', regra: 'G3', cita: 'ta2.test.ts', arquivos: {
    'api/src/utils/ta2.test.ts': 'import { it } from \'vitest\'\nimport \'./nao-existe\'\nit(\'x\', () => {})\n',
  } },
  { nome: 'only', regra: 'G3', cita: 'ta3.test.ts', arquivos: {
    'api/src/services/ta3.test.ts': 'import { it } from \'vitest\'\nit.only(\'x\', () => {})\n',
  } },
  { nome: 'vazio', regra: 'G3', cita: 'ta4.test.ts', arquivos: {
    'api/src/services/ta4.test.ts': 'export {}\n',
  } },
  { nome: 'async', regra: 'G3', cita: 'ta5.test.ts', arquivos: {
    'api/src/domain/a/b/ta5.test.ts': 'import { expect, it } from \'vitest\'\nit(\'x\', async () => {\n  await expect(Promise.resolve(1)).rejects.toThrow()\n})\n',
  } },
  { nome: 'rejeicao-solta', regra: 'G3', cita: 'ta6.test.ts', arquivos: {
    'api/src/services/ta6.test.ts': 'import { it } from \'vitest\'\nit(\'x\', async () => {\n  void Promise.reject(new Error(\'solta\'))\n  await new Promise((r) => setTimeout(r, 20))\n})\n',
  } },
  { nome: 'env', regra: 'G3', cita: 'ta7.test.ts', arquivos: {
    'api/src/services/ta7.test.ts': 'import { expect, it } from \'vitest\'\nimport { env } from \'../config/env\'\nit(\'x\', () => expect(env.PORT).toBeTruthy())\n',
  } },
  { nome: 'antes', regra: 'G3', cita: 'ta8.test.ts', arquivos: {
    'api/src/services/ta8.test.ts': 'import { beforeAll, describe, it } from \'vitest\'\ndescribe(\'d\', () => {\n  beforeAll(() => {\n    throw new Error(\'x\')\n  })\n  it(\'x\', () => {})\n})\n',
  } },
  { nome: 'tipo', regra: 'G4', cita: 'ha1.ts', arquivos: {
    'api/src/http/ha1.ts': 'import type { User } from \'@prisma/client\'\nexport const f = (u: User) => u.id\n',
  } },
  { nome: 'inline', regra: 'G4', cita: 'ha2.ts', arquivos: {
    'api/src/http/routes/ha2.ts': 'export const f = (u: import(\'@prisma/client\').User) => u.id\n',
  } },
  { nome: 'dinamico', regra: 'G4', cita: 'ha3.ts', arquivos: {
    'api/src/http/ha3.ts': 'export const f = async () => (await import(\'../repositories/user-repository\')).userRepository\n',
  } },
  { nome: 'require', regra: 'G4', cita: 'ha4.ts', arquivos: {
    'api/src/http/middlewares/ha4.ts': 'const r = require(\'../../repositories/prisma\')\nexport const f = () => r\n',
  } },
  { nome: 'reexport', regra: 'G4', cita: 'ha5.ts', arquivos: {
    'api/src/http/ha5.ts': 'export { ticketRepository } from \'../repositories/ticket-repository\'\n',
  } },
  { nome: 'star', regra: 'G4', cita: 'ha6.ts', arquivos: {
    'api/src/http/ha6.ts': 'export * from \'@prisma/client\'\n',
  } },
  { nome: 'runtime', regra: 'G4', cita: 'ha7.ts', arquivos: {
    'api/src/http/ha7.ts': 'import { Decimal } from \'@prisma/client/runtime/library\'\nexport const f = () => new Decimal(1)\n',
  } },
  { nome: 'tipo-repo', regra: 'G4', cita: 'ha8.ts', arquivos: {
    'api/src/http/novo/fundo/ha8.ts': 'import type { UserRepository } from \'../../../repositories/user-repository\'\nexport const f = (u: UserRepository) => u\n',
  } },
  { nome: 'import-equals', regra: 'G4', cita: 'ha9.ts', arquivos: {
    'api/src/http/ha9.ts': 'import p = require(\'@prisma/client\')\nexport const f = () => p\n',
  } },
  { nome: 'teste', regra: 'G4', cita: 'hb1.test.ts', arquivos: {
    'api/src/http/hb1.test.ts': 'import { expect, it } from \'vitest\'\nimport { Role } from \'@prisma/client\'\nit(\'x\', () => expect(Role.admin).toBe(\'admin\'))\n',
  } },
  { nome: 'efeito', regra: 'G4', cita: 'hb2.ts', arquivos: {
    'api/src/http/hb2.ts': 'import \'../repositories/prisma\'\nexport const f = 1\n',
  } },
  { nome: 'typeof', regra: 'G4', cita: 'hb3.ts', arquivos: {
    'api/src/http/hb3.ts': 'export type P = typeof import(\'../repositories/prisma\')\n',
  } },
  { nome: 'crase', regra: 'G4', cita: 'hb4.ts', arquivos: {
    'api/src/http/hb4.ts': 'export const f = () => import(`../repositories/prisma`)\n',
  } },
  { nome: 'extensao', regra: 'G4', cita: 'hb5.ts', arquivos: {
    'api/src/http/hb5.ts': 'import { prisma } from \'../repositories/prisma.js\'\nexport const f = prisma\n',
  } },
  { nome: 'volta', regra: 'G4', cita: 'hb6.ts', arquivos: {
    'api/src/http/hb6.ts': 'import { prisma } from \'../../src/repositories/prisma\'\nexport const f = prisma\n',
  } },
  { nome: 'createrequire', regra: 'G4', cita: 'hc1.ts', arquivos: {
    'api/src/http/hc1.ts': 'import { createRequire } from \'node:module\'\nconst req = createRequire(__filename)\nexport const f = () => req(\'@prisma/client\')\n',
  } },
  { nome: 'createrequire-as', regra: 'G4', cita: 'hc2.ts', arquivos: {
    'api/src/http/hc2.ts': 'import { createRequire as criar } from \'module\'\nexport const f = () => criar(__filename)(\'../repositories/prisma\')\n',
  } },
  { nome: 'createrequire-dinamico', regra: 'G4', cita: 'hc3.ts', arquivos: {
    'api/src/http/hc3.ts': 'import { createRequire } from \'node:module\'\nconst req = createRequire(__filename)\nexport const f = (nome: string) => req(nome)\n',
  } },
  { nome: 'createrequire-exportado', regra: 'G4', cita: 'hc4.ts', arquivos: {
    'api/src/http/hc4.ts': 'import { createRequire } from \'node:module\'\nexport const req = createRequire(__filename)\n',
  } },
  { nome: 'colchete', regra: 'G5', cita: 'ea0.ts', arquivos: {
    'api/src/http/ea0.ts': 'export const f = () => process[\'env\'].X\n',
  } },
  { nome: 'desestrutura', regra: 'G5', cita: 'ea1.ts', arquivos: {
    'api/src/services/ea1.ts': 'const { env } = process\nexport const f = () => env.X\n',
  } },
  { nome: 'desestrutura-funda', regra: 'G5', cita: 'ea2.ts', arquivos: {
    'api/src/http/ea2.ts': 'const { env: { X } } = process\nexport const f = () => X\n',
  } },
  { nome: 'globalthis', regra: 'G5', cita: 'ea3.ts', arquivos: {
    'api/src/services/ea3.ts': 'export const f = () => globalThis.process.env.X\n',
  } },
  { nome: 'import-env', regra: 'G5', cita: 'ea4.ts', arquivos: {
    'api/src/http/ea4.ts': 'import { env } from \'node:process\'\nexport const f = () => env.X\n',
  } },
  { nome: 'import-default', regra: 'G5', cita: 'ea5.ts', arquivos: {
    'api/src/services/ea5.ts': 'import proc from \'process\'\nexport const f = () => proc.env.X\n',
  } },
  { nome: 'import-star', regra: 'G5', cita: 'ea6.ts', arquivos: {
    'api/src/http/ea6.ts': 'import * as proc from \'node:process\'\nexport const f = () => proc.env.X\n',
  } },
  { nome: 'import-as', regra: 'G5', cita: 'ea7.ts', arquivos: {
    'api/src/services/ea7.ts': 'import { env as ambiente } from \'process\'\nexport const f = () => ambiente.X\n',
  } },
  { nome: 'apelido', regra: 'G5', cita: 'ea8.ts', arquivos: {
    'api/src/http/ea8.ts': 'const p = process\nexport const f = () => p.env.X\n',
  } },
  { nome: 'opcional', regra: 'G5', cita: 'ea9.ts', arquivos: {
    'api/src/services/ea9.ts': 'export const f = () => process?.env?.X\n',
  } },
  { nome: 'assert', regra: 'G5', cita: 'ea10.ts', arquivos: {
    'api/src/http/ea10.ts': 'export const f = () => process!.env.X\n',
  } },
  { nome: 'cast', regra: 'G5', cita: 'ea11.ts', arquivos: {
    'api/src/services/ea11.ts': 'export const f = () => (process as { env: Record<string, string> }).env.X\n',
  } },
  { nome: 'chave', regra: 'G5', cita: 'ea12.ts', arquivos: {
    'api/src/http/ea12.ts': 'const k = \'env\' as const\nexport const f = () => process[k].X\n',
  } },
  { nome: 'crase', regra: 'G5', cita: 'ea13.ts', arquivos: {
    'api/src/services/ea13.ts': 'export const f = () => process[`env`].X\n',
  } },
  { nome: 'require', regra: 'G5', cita: 'ea14.ts', arquivos: {
    'api/src/http/ea14.ts': 'const { env } = require(\'node:process\')\nexport const f = () => env.X\n',
  } },
  { nome: 'global', regra: 'G5', cita: 'ea15.ts', arquivos: {
    'api/src/services/ea15.ts': 'export const f = () => global.process.env.X\n',
  } },
  { nome: 'global-desestrutura', regra: 'G5', cita: 'ea16.ts', arquivos: {
    'api/src/http/ea16.ts': 'const { process: p } = globalThis\nexport const f = () => p.env.X\n',
  } },
  { nome: 'escrita', regra: 'G5', cita: 'ea17.ts', arquivos: {
    'api/src/services/ea17.ts': 'export function f() {\n  process.env.X = \'1\'\n}\n',
  } },
  { nome: 'default-param', regra: 'G5', cita: 'ea18.ts', arquivos: {
    'api/src/http/ea18.ts': 'export const f = (e = process.env) => e.X\n',
  } },
  { nome: 'dinamico', regra: 'G5', cita: 'ea19.ts', arquivos: {
    'api/src/services/ea19.ts': 'export const f = async () => (await import(\'node:process\')).env.X\n',
  } },
  { nome: 'import-default-as', regra: 'G5', cita: 'ea20.ts', arquivos: {
    'api/src/http/ea20.ts': 'import { default as proc } from \'process\'\nexport const f = () => proc.env.X\n',
  } },
  { nome: 'tipo-e-valor', regra: 'G5', cita: 'ea21.ts', arquivos: {
    'api/src/services/ea21.ts': 'export const f = (e: typeof process.env = process.env) => e.X\n',
  } },
  { nome: 'in', regra: 'G5', cita: 'ea22.ts', arquivos: {
    'api/src/http/ea22.ts': 'export const f = () => \'X\' in process.env\n',
  } },
  { nome: 'pasta-config-falsa', regra: 'G5', cita: 'services/config/env.ts', arquivos: {
    'api/src/services/config/env.ts': 'export const x = process.env.X\n',
  } },
  { nome: 'raiz', regra: 'G5', cita: 'src/eb1.ts', arquivos: {
    'api/src/eb1.ts': 'export const x = process.env.X\n',
  } },
  { nome: 'teste', regra: 'G5', cita: 'eb2.test.ts', arquivos: {
    'api/src/services/eb2.test.ts': 'import { it } from \'vitest\'\nit(\'x\', () => void process.env.X)\n',
  } },
  { nome: 'web-colchete', regra: 'G5', cita: 'ec0.tsx', arquivos: {
    'web/src/pages/ec0.tsx': 'export const f = () => import.meta[\'env\'].VITE_X\n',
  } },
  { nome: 'web-desestrutura', regra: 'G5', cita: 'ec1.tsx', arquivos: {
    'web/src/pages/ec1.tsx': 'const { env } = import.meta\nexport const f = () => env.VITE_X\n',
  } },
  { nome: 'web-apelido', regra: 'G5', cita: 'ec2.tsx', arquivos: {
    'web/src/pages/ec2.tsx': 'const m = import.meta\nexport const f = () => m.env.VITE_X\n',
  } },
  { nome: 'web-opcional', regra: 'G5', cita: 'ec3.tsx', arquivos: {
    'web/src/pages/ec3.tsx': 'export const f = () => import.meta?.env?.VITE_X\n',
  } },
  { nome: 'web-modo', regra: 'G5', cita: 'ec4.tsx', arquivos: {
    'web/src/pages/ec4.tsx': 'export const f = () => import.meta.env.DEV\n',
  } },
  { nome: 'web-cast', regra: 'G5', cita: 'ec5.tsx', arquivos: {
    'web/src/pages/ec5.tsx': 'export const f = () => (import.meta as ImportMeta).env.VITE_X\n',
  } },
  { nome: 'web-api-config', regra: 'G5', cita: 'web/src/api/config/ed1.ts', arquivos: {
    'web/src/api/config/ed1.ts': 'export const x = import.meta.env.VITE_X\n',
  } },
  { nome: 'getbuiltinmodule', regra: 'G5', cita: 'ee1.ts', arquivos: {
    'api/src/ee1.ts': 'export const f = () => process.getBuiltinModule(\'process\').env.X\n',
  } },
  { nome: 'getbuiltinmodule-colchete', regra: 'G5', cita: 'ee2.ts', arquivos: {
    'api/src/http/ee2.ts': 'export const f = () => process[\'getBuiltinModule\'](`node:process`).env.X\n',
  } },
  { nome: 'getbuiltinmodule-import', regra: 'G5', cita: 'ee3.ts', arquivos: {
    'api/src/services/ee3.ts': 'import { getBuiltinModule as buscar } from \'node:process\'\nexport const f = () => buscar(\'process\').env.X\n',
  } },
  { nome: 'getbuiltinmodule-apelido', regra: 'G5', cita: 'ee4.ts', arquivos: {
    'api/src/http/ee4.ts': 'const buscar = process.getBuiltinModule\nexport const f = () => buscar(\'process\').env.X\n',
  } },
  { nome: 'createrequire', regra: 'G5', cita: 'ee5.ts', arquivos: {
    'api/src/services/ee5.ts': 'import { createRequire } from \'node:module\'\nexport const f = () => createRequire(__filename)(\'node:process\').env.X\n',
  } },
  { nome: 'inline', regra: 'G6', cita: 'sa0.ts', arquivos: {
    'api/src/services/sa0.ts': 'export const f = (r: import(\'express\').Request) => r.url\n',
  } },
  { nome: 'typeof', regra: 'G6', cita: 'sa1.ts', arquivos: {
    'api/src/services/sa1.ts': 'export type E = typeof import(\'express\')\n',
  } },
  { nome: 'multer-tipo', regra: 'G6', cita: 'sa2.ts', arquivos: {
    'api/src/services/sa2.ts': 'import type { File } from \'multer\'\nexport type F = File\n',
  } },
  { nome: 'multer', regra: 'G6', cita: 'sa3.ts', arquivos: {
    'api/src/services/sa3.ts': 'import multer from \'multer\'\nexport const f = () => multer()\n',
  } },
  { nome: 'reexport', regra: 'G6', cita: 'sa4.ts', arquivos: {
    'api/src/services/sa4.ts': 'export type { Request } from \'express\'\n',
  } },
  { nome: 'import-equals', regra: 'G6', cita: 'sa5.ts', arquivos: {
    'api/src/services/sa5.ts': 'import e = require(\'express\')\nexport const f = () => e()\n',
  } },
  { nome: 'core', regra: 'G6', cita: 'sa6.ts', arquivos: {
    'api/src/services/sa6.ts': 'import type { Request } from \'express-serve-static-core\'\nexport const f = (r: Request) => r.url\n',
  } },
  { nome: 'http-tipo', regra: 'G6', cita: 'sa7.ts', arquivos: {
    'api/src/services/sa7.ts': 'import type { createApp } from \'../http/app\'\nexport type A = ReturnType<typeof createApp>\n',
  } },
  { nome: 'http-dinamico', regra: 'G6', cita: 'sa8.ts', arquivos: {
    'api/src/services/sa8.ts': 'export const f = () => import(\'../http/current-user\')\n',
  } },
  { nome: 'http-rota', regra: 'G6', cita: 'sa9.ts', arquivos: {
    'api/src/services/sa9.ts': 'import { signToken } from \'../http/middlewares/auth\'\nexport const f = signToken\n',
  } },
  { nome: 'misto', regra: 'G6', cita: 'sa10.ts', arquivos: {
    'api/src/services/sa10.ts': 'import { type Request, Router } from \'express\'\nexport const f = (r: Request) => [r.url, Router()]\n',
  } },
  { nome: 'subcaminho', regra: 'G6', cita: 'sa11.ts', arquivos: {
    'api/src/services/sa11.ts': 'import R from \'express/lib/router\'\nexport const f = R\n',
  } },
  { nome: 'subpasta', regra: 'G6', cita: 'sb1.ts', arquivos: {
    'api/src/services/novo/sb1.ts': 'import { currentUser } from \'../../http/current-user\'\nexport const f = currentUser\n',
  } },
  { nome: 'teste', regra: 'G6', cita: 'sb2.test.ts', arquivos: {
    'api/src/services/sb2.test.ts': 'import { expect, it } from \'vitest\'\nimport express from \'express\'\nit(\'x\', () => expect(express).toBeTruthy())\n',
  } },
  { nome: 'createrequire-namespace', regra: 'G6', cita: 'sc1.ts', arquivos: {
    'api/src/services/sc1.ts': 'import * as modulo from \'module\'\nexport const f = () => modulo[\'createRequire\'](__filename)(\'express\')\n',
  } },
  { nome: 'createrequire-http', regra: 'G6', cita: 'sc2.ts', arquivos: {
    'api/src/services/sc2.ts': 'import modulo from \'node:module\'\nexport const f = () => modulo.createRequire(__filename)(\'../http/app\')\n',
  } },
  { nome: 'tipo', regra: 'G7', cita: 'oa0.ts', arquivos: {
    'api/src/services/oa0.ts': 'import type OpenAI from \'openai\'\nexport const f = (o: OpenAI) => o\n',
  } },
  { nome: 'sub', regra: 'G7', cita: 'oa1.ts', arquivos: {
    'api/src/services/oa1.ts': 'import type { ChatCompletion } from \'openai/resources\'\nexport const f = (o: ChatCompletion) => o\n',
  } },
  { nome: 'dinamico', regra: 'G7', cita: 'oa2.ts', arquivos: {
    'api/src/http/oa2.ts': 'export const f = async () => new (await import(\'openai\')).default()\n',
  } },
  { nome: 'job', regra: 'G7', cita: 'oa3.ts', arquivos: {
    'api/src/jobs/oa3.ts': 'import { OpenAI } from \'openai\'\nexport const f = () => new OpenAI()\n',
  } },
  { nome: 'require', regra: 'G7', cita: 'oa4.ts', arquivos: {
    'api/src/utils/oa4.ts': 'const O = require(\'openai\')\nexport const f = () => O\n',
  } },
  { nome: 'raiz', regra: 'G7', cita: 'oa5.ts', arquivos: {
    'api/src/oa5.ts': 'export { default } from \'openai\'\n',
  } },
  { nome: 'config', regra: 'G7', cita: 'oa6.ts', arquivos: {
    'api/src/config/oa6.ts': 'import OpenAI from \'openai\'\nexport const f = () => new OpenAI()\n',
  } },
  { nome: 'createrequire', regra: 'G7', cita: 'ob1.ts', arquivos: {
    'api/src/jobs/ob1.ts': 'const { createRequire: criar } = require(\'module\')\nconst req = criar(__filename)\nexport const f = () => req(\'openai\')\n',
  } },
  { nome: 'createrequire-getbuiltinmodule', regra: 'G7', cita: 'ob2.ts', arquivos: {
    'api/src/services/ob2.ts': 'const { createRequire } = process.getBuiltinModule(\'module\')\nexport const f = () => createRequire(__filename)(\'openai\')\n',
  } },
  { nome: 'inline', regra: 'G8', cita: 'fa0.ts', arquivos: {
    'web/src/fa0.ts': 'export type T = import(\'../../api/src/domain/ticket\').Ticket\n',
  } },
  { nome: 'valor', regra: 'G8', cita: 'fa1.ts', arquivos: {
    'web/src/fa1.ts': 'import { TICKET_STATUSES } from \'../../api/src/domain/ticket\'\nexport const f = TICKET_STATUSES\n',
  } },
  { nome: 'tsx', regra: 'G8', cita: 'fa2.tsx', arquivos: {
    'web/src/pages/fa2.tsx': 'import type { Role } from \'../../../api/src/domain/user\'\nexport const f = (r: Role) => <p>{r}</p>\n',
  } },
  { nome: 'reexport', regra: 'G8', cita: 'fa3.ts', arquivos: {
    'web/src/fa3.ts': 'export type { User } from \'../../api/src/domain/user\'\n',
  } },
  { nome: 'json', regra: 'G8', cita: 'fa4.ts', arquivos: {
    'web/src/fa4.ts': 'import pkg from \'../../api/package.json\'\nexport const f = pkg.name\n',
  } },
  { nome: 'fora-de-src', regra: 'G8', cita: 'fa5.ts', arquivos: {
    'web/fa5.ts': 'import type { Role } from \'../api/src/domain/user\'\nexport type R = Role\n',
  } },
  { nome: 'inexistente', regra: 'G8', cita: 'fa6.ts', arquivos: {
    'web/src/fa6.ts': 'import type { X } from \'../../api/src/domain/nao-existe\'\nexport type R = X\n',
  } },
  { nome: 'dinamico', regra: 'G8', cita: 'fa7.ts', arquivos: {
    'web/src/fa7.ts': 'export const f = () => import(\'../../api/src/domain/ticket\')\n',
  } },
  { nome: 'extensao', regra: 'G8', cita: 'fa8.ts', arquivos: {
    'web/src/fa8.ts': 'import type { Role } from \'../../api/src/domain/user.ts\'\nexport type R = Role\n',
  } },
  { nome: 'raw', regra: 'G8', cita: 'fa9.ts', arquivos: {
    'web/src/fa9.ts': 'import t from \'../../api/src/domain/ticket.ts?raw\'\nexport const f = t\n',
  } },
  { nome: 'glob', regra: 'G8', cita: 'fb1.ts', arquivos: {
    'web/src/fb1.ts': 'export const f = import.meta.glob(\'../../api/src/domain/*.ts\')\n',
  } },
  { nome: 'glob-lista', regra: 'G8', cita: 'fb2.ts', arquivos: {
    'web/src/fb2.ts': 'export const f = import.meta.glob([\'./*.ts\', \'../../api/src/domain/*.ts\'], { eager: true })\n',
  } },
  { nome: 'glob-raiz', regra: 'G8', cita: 'fb3.ts', arquivos: {
    'web/src/fb3.ts': 'export const f = import.meta.glob(\'/../api/src/domain/*.ts\')\n',
  } },
  { nome: 'glob-chaves', regra: 'G8', cita: 'fb4.ts', arquivos: {
    'web/src/fb4.ts': 'export const f = import.meta.glob(\'../../{api,docs}/src/domain/*.ts\')\n',
  } },
  { nome: 'glob-base', regra: 'G8', cita: 'fb5.ts', arquivos: {
    'web/src/fb5.ts': 'export const f = import.meta.glob(\'./*.ts\', { base: \'../../api/src/domain\' })\n',
  } },
  { nome: 'glob-colchete', regra: 'G8', cita: 'fb6.ts', arquivos: {
    'web/src/fb6.ts': 'export const f = import.meta[\'glob\'](\'../../api/src/domain/*.ts\')\n',
  } },
  { nome: 'tres', regra: 'G9', cita: 'ca3.ts', arquivos: {
    'api/src/services/ca1.ts': 'import { c2 } from \'./ca2\'\nexport const c1 = (): number => c2()\n',
    'api/src/services/ca2.ts': 'import { c3 } from \'./ca3\'\nexport const c2 = (): number => c3()\n',
    'api/src/services/ca3.ts': 'import { c1 } from \'./ca1\'\nexport const c3 = (): number => c1()\n',
  } },
  { nome: 'tipo', regra: 'G9', cita: 'cb1.ts', arquivos: {
    'api/src/domain/cb1.ts': 'import type { B } from \'./cb2\'\nexport type A = { b?: B }\n',
    'api/src/domain/cb2.ts': 'import type { A } from \'./cb1\'\nexport type B = { a?: A }\n',
  } },
  { nome: 'barril', regra: 'G9', cita: 'novo/cc1.ts', arquivos: {
    'api/src/services/novo/index.ts': 'export * from \'./cc1\'\nexport const z = 1\n',
    'api/src/services/novo/cc1.ts': 'import { z } from \'.\'\nexport const y = () => z\n',
  } },
  { nome: 'dinamico', regra: 'G9', cita: 'cd1.ts', arquivos: {
    'web/src/cd1.ts': 'export const a = () => import(\'./cd2\')\n',
    'web/src/cd2.ts': 'import { a } from \'./cd1\'\nexport const b = () => a()\n',
  } },
  { nome: 'si-mesmo', regra: 'G9', cita: 'ce1.ts', arquivos: {
    'api/src/services/ce1.ts': 'import * as eu from \'./ce1\'\nexport const a = (): unknown => eu\n',
  } },
  { nome: 'tsx', regra: 'G9', cita: 'cf1.tsx', arquivos: {
    'web/src/pages/cf1.tsx': 'import { B } from \'../components/cf2\'\nexport const A = () => <B />\n',
    'web/src/components/cf2.tsx': 'import { A } from \'../pages/cf1\'\nexport const B = () => <A />\n',
  } },
  { nome: 'entre-pastas', regra: 'G9', cita: 'cg1.ts', arquivos: {
    'api/src/utils/cg1.ts': 'import { b } from \'../domain/cg2\'\nexport const a = (): number => b()\n',
    'api/src/domain/cg2.ts': 'import { a } from \'../utils/cg1\'\nexport const b = (): number => a()\n',
  } },
  { nome: 'index', regra: 'G10', cita: 'api/src/index.ts', arquivos: {
    'api/src/index.ts': 'export const nada = 1\n',
  } },
  { nome: 'index-web', regra: 'G10', cita: 'web/src/index.ts', arquivos: {
    'web/src/index.ts': 'export const nada = 1\n',
  } },
  { nome: 'config', regra: 'G10', cita: 'ua1.config.ts', arquivos: {
    'api/src/services/ua1.config.ts': 'export default {}\n',
  } },
  { nome: 'spec', regra: 'G10', cita: 'ua2.spec.ts', arquivos: {
    'api/src/services/ua2.spec.ts': 'export const a = 1\n',
  } },
  { nome: 'teste-web', regra: 'G10', cita: 'ua3.test.ts', arquivos: {
    'web/src/ua3.test.ts': 'export const a = 1\n',
  } },
  { nome: 'js', regra: 'G10', cita: 'ua4.js', arquivos: {
    'web/src/ua4.js': 'export const a = 1\n',
  } },
  { nome: 'dts', regra: 'G10', cita: 'ua5.d.ts', arquivos: {
    'web/src/ua5.d.ts': 'export type A = 1\n',
  } },
  { nome: 'script', regra: 'G10', cita: 'ua6.ts', arquivos: {
    'api/prisma/ua6.ts': 'export const a = 1\n',
  } },
  { nome: 'pasta-teste', regra: 'G10', cita: 'ua7.ts', arquivos: {
    'api/src/__tests__/ua7.ts': 'export const a = 1\n',
  } },
  { nome: 'cli', regra: 'G10', cita: 'cli.ts', arquivos: {
    'api/src/cli.ts': 'console.log(1)\n',
  } },
  { nome: 'public', regra: 'G10', cita: 'ub1.ts', arquivos: {
    'api/src/services/ub1.test.ts': 'import { it } from \'vitest\'\nimport { a } from \'./ub1\'\nit(\'x\', () => void a)\n',
    'api/src/services/ub1.ts': 'export const a = 1\n/** @public */\nexport const b = 2\n',
  } },
  { nome: 'tipo', regra: 'G10', cita: 'ub2.ts', arquivos: {
    'api/src/services/ub2.test.ts': 'import { it } from \'vitest\'\nimport { a } from \'./ub2\'\nit(\'x\', () => void a)\n',
    'api/src/services/ub2.ts': 'export const a = 1\nexport interface Sobra {\n  a: number\n}\n',
  } },
  { nome: 'default', regra: 'G10', cita: 'ub3.ts', arquivos: {
    'api/src/services/ub3.test.ts': 'import { it } from \'vitest\'\nimport { a } from \'./ub3\'\nit(\'x\', () => void a)\n',
    'api/src/services/ub3.ts': 'export const a = 1\nexport default function sobra() {}\n',
  } },
  { nome: 'so-no-arquivo', regra: 'G10', cita: 'ub4.ts', arquivos: {
    'api/src/services/ub4.test.ts': 'import { it } from \'vitest\'\nimport { a } from \'./ub4\'\nit(\'x\', () => void a)\n',
    'api/src/services/ub4.ts': 'export const b = 2\nexport const a = b + 1\n',
  } },
  { nome: 'export-no-teste', regra: 'G10', cita: 'ub5.test.ts', arquivos: {
    'api/src/services/ub5.test.ts': 'import { it } from \'vitest\'\nexport const sobra = 1\nit(\'x\', () => void sobra)\n',
  } },
  { nome: 'namespace', regra: 'G10', cita: 'ub6.ts', arquivos: {
    'api/src/services/ub6.test.ts': 'import { it } from \'vitest\'\nimport * as n from \'./ub6\'\nit(\'x\', () => void n.a)\n',
    'api/src/services/ub6.ts': 'export const a = 1\nexport const sobra = 2\n',
  } },
  { nome: 'reexport', regra: 'G10', cita: 'ub7.ts', arquivos: {
    'api/src/services/ub7.test.ts': 'import { it } from \'vitest\'\nimport { a } from \'./ub7\'\nit(\'x\', () => void a)\n',
    'api/src/services/ub7.ts': 'export const a = 1\nexport { DomainError } from \'../domain/errors\'\n',
  } },
  { nome: 'enum', regra: 'G10', cita: 'ub8.ts', arquivos: {
    'api/src/services/ub8.test.ts': 'import { it } from \'vitest\'\nimport { a } from \'./ub8\'\nit(\'x\', () => void a)\n',
    'api/src/services/ub8.ts': 'export const a = 1\nexport enum Sobra {\n  A,\n}\n',
  } },
  { nome: 'ilha', regra: 'G10', cita: 'uc1.ts', arquivos: {
    'web/src/uc1.ts': 'import { a } from \'./uc2\'\nexport const b = a\n',
    'web/src/uc2.ts': 'export const a = 1\n',
  } },
  { nome: 'dep-web', regra: 'G10', cita: 'left-pad', dependencia: ['web', 'left-pad', '1.3.0'] },
  { nome: 'dep-tipos', regra: 'G10', cita: '@types/left-pad', dependencia: ['api', '@types/left-pad', '1.2.0'] },
  { nome: 'dep-escopo', regra: 'G10', cita: '@sindresorhus/is', dependencia: ['web', '@sindresorhus/is', '7.0.0'] },
  { nome: 'dep-ferramenta', regra: 'G10', cita: 'prettier', dependencia: ['api', 'prettier', '3.0.0'] },
  { nome: 'dep-eslint', regra: 'G10', cita: 'eslint', dependencia: ['web', 'eslint', '9.0.0'] },
  { nome: 'dep-node', regra: 'G10', cita: '@types/node', dependencia: ['web', '@types/node', '22.0.0'] },
]

import { z } from 'zod'

// Variável vazia no .env vale como ausente.
const ouPadrao = (padrao: string) => z.string().optional().transform((valor) => valor || padrao)

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: ouPadrao('4000').transform(Number),
  WEB_ORIGIN: z.string().min(1),
  JWT_SECRET: ouPadrao('dev-secret'),
  // Sem valor padrão: uma pasta fixa misturaria os anexos de cópias diferentes.
  UPLOAD_DIR: z.string().min(1),
  AI_MODE: z.string().optional().transform((valor): 'openai' | 'fake' => (valor === 'openai' ? 'openai' : 'fake')),
  OPENAI_API_KEY: z.string().optional(),
  TRIAGE_INTERVAL_MS: ouPadrao('2000').transform(Number),
})

export const env = schema.parse(process.env)

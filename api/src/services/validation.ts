import type { z } from 'zod'
import { DomainError } from '../domain/errors'

/** Valida a entrada e lança validation_error com a primeira mensagem do schema. */
export function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input)
  if (!parsed.success) throw new DomainError('validation_error', parsed.error.issues[0].message)
  return parsed.data
}

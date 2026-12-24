import type { Request } from 'express'
import { DomainError } from '../domain/errors'
import type { CurrentUser } from '../domain/user'

declare module 'express-serve-static-core' {
  interface Request {
    /** Preenchido por requireAuth. */
    user?: CurrentUser
  }
}

export function currentUser(req: Request): CurrentUser {
  if (!req.user) throw new DomainError('unauthorized', 'Token ausente')
  return req.user
}

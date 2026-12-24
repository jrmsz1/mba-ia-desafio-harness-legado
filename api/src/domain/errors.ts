export type ErrorCode =
  | 'validation_error'
  | 'unauthorized'
  | 'invalid_credentials'
  | 'forbidden'
  | 'not_found'
  | 'email_taken'
  | 'invalid_transition'
  | 'file_too_large'
  | 'unsupported_type'

/** Regra de negócio violada. Quem sabe de status HTTP é o http/errors.ts. */
export class DomainError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
  ) {
    super(message)
  }
}

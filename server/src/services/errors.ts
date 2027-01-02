/** Refus prévu par une règle. La route le traduit en code HTTP, et le message peut être affiché. */
export class BusinessError extends Error {
  readonly code: BusinessErrorCode
  /** Un message par champ de formulaire incorrect. */
  readonly fields: Record<string, string> | undefined

  constructor(code: BusinessErrorCode, message: string, fields?: Record<string, string>) {
    super(message)
    this.name = 'BusinessError'
    this.code = code
    this.fields = fields
  }
}

export type BusinessErrorCode =
  | 'invalid_input'
  | 'invalid_credentials'
  | 'email_taken'
  | 'too_many_attempts'
  | 'unauthenticated'
  | 'access_denied'
  | 'already_authenticated'

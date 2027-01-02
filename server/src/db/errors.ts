const UNIQUE_VIOLATION = '23505'

/** PostgreSQL a refusé une valeur déjà utilisée. */
export const isUniqueViolation = (error: unknown) =>
  error instanceof Error && 'sqlState' in error && error.sqlState === UNIQUE_VIOLATION

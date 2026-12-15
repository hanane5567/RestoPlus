export class ServiceError extends Error {
  constructor(message, code = 'SERVICE_ERROR', fieldErrors = null) {
    super(message)
    this.name = 'ServiceError'
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}

export class AuthorizationError extends DomainError {
  constructor(message = "Not authorized") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export class ValidationDomainError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = "ValidationDomainError";
  }
}

export class InvariantError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = "InvariantError";
  }
}

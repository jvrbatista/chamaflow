/** Erro previsto da aplicação. O errorHandler usa statusCode na resposta HTTP. */
export class AppError extends Error {
  constructor(message: string, readonly statusCode: number) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Chamado não encontrado.') {
    super(message, 404);
  }
}

export class BusinessRuleError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}

export class BasicError extends Error {
  readonly statusCode: number;

  constructor(message = 'Erro interno do servidor', statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
  }
}

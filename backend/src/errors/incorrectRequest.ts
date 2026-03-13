import { BasicError } from './basicError';

export class IncorrectRequest extends BasicError {
  constructor(message = 'Requisição inválida') {
    super(message, 400);
  }
}

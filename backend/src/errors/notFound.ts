import { BasicError } from './basicError';

export class NotFound extends BasicError {
  constructor(message = 'Recurso não encontrado') {
    super(message, 404);
  }
}

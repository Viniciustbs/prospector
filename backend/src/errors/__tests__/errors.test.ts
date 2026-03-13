import { BasicError, IncorrectRequest, NotFound } from '../index';

describe('BasicError', () => {
  it('should create with default message and status 500', () => {
    const error = new BasicError();
    expect(error.message).toBe('Erro interno do servidor');
    expect(error.statusCode).toBe(500);
    expect(error.name).toBe('BasicError');
  });

  it('should create with custom message and status', () => {
    const error = new BasicError('Erro customizado', 503);
    expect(error.message).toBe('Erro customizado');
    expect(error.statusCode).toBe(503);
  });

  it('should be an instance of Error', () => {
    const error = new BasicError();
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(BasicError);
  });
});

describe('IncorrectRequest', () => {
  it('should create with default message and status 400', () => {
    const error = new IncorrectRequest();
    expect(error.message).toBe('Requisição inválida');
    expect(error.statusCode).toBe(400);
    expect(error.name).toBe('IncorrectRequest');
  });

  it('should create with custom message', () => {
    const error = new IncorrectRequest('Campo obrigatório');
    expect(error.message).toBe('Campo obrigatório');
    expect(error.statusCode).toBe(400);
  });

  it('should be an instance of BasicError and Error', () => {
    const error = new IncorrectRequest();
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(BasicError);
    expect(error).toBeInstanceOf(IncorrectRequest);
  });
});

describe('NotFound', () => {
  it('should create with default message and status 404', () => {
    const error = new NotFound();
    expect(error.message).toBe('Recurso não encontrado');
    expect(error.statusCode).toBe(404);
    expect(error.name).toBe('NotFound');
  });

  it('should create with custom message', () => {
    const error = new NotFound('Lead não encontrado');
    expect(error.message).toBe('Lead não encontrado');
    expect(error.statusCode).toBe(404);
  });

  it('should be an instance of BasicError and Error', () => {
    const error = new NotFound();
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(BasicError);
    expect(error).toBeInstanceOf(NotFound);
  });
});

import { Request, Response, NextFunction } from 'express';
import { errorMiddleware } from '../error.middleware';
import { BasicError, IncorrectRequest, NotFound } from '../../errors';

jest.mock('../../infra/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
}));

describe('errorMiddleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  it('should respond with 500 for generic errors', () => {
    const error = new Error('Something went wrong');

    errorMiddleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      status: false,
      error: 'Something went wrong',
    });
  });

  it('should respond with 400 for IncorrectRequest errors', () => {
    const error = new IncorrectRequest('Segmento é obrigatório');

    errorMiddleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      status: false,
      error: 'Segmento é obrigatório',
    });
  });

  it('should respond with 404 for NotFound errors', () => {
    const error = new NotFound('Lead não encontrado');

    errorMiddleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(404);
    expect(mockRes.json).toHaveBeenCalledWith({
      status: false,
      error: 'Lead não encontrado',
    });
  });

  it('should respond with custom statusCode for BasicError', () => {
    const error = new BasicError('Service unavailable', 503);

    errorMiddleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(503);
    expect(mockRes.json).toHaveBeenCalledWith({
      status: false,
      error: 'Service unavailable',
    });
  });

  it('should use default message for errors without message', () => {
    const error = new Error();
    error.message = '';

    errorMiddleware(error, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      status: false,
      error: 'Erro interno do servidor',
    });
  });
});

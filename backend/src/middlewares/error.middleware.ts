import { Request, Response, NextFunction } from 'express';
import { BasicError } from '../errors';
import { logger } from '../infra/logger';

export const errorMiddleware = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const statusCode = error instanceof BasicError ? error.statusCode : 500;
  const message = error.message || 'Erro interno do servidor';

  logger.error({ statusCode, err: error }, message);

  res.status(statusCode).json({ status: false, error: message });
};

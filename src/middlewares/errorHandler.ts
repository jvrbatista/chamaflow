import type { ErrorRequestHandler } from 'express';
import { AppError } from '../domain/errors';

/** Ponto único de tratamento de erros da API. */
export const errorHandler: ErrorRequestHandler = (erro, _req, res, _next) => {
  if (erro instanceof AppError) {
    res.status(erro.statusCode).json({ erro: erro.message });
    return;
  }
  if (erro?.type === 'entity.parse.failed') {
    res.status(400).json({ erro: 'JSON inválido.' });
    return;
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor.' });
};

import { join } from 'node:path';
import express, { type Express } from 'express';
import { ChamadoController } from './controllers/ChamadoController';
import { errorHandler } from './middlewares/errorHandler';
import type { ChamadoRepository } from './repositories/ChamadoRepository';
import { criarRotasDeChamados } from './routes/chamadoRoutes';
import { ChamadoService } from './services/ChamadoService';

/** Composition root: monta as dependências (injeção de dependência manual). */
export function criarApp(repositorio: ChamadoRepository, agora?: () => Date): Express {
  const service = new ChamadoService(repositorio, agora);
  const controller = new ChamadoController(service);

  const app = express();
  app.use(express.json());
  app.use(express.static(join(__dirname, '..', 'public')));
  app.use('/api/chamados', criarRotasDeChamados(controller));
  app.use(errorHandler);
  return app;
}

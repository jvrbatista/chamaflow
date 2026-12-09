import { Router } from 'express';
import type { ChamadoController } from '../controllers/ChamadoController';

export function criarRotasDeChamados(controller: ChamadoController): Router {
  const router = Router();
  router.get('/', controller.listar);
  router.post('/', controller.abrir);
  router.get('/:id', controller.obter);
  router.put('/:id', controller.editar);
  router.patch('/:id/status', controller.mudarStatus);
  router.delete('/:id', controller.excluir);
  return router;
}

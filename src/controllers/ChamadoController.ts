import type { Request, Response } from 'express';
import { ValidationError } from '../domain/errors';
import type { ChamadoService, Entrada } from '../services/ChamadoService';

/** Traduz HTTP para chamadas ao service. Sem regra de negócio aqui. */
export class ChamadoController {
  constructor(private readonly service: ChamadoService) {}

  listar = (req: Request, res: Response): void => {
    res.json(this.service.listar(req.query as Entrada));
  };

  obter = (req: Request, res: Response): void => {
    res.json(this.service.obter(this.lerId(req)));
  };

  abrir = (req: Request, res: Response): void => {
    res.status(201).json(this.service.abrir(this.lerCorpo(req)));
  };

  editar = (req: Request, res: Response): void => {
    res.json(this.service.editar(this.lerId(req), this.lerCorpo(req)));
  };

  mudarStatus = (req: Request, res: Response): void => {
    res.json(this.service.mudarStatus(this.lerId(req), this.lerCorpo(req)));
  };

  excluir = (req: Request, res: Response): void => {
    this.service.excluir(this.lerId(req));
    res.status(204).end();
  };

  private lerId(req: Request): number {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ValidationError('O id deve ser um número inteiro positivo.');
    }
    return id;
  }

  private lerCorpo(req: Request): Entrada {
    const corpo: unknown = req.body;
    if (typeof corpo !== 'object' || corpo === null || Array.isArray(corpo)) {
      throw new ValidationError('Envie um objeto JSON no corpo da requisição.');
    }
    return corpo as Entrada;
  }
}

import type { Chamado, NovoChamado, Prioridade, Status } from '../domain/Chamado';

export interface FiltroChamados {
  status?: Status;
  prioridade?: Prioridade;
}

/** Padrão Repository: o service conhece este contrato, não o banco de dados. */
export interface ChamadoRepository {
  criar(dados: NovoChamado): Chamado;
  listar(filtro?: FiltroChamados): Chamado[];
  buscarPorId(id: number): Chamado | null;
  atualizar(chamado: Chamado): Chamado;
  excluir(id: number): void;
}

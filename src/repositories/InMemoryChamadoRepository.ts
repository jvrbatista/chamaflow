import type { Chamado, NovoChamado } from '../domain/Chamado';
import type { ChamadoRepository, FiltroChamados } from './ChamadoRepository';

/** Implementação em memória, usada nos testes unitários. */
export class InMemoryChamadoRepository implements ChamadoRepository {
  private readonly itens = new Map<number, Chamado>();
  private proximoId = 1;

  criar(dados: NovoChamado): Chamado {
    const chamado: Chamado = { ...dados, id: this.proximoId++ };
    this.itens.set(chamado.id, chamado);
    return { ...chamado };
  }

  listar({ status, prioridade }: FiltroChamados = {}): Chamado[] {
    return [...this.itens.values()]
      .filter((c) => !status || c.status === status)
      .filter((c) => !prioridade || c.prioridade === prioridade)
      .sort((a, b) => a.prazoEm.localeCompare(b.prazoEm) || a.id - b.id)
      .map((c) => ({ ...c }));
  }

  buscarPorId(id: number): Chamado | null {
    const chamado = this.itens.get(id);
    return chamado ? { ...chamado } : null;
  }

  atualizar(chamado: Chamado): Chamado {
    this.itens.set(chamado.id, { ...chamado });
    return { ...chamado };
  }

  excluir(id: number): void {
    this.itens.delete(id);
  }
}

import type { DatabaseSync } from 'node:sqlite';
import type { Chamado, NovoChamado } from '../domain/Chamado';
import type { ChamadoRepository, FiltroChamados } from './ChamadoRepository';

// Apelidos convertem snake_case (banco) para camelCase (código).
const COLUNAS = `
  id, titulo, descricao, solicitante, prioridade, status, responsavel, solucao,
  criado_em AS criadoEm, prazo_em AS prazoEm, resolvido_em AS resolvidoEm
`;

export class SqliteChamadoRepository implements ChamadoRepository {
  constructor(private readonly db: DatabaseSync) {}

  criar(d: NovoChamado): Chamado {
    const resultado = this.db
      .prepare(
        `INSERT INTO chamados (titulo, descricao, solicitante, prioridade, status,
           responsavel, solucao, criado_em, prazo_em, resolvido_em)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(d.titulo, d.descricao, d.solicitante, d.prioridade, d.status,
        d.responsavel, d.solucao, d.criadoEm, d.prazoEm, d.resolvidoEm);
    return { ...d, id: Number(resultado.lastInsertRowid) };
  }

  listar({ status, prioridade }: FiltroChamados = {}): Chamado[] {
    const condicoes: string[] = [];
    const parametros: string[] = [];
    if (status) {
      condicoes.push('status = ?');
      parametros.push(status);
    }
    if (prioridade) {
      condicoes.push('prioridade = ?');
      parametros.push(prioridade);
    }
    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
    const linhas = this.db
      .prepare(`SELECT ${COLUNAS} FROM chamados ${where} ORDER BY prazo_em, id`)
      .all(...parametros);
    return linhas.map((linha) => ({ ...linha }) as unknown as Chamado);
  }

  buscarPorId(id: number): Chamado | null {
    const linha = this.db.prepare(`SELECT ${COLUNAS} FROM chamados WHERE id = ?`).get(id);
    return linha ? ({ ...linha } as unknown as Chamado) : null;
  }

  atualizar(c: Chamado): Chamado {
    this.db
      .prepare(
        `UPDATE chamados SET titulo = ?, descricao = ?, solicitante = ?, prioridade = ?,
           status = ?, responsavel = ?, solucao = ?, prazo_em = ?, resolvido_em = ?
         WHERE id = ?`,
      )
      .run(c.titulo, c.descricao, c.solicitante, c.prioridade, c.status,
        c.responsavel, c.solucao, c.prazoEm, c.resolvidoEm, c.id);
    return { ...c };
  }

  excluir(id: number): void {
    this.db.prepare('DELETE FROM chamados WHERE id = ?').run(id);
  }
}

import type { Chamado } from '../domain/Chamado';
import { BusinessRuleError, NotFoundError } from '../domain/errors';
import { podeTransicionar } from '../domain/fluxoStatus';
import { SLA_POR_PRIORIDADE } from '../domain/sla';
import { prioridadeValida, statusValido, texto } from '../domain/validacao';
import type { ChamadoRepository, FiltroChamados } from '../repositories/ChamadoRepository';

/** Dados vindos de fora: o tipo é unknown até passar pela validação. */
export type Entrada = Record<string, unknown>;

export type ChamadoDetalhado = Chamado & { atrasado: boolean };

/** Camada de serviço: concentra as regras de negócio. Não conhece HTTP nem SQL. */
export class ChamadoService {
  constructor(
    private readonly repositorio: ChamadoRepository,
    // O relógio é injetado para os testes controlarem o tempo.
    private readonly agora: () => Date = () => new Date(),
  ) {}

  abrir(entrada: Entrada): ChamadoDetalhado {
    const dados = this.validarDados(entrada);
    const criadoEm = this.agora();
    const chamado = this.repositorio.criar({
      ...dados,
      status: 'ABERTO',
      responsavel: null,
      solucao: null,
      criadoEm: criadoEm.toISOString(),
      prazoEm: SLA_POR_PRIORIDADE[dados.prioridade].calcularPrazo(criadoEm).toISOString(),
      resolvidoEm: null,
    });
    return this.detalhar(chamado);
  }

  listar(filtro: Entrada = {}): ChamadoDetalhado[] {
    const criterios: FiltroChamados = {};
    if (filtro.status) criterios.status = statusValido(filtro.status);
    if (filtro.prioridade) criterios.prioridade = prioridadeValida(filtro.prioridade);
    return this.repositorio.listar(criterios).map((c) => this.detalhar(c));
  }

  obter(id: number): ChamadoDetalhado {
    return this.detalhar(this.buscar(id));
  }

  editar(id: number, entrada: Entrada): ChamadoDetalhado {
    const atual = this.buscar(id);
    this.garantirNaoFechado(atual);
    if (atual.status === 'RESOLVIDO') {
      throw new BusinessRuleError('Reabra o chamado antes de editá-lo.');
    }
    const dados = this.validarDados(entrada);
    // RN02: ao mudar a prioridade, o prazo é recalculado a partir da abertura.
    const prazoEm = SLA_POR_PRIORIDADE[dados.prioridade]
      .calcularPrazo(new Date(atual.criadoEm))
      .toISOString();
    return this.detalhar(this.repositorio.atualizar({ ...atual, ...dados, prazoEm }));
  }

  mudarStatus(id: number, entrada: Entrada): ChamadoDetalhado {
    const atual = this.buscar(id);
    this.garantirNaoFechado(atual);
    const novo = statusValido(entrada.status);
    if (!podeTransicionar(atual.status, novo)) {
      throw new BusinessRuleError(`Transição não permitida: ${atual.status} para ${novo}.`);
    }

    const proximo: Chamado = { ...atual, status: novo };
    if (novo === 'EM_ANDAMENTO') {
      // RN04: atendimento exige responsável. Reabrir descarta a solução anterior.
      proximo.responsavel = texto(entrada.responsavel ?? atual.responsavel, 'responsavel', 3, 80);
      proximo.solucao = null;
      proximo.resolvidoEm = null;
    }
    if (novo === 'RESOLVIDO') {
      // RN05: não existe resolução sem registro do que foi feito.
      proximo.solucao = texto(entrada.solucao, 'solucao', 10, 500);
      proximo.resolvidoEm = this.agora().toISOString();
    }
    return this.detalhar(this.repositorio.atualizar(proximo));
  }

  excluir(id: number): void {
    // RN07: preserva o histórico de tudo que já entrou em atendimento.
    if (this.buscar(id).status !== 'ABERTO') {
      throw new BusinessRuleError('Somente chamados com status ABERTO podem ser excluídos.');
    }
    this.repositorio.excluir(id);
  }

  private validarDados(entrada: Entrada) {
    return {
      titulo: texto(entrada.titulo, 'titulo', 5, 100),
      descricao: texto(entrada.descricao, 'descricao', 10, 500),
      solicitante: texto(entrada.solicitante, 'solicitante', 3, 80),
      prioridade: prioridadeValida(entrada.prioridade),
    };
  }

  private buscar(id: number): Chamado {
    const chamado = this.repositorio.buscarPorId(id);
    if (!chamado) throw new NotFoundError();
    return chamado;
  }

  private garantirNaoFechado(chamado: Chamado): void {
    if (chamado.status === 'FECHADO') {
      throw new BusinessRuleError('Chamado FECHADO não pode ser alterado.');
    }
  }

  /** RN08: atrasado se passou do prazo sem solução, ou se foi resolvido depois dele. */
  private detalhar(chamado: Chamado): ChamadoDetalhado {
    const referencia = chamado.resolvidoEm ? new Date(chamado.resolvidoEm) : this.agora();
    return { ...chamado, atrasado: referencia.getTime() > Date.parse(chamado.prazoEm) };
  }
}

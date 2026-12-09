import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { BusinessRuleError, NotFoundError, ValidationError } from '../src/domain/errors';
import { InMemoryChamadoRepository } from '../src/repositories/InMemoryChamadoRepository';
import { ChamadoService } from '../src/services/ChamadoService';

const INICIO = new Date('2026-01-10T12:00:00.000Z');
const dadosValidos = {
  titulo: 'Impressora parada',
  descricao: 'A impressora do setor não liga.',
  solicitante: 'Maria',
  prioridade: 'ALTA',
};

describe('ChamadoService (testes unitários)', () => {
  let agora: Date;
  let service: ChamadoService;

  beforeEach(() => {
    agora = INICIO;
    service = new ChamadoService(new InMemoryChamadoRepository(), () => agora);
  });

  const avancarHoras = (h: number) => {
    agora = new Date(agora.getTime() + h * 3_600_000);
  };
  const iniciar = (id: number) => service.mudarStatus(id, { status: 'EM_ANDAMENTO', responsavel: 'João' });
  const resolver = (id: number) =>
    service.mudarStatus(id, { status: 'RESOLVIDO', solucao: 'Cabo de energia substituído.' });

  it('RN01: abre chamado válido com status ABERTO e remove espaços sobrando', () => {
    const chamado = service.abrir({ ...dadosValidos, titulo: '  Impressora parada  ' });
    assert.equal(chamado.status, 'ABERTO');
    assert.equal(chamado.titulo, 'Impressora parada');
  });

  it('RN01: rejeita campos inválidos', () => {
    const invalidos = [
      { titulo: 'abc' },
      { titulo: 'x'.repeat(101) },
      { descricao: '          ' },
      { solicitante: undefined },
      { prioridade: 'URGENTE' },
    ];
    for (const campo of invalidos) {
      assert.throws(() => service.abrir({ ...dadosValidos, ...campo }), ValidationError);
    }
    assert.equal(service.listar().length, 0);
  });

  for (const [prioridade, horas] of [['ALTA', 4], ['MEDIA', 24], ['BAIXA', 72]] as const) {
    it(`RN02: prioridade ${prioridade} tem prazo de ${horas} horas`, () => {
      const chamado = service.abrir({ ...dadosValidos, prioridade });
      assert.equal(Date.parse(chamado.prazoEm) - INICIO.getTime(), horas * 3_600_000);
    });
  }

  it('RN02: mudar a prioridade recalcula o prazo a partir da abertura', () => {
    const { id } = service.abrir(dadosValidos);
    avancarHoras(2);
    const editado = service.editar(id, { ...dadosValidos, prioridade: 'BAIXA' });
    assert.equal(editado.prazoEm, '2026-01-13T12:00:00.000Z');
  });

  it('RN03: não permite pular de ABERTO para RESOLVIDO', () => {
    const { id } = service.abrir(dadosValidos);
    assert.throws(() => resolver(id), BusinessRuleError);
    assert.equal(service.obter(id).status, 'ABERTO');
  });

  it('RN04: exige responsável para iniciar o atendimento', () => {
    const { id } = service.abrir(dadosValidos);
    assert.throws(() => service.mudarStatus(id, { status: 'EM_ANDAMENTO' }), ValidationError);
  });

  it('RN05: exige a solução para resolver', () => {
    const { id } = service.abrir(dadosValidos);
    iniciar(id);
    assert.throws(() => service.mudarStatus(id, { status: 'RESOLVIDO' }), ValidationError);
  });

  it('RN03: reabrir mantém o responsável e descarta a solução anterior', () => {
    const { id } = service.abrir(dadosValidos);
    iniciar(id);
    resolver(id);
    const reaberto = service.mudarStatus(id, { status: 'EM_ANDAMENTO' });
    assert.equal(reaberto.responsavel, 'João');
    assert.equal(reaberto.solucao, null);
    assert.equal(reaberto.resolvidoEm, null);
  });

  it('RN06: chamado FECHADO não pode ser editado nem reaberto', () => {
    const { id } = service.abrir(dadosValidos);
    iniciar(id);
    resolver(id);
    service.mudarStatus(id, { status: 'FECHADO' });
    assert.throws(() => service.editar(id, dadosValidos), BusinessRuleError);
    assert.throws(() => iniciar(id), BusinessRuleError);
  });

  it('RN06: chamado RESOLVIDO precisa ser reaberto antes de editar', () => {
    const { id } = service.abrir(dadosValidos);
    iniciar(id);
    resolver(id);
    assert.throws(() => service.editar(id, dadosValidos), BusinessRuleError);
  });

  it('RN07: só exclui chamado ABERTO', () => {
    const aberto = service.abrir(dadosValidos);
    const atendido = service.abrir(dadosValidos);
    iniciar(atendido.id);
    service.excluir(aberto.id);
    assert.throws(() => service.obter(aberto.id), NotFoundError);
    assert.throws(() => service.excluir(atendido.id), BusinessRuleError);
  });

  it('RN08: marca atraso somente depois de passar do prazo', () => {
    const { id } = service.abrir(dadosValidos);
    avancarHoras(4);
    assert.equal(service.obter(id).atrasado, false);
    avancarHoras(1);
    assert.equal(service.obter(id).atrasado, true);
  });

  it('RN08: resolvido dentro do prazo não vira atrasado com o passar do tempo', () => {
    const { id } = service.abrir(dadosValidos);
    iniciar(id);
    resolver(id);
    avancarHoras(100);
    assert.equal(service.obter(id).atrasado, false);
  });

  it('RN08: resolvido depois do prazo continua marcado como atrasado', () => {
    const { id } = service.abrir(dadosValidos);
    iniciar(id);
    avancarHoras(5);
    assert.equal(resolver(id).atrasado, true);
  });
});

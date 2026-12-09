import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { criarApp } from '../src/app';
import { abrirBanco } from '../src/database/connection';
import { SqliteChamadoRepository } from '../src/repositories/SqliteChamadoRepository';

const dados = {
  titulo: 'Rede instável',
  descricao: 'A conexão cai várias vezes ao dia.',
  solicitante: 'Pedro',
  prioridade: 'MEDIA',
};

describe('API /api/chamados (testes de integração com SQLite em memória)', () => {
  let db: DatabaseSync;
  let app: ReturnType<typeof criarApp>;

  beforeEach(() => {
    db = abrirBanco(':memory:');
    app = criarApp(new SqliteChamadoRepository(db));
  });
  afterEach(() => db.close());

  const criar = (corpo: object = dados) => request(app).post('/api/chamados').send(corpo);

  it('executa o CRUD completo', async () => {
    const criado = await criar().expect(201);
    const url = `/api/chamados/${criado.body.id}`;

    const consultado = await request(app).get(url).expect(200);
    assert.equal(consultado.body.titulo, dados.titulo);

    await request(app).put(url).send({ ...dados, titulo: 'Rede fora do ar' }).expect(200);
    const lista = await request(app).get('/api/chamados').expect(200);
    assert.equal(lista.body[0].titulo, 'Rede fora do ar');

    await request(app).delete(url).expect(204);
    await request(app).get(url).expect(404);
  });

  it('filtra por status e prioridade', async () => {
    await criar();
    const alta = await criar({ ...dados, prioridade: 'ALTA' });
    const resposta = await request(app).get('/api/chamados?prioridade=ALTA&status=ABERTO').expect(200);
    assert.deepEqual(resposta.body.map((c: { id: number }) => c.id), [alta.body.id]);
  });

  it('percorre o fluxo de atendimento e persiste os dados', async () => {
    const { body } = await criar();
    const url = `/api/chamados/${body.id}/status`;
    await request(app).patch(url).send({ status: 'EM_ANDAMENTO', responsavel: 'João' }).expect(200);
    await request(app).patch(url).send({ status: 'RESOLVIDO', solucao: 'Roteador reconfigurado.' }).expect(200);
    await request(app).patch(url).send({ status: 'FECHADO' }).expect(200);

    const final = await request(app).get(`/api/chamados/${body.id}`).expect(200);
    assert.equal(final.body.status, 'FECHADO');
    assert.equal(final.body.solucao, 'Roteador reconfigurado.');
  });

  it('responde 400 para dados, id, filtro ou JSON inválidos', async () => {
    await criar({ ...dados, titulo: '' }).expect(400);
    await request(app).get('/api/chamados/abc').expect(400);
    await request(app).get('/api/chamados?status=XYZ').expect(400);
    await request(app).post('/api/chamados').set('Content-Type', 'application/json').send('{erro').expect(400);
    await request(app).post('/api/chamados').expect(400);
  });

  it('responde 404 para chamado inexistente', async () => {
    await request(app).delete('/api/chamados/999').expect(404);
  });

  it('responde 409 quando uma regra de negócio é violada', async () => {
    const { body } = await criar();
    const resposta = await request(app)
      .patch(`/api/chamados/${body.id}/status`)
      .send({ status: 'FECHADO' })
      .expect(409);
    assert.match(resposta.body.erro, /Transição não permitida/);
  });

  it('trata texto com sintaxe SQL como dado comum', async () => {
    const titulo = "'; DROP TABLE chamados; --";
    await criar({ ...dados, titulo }).expect(201);
    const lista = await request(app).get('/api/chamados').expect(200);
    assert.equal(lista.body[0].titulo, titulo);
  });
});

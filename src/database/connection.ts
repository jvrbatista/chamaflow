import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Abre o banco e garante que a tabela existe. Use ':memory:' nos testes. */
export function abrirBanco(caminho: string): DatabaseSync {
  if (caminho !== ':memory:') {
    mkdirSync(dirname(caminho), { recursive: true });
  }
  const db = new DatabaseSync(caminho);
  db.exec(`
    CREATE TABLE IF NOT EXISTS chamados (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo       TEXT NOT NULL,
      descricao    TEXT NOT NULL,
      solicitante  TEXT NOT NULL,
      prioridade   TEXT NOT NULL CHECK (prioridade IN ('BAIXA','MEDIA','ALTA')),
      status       TEXT NOT NULL CHECK (status IN ('ABERTO','EM_ANDAMENTO','RESOLVIDO','FECHADO')),
      responsavel  TEXT,
      solucao      TEXT,
      criado_em    TEXT NOT NULL,
      prazo_em     TEXT NOT NULL,
      resolvido_em TEXT
    );
  `);
  return db;
}

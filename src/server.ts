import { join } from 'node:path';
import { criarApp } from './app';
import { abrirBanco } from './database/connection';
import { SqliteChamadoRepository } from './repositories/SqliteChamadoRepository';

const porta = Number(process.env.PORT) || 3000;
const caminhoDoBanco = process.env.DB_PATH ?? join(__dirname, '..', 'data', 'chamaflow.db');

const app = criarApp(new SqliteChamadoRepository(abrirBanco(caminhoDoBanco)));

// Sem autenticação: o servidor aceita conexões apenas da própria máquina.
app.listen(porta, '127.0.0.1', () => {
  console.log(`ChamaFlow rodando em http://localhost:${porta}`);
});

// Recria os dados de demonstração. ATENÇÃO: apaga os chamados existentes.
import { join } from 'node:path';
import { abrirBanco } from '../src/database/connection';
import { SqliteChamadoRepository } from '../src/repositories/SqliteChamadoRepository';
import { ChamadoService } from '../src/services/ChamadoService';

const db = abrirBanco(process.env.DB_PATH ?? join(__dirname, '..', 'data', 'chamaflow.db'));
db.exec("DELETE FROM chamados; DELETE FROM sqlite_sequence WHERE name = 'chamados';");

const repositorio = new SqliteChamadoRepository(db);
const horasAtras = (h: number) => new ChamadoService(repositorio, () => new Date(Date.now() - h * 3_600_000));
const agora = horasAtras(0);

// Aberto há 6h com SLA de 4h: aparece como atrasado.
horasAtras(6).abrir({ titulo: 'Sistema de vendas fora do ar', descricao: 'Nenhum caixa consegue registrar vendas.', solicitante: 'Marina Souza', prioridade: 'ALTA' });

const impressora = horasAtras(2).abrir({ titulo: 'Impressora não imprime', descricao: 'A impressora do financeiro acusa falta de conexão.', solicitante: 'Carlos Lima', prioridade: 'MEDIA' });
agora.mudarStatus(impressora.id, { status: 'EM_ANDAMENTO', responsavel: 'Ana Técnica' });

const senha = horasAtras(5).abrir({ titulo: 'Redefinir senha de e-mail', descricao: 'Usuário perdeu o acesso à caixa de e-mail.', solicitante: 'Paula Reis', prioridade: 'MEDIA' });
agora.mudarStatus(senha.id, { status: 'EM_ANDAMENTO', responsavel: 'Bruno Suporte' });
agora.mudarStatus(senha.id, { status: 'RESOLVIDO', solucao: 'Senha redefinida e acesso confirmado com a usuária.' });

agora.abrir({ titulo: 'Instalar editor de código', descricao: 'Preciso do editor no notebook novo.', solicitante: 'Diego Alves', prioridade: 'BAIXA' });

console.log('Dados de demonstração criados: 4 chamados.');

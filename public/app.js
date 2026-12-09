const API = '/api/chamados';
const ROTULOS = {
  ABERTO: 'Aberto', EM_ANDAMENTO: 'Em andamento', RESOLVIDO: 'Resolvido', FECHADO: 'Fechado',
  ALTA: 'Alta', MEDIA: 'Média', BAIXA: 'Baixa',
};

const $ = (seletor) => document.querySelector(seletor);
const dialogo = $('#dialogo');
const formulario = $('#formulario');
let idEmEdicao = null;

async function requisitar(url, metodo = 'GET', corpo) {
  const resposta = await fetch(url, {
    method: metodo,
    headers: corpo ? { 'Content-Type': 'application/json' } : {},
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (resposta.status === 204) return null;
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro);
  return dados;
}

// textContent evita que texto digitado pelo usuário seja interpretado como HTML (XSS).
function elemento(tag, texto, classe) {
  const el = document.createElement(tag);
  if (texto) el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function botao(rotulo, aoClicar, classe) {
  const el = elemento('button', rotulo, classe);
  el.type = 'button';
  el.addEventListener('click', aoClicar);
  return el;
}

function mostrarErro(mensagem) {
  $('#mensagem').textContent = mensagem;
  $('#mensagem').hidden = !mensagem;
}

async function executar(acao) {
  mostrarErro('');
  try {
    await acao();
    await carregar();
  } catch (erro) {
    mostrarErro(erro.message);
  }
}

const mudarStatus = (id, corpo) => executar(() => requisitar(`${API}/${id}/status`, 'PATCH', corpo));

function iniciar(chamado) {
  const responsavel = prompt('Quem vai atender este chamado?', chamado.responsavel ?? '');
  if (responsavel !== null) mudarStatus(chamado.id, { status: 'EM_ANDAMENTO', responsavel });
}

function resolver(chamado) {
  const solucao = prompt('Descreva a solução aplicada (mínimo de 10 caracteres):');
  if (solucao !== null) mudarStatus(chamado.id, { status: 'RESOLVIDO', solucao });
}

function excluir(chamado) {
  if (confirm(`Excluir o chamado #${chamado.id}?`)) {
    executar(() => requisitar(`${API}/${chamado.id}`, 'DELETE'));
  }
}

function acoesDo(chamado) {
  const editar = botao('Editar', () => abrirFormulario(chamado), 'secundario');
  switch (chamado.status) {
    case 'ABERTO':
      return [botao('Iniciar atendimento', () => iniciar(chamado)), editar,
        botao('Excluir', () => excluir(chamado), 'perigo')];
    case 'EM_ANDAMENTO':
      return [botao('Resolver', () => resolver(chamado)), editar];
    case 'RESOLVIDO':
      return [botao('Fechar', () => mudarStatus(chamado.id, { status: 'FECHADO' })),
        botao('Reabrir', () => mudarStatus(chamado.id, { status: 'EM_ANDAMENTO' }), 'secundario')];
    default:
      return [];
  }
}

function cartao(chamado) {
  const el = elemento('article', '', chamado.atrasado ? 'cartao atrasado' : 'cartao');
  const selos = elemento('div');
  selos.append(
    elemento('span', ROTULOS[chamado.status], 'selo'),
    elemento('span', ROTULOS[chamado.prioridade], `selo ${chamado.prioridade}`),
  );
  if (chamado.atrasado) selos.append(elemento('span', 'SLA estourado', 'selo ATRASADO'));

  el.append(
    selos,
    elemento('h3', `#${chamado.id} · ${chamado.titulo}`),
    elemento('p', chamado.descricao),
    elemento('p', `Solicitante: ${chamado.solicitante} · Prazo: ${new Date(chamado.prazoEm).toLocaleString('pt-BR')}`, 'meta'),
  );
  if (chamado.responsavel) el.append(elemento('p', `Responsável: ${chamado.responsavel}`, 'meta'));
  if (chamado.solucao) el.append(elemento('p', `Solução: ${chamado.solucao}`, 'meta'));

  const acoes = elemento('div', '', 'acoes');
  acoes.append(...acoesDo(chamado));
  el.append(acoes);
  return el;
}

function desenharResumo(todos) {
  const indicadores = [
    ['Abertos', todos.filter((c) => c.status === 'ABERTO').length],
    ['Em andamento', todos.filter((c) => c.status === 'EM_ANDAMENTO').length],
    ['Resolvidos', todos.filter((c) => c.status === 'RESOLVIDO').length],
    ['SLA estourado', todos.filter((c) => c.atrasado).length],
  ];
  $('#resumo').replaceChildren(...indicadores.map(([nome, total]) => {
    const el = elemento('div', '', 'indicador');
    el.append(elemento('strong', String(total)), elemento('span', nome));
    return el;
  }));
}

async function carregar() {
  const filtros = new URLSearchParams();
  const status = $('#filtro-status').value;
  const prioridade = $('#filtro-prioridade').value;
  if (status) filtros.set('status', status);
  if (prioridade) filtros.set('prioridade', prioridade);

  const [todos, filtrados] = await Promise.all([
    requisitar(API),
    requisitar(`${API}?${filtros}`),
  ]);
  desenharResumo(todos);
  $('#lista').replaceChildren(
    ...(filtrados.length ? filtrados.map(cartao) : [elemento('p', 'Nenhum chamado encontrado.', 'meta')]),
  );
}

function abrirFormulario(chamado) {
  idEmEdicao = chamado?.id ?? null;
  formulario.reset();
  $('#erro-formulario').hidden = true;
  $('#titulo-dialogo').textContent = chamado ? `Editar chamado #${chamado.id}` : 'Novo chamado';
  if (chamado) {
    for (const campo of ['titulo', 'descricao', 'solicitante', 'prioridade']) {
      formulario.elements[campo].value = chamado[campo];
    }
  }
  dialogo.showModal();
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const corpo = Object.fromEntries(new FormData(formulario));
  try {
    if (idEmEdicao) await requisitar(`${API}/${idEmEdicao}`, 'PUT', corpo);
    else await requisitar(API, 'POST', corpo);
    dialogo.close();
    await executar(async () => {});
  } catch (erro) {
    $('#erro-formulario').textContent = erro.message;
    $('#erro-formulario').hidden = false;
  }
});

$('#btn-novo').addEventListener('click', () => abrirFormulario());
$('#btn-cancelar').addEventListener('click', () => dialogo.close());
$('#filtro-status').addEventListener('change', () => executar(async () => {}));
$('#filtro-prioridade').addEventListener('change', () => executar(async () => {}));

executar(async () => {});

const prisma = require('./prisma');
const { criarLog } = require('./logService');

function montarDadosColaborador(body) {
  return {
    nome: body.nome?.trim(),
    empresaId: body.empresaId?.trim(),
    cargoId: body.cargoId ? Number(body.cargoId) : null,
    hardskills: Array.isArray(body.hardskills) ? body.hardskills : [],
    softskills: Array.isArray(body.softskills) ? body.softskills : [],
  };
}

async function validarCargoDisponivel(cargoId, colaboradorIgnoradoId = null) {
  if (!cargoId) return;

  const cargo = await prisma.cargo.findUnique({
    where: { id: cargoId },
  });

  if (!cargo) {
    const error = new Error('Cargo nao encontrado.');
    error.statusCode = 404;
    throw error;
  }

  const ocupante = await prisma.colaborador.findUnique({
    where: { cargoId },
  });

  if (ocupante && ocupante.id !== colaboradorIgnoradoId) {
    const error = new Error('Este cargo ja esta ocupado.');
    error.statusCode = 409;
    throw error;
  }
}

async function listarColaboradores() {
  return prisma.colaborador.findMany({
    include: { cargo: true },
    orderBy: { nome: 'asc' },
  });
}

async function criarColaborador(body) {
  const dados = montarDadosColaborador(body);

  if (!dados.nome || !dados.empresaId) {
    const error = new Error('Nome e ID da empresa sao obrigatorios.');
    error.statusCode = 400;
    throw error;
  }

  await validarCargoDisponivel(dados.cargoId);

  const colaborador = await prisma.colaborador.create({
    data: dados,
    include: { cargo: true },
  });

  await criarLog('Novo colaborador criado', `${colaborador.nome}${colaborador.cargo ? ` -> ${colaborador.cargo.nome}` : ''}`, 'sucesso');

  return colaborador;
}

async function atualizarColaborador(id, body) {
  const dados = montarDadosColaborador(body);

  if (!dados.nome || !dados.empresaId) {
    const error = new Error('Nome e ID da empresa sao obrigatorios.');
    error.statusCode = 400;
    throw error;
  }

  const colaboradorAtual = await prisma.colaborador.findUnique({
    where: { id },
    include: { cargo: true },
  });

  if (!colaboradorAtual) {
    const error = new Error('Colaborador nao encontrado.');
    error.statusCode = 404;
    throw error;
  }

  await validarCargoDisponivel(dados.cargoId, id);

  const colaborador = await prisma.colaborador.update({
    where: { id },
    data: dados,
    include: { cargo: true },
  });

  const cargoAntigo = colaboradorAtual.cargo?.nome || 'Sem cargo';
  const cargoNovo = colaborador.cargo?.nome || 'Sem cargo';
  await criarLog('Colaborador atualizado', `${colaborador.nome}: ${cargoAntigo} -> ${cargoNovo}`, 'info');

  return colaborador;
}

async function excluirColaborador(id) {
  const colaborador = await prisma.colaborador.findUnique({
    where: { id },
  });

  if (!colaborador) {
    const error = new Error('Colaborador nao encontrado.');
    error.statusCode = 404;
    throw error;
  }

  await prisma.colaborador.delete({
    where: { id },
  });

  await criarLog('Colaborador removido', colaborador.nome, 'alerta');

  return colaborador;
}

module.exports = {
  listarColaboradores,
  criarColaborador,
  atualizarColaborador,
  excluirColaborador,
};

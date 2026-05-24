const prisma = require('./prisma');
const { criarLog } = require('./logService');

function montarDadosCargo(body) {
  return {
    nome: body.nome?.trim(),
    escolaridade: body.escolaridade?.trim() || null,
    hardskills: Array.isArray(body.hardskills) ? body.hardskills : [],
    softskills: Array.isArray(body.softskills) ? body.softskills : [],
  };
}

function formatarCargo(cargo) {
  return {
    ...cargo,
    status: cargo.colaborador ? 'ocupado' : 'disponivel',
  };
}

async function listarCargos() {
  const cargos = await prisma.cargo.findMany({
    include: {
      colaborador: true,
    },
    orderBy: { nome: 'asc' },
  });

  return cargos.map(formatarCargo);
}

async function criarCargo(body) {
  const dados = montarDadosCargo(body);

  if (!dados.nome) {
    const error = new Error('Nome do cargo e obrigatorio.');
    error.statusCode = 400;
    throw error;
  }

  const cargo = await prisma.cargo.create({
    data: dados,
    include: { colaborador: true },
  });
  await criarLog('Novo cargo criado', cargo.nome, 'sucesso');

  return formatarCargo(cargo);
}

async function atualizarCargo(id, body) {
  const dados = montarDadosCargo(body);

  if (!dados.nome) {
    const error = new Error('Nome do cargo e obrigatorio.');
    error.statusCode = 400;
    throw error;
  }

  const cargoAtual = await prisma.cargo.findUnique({
    where: { id },
  });

  if (!cargoAtual) {
    const error = new Error('Cargo nao encontrado.');
    error.statusCode = 404;
    throw error;
  }

  const cargo = await prisma.cargo.update({
    where: { id },
    data: dados,
    include: { colaborador: true },
  });

  await criarLog('Cargo atualizado', `${cargoAtual.nome} -> ${cargo.nome}`, 'info');

  return formatarCargo(cargo);
}

async function excluirCargo(id) {
  const cargo = await prisma.cargo.findUnique({
    where: { id },
  });

  if (!cargo) {
    const error = new Error('Cargo nao encontrado.');
    error.statusCode = 404;
    throw error;
  }

  await prisma.cargo.delete({
    where: { id },
  });

  await criarLog('Cargo removido', cargo.nome, 'alerta');

  return cargo;
}

async function desatribuirCargo(id) {
  const colaborador = await prisma.colaborador.findUnique({
    where: { cargoId: id },
    include: { cargo: true },
  });

  if (!colaborador) {
    const error = new Error('Este cargo nao esta atribuido a nenhum colaborador.');
    error.statusCode = 404;
    throw error;
  }

  const atualizado = await prisma.colaborador.update({
    where: { id: colaborador.id },
    data: { cargoId: null },
    include: { cargo: true },
  });

  await criarLog('Desatribuicao de cargo', `${colaborador.nome} -> ${colaborador.cargo.nome}`, 'info');

  return atualizado;
}

module.exports = {
  listarCargos,
  criarCargo,
  atualizarCargo,
  excluirCargo,
  desatribuirCargo,
};

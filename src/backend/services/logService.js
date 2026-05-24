const prisma = require('./prisma');

async function criarLog(acao, detalhes = '', tipo = 'info') {
  return prisma.log.create({
    data: {
      acao,
      detalhes,
      tipo,
    },
  });
}

async function listarLogs(filtros = {}) {
  const where = {};

  if (filtros.tipo && filtros.tipo !== 'todos') {
    where.tipo = filtros.tipo;
  }

  if (filtros.inicio || filtros.fim) {
    where.createdAt = {};

    if (filtros.inicio) {
      where.createdAt.gte = new Date(filtros.inicio);
    }

    if (filtros.fim) {
      const fim = new Date(filtros.fim);
      fim.setHours(23, 59, 59, 999);
      where.createdAt.lte = fim;
    }
  }

  return prisma.log.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

module.exports = {
  criarLog,
  listarLogs,
};

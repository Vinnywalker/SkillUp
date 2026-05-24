const prisma = require('./prisma');

function calcularMatch(colaborador, cargo) {
  if (!colaborador || !cargo) return 0;

  const hardCargo = Array.isArray(cargo.hardskills) ? cargo.hardskills : [];
  const softCargo = Array.isArray(cargo.softskills) ? cargo.softskills : [];
  const hardColab = Array.isArray(colaborador.hardskills) ? colaborador.hardskills : [];
  const softColab = Array.isArray(colaborador.softskills) ? colaborador.softskills : [];

  const hardMatch = hardCargo.filter((skill) => hardColab.includes(skill)).length;
  const softMatch = softCargo.filter((skill) => softColab.includes(skill)).length;

  const totalHard = hardCargo.length || 1;
  const totalSoft = softCargo.length || 1;
  const score = (hardMatch / totalHard) * 0.7 + (softMatch / totalSoft) * 0.3;

  return Math.round(score * 100);
}

async function obterPainel() {
  const colaboradores = await prisma.colaborador.findMany({
    include: { cargo: true },
  });

  const matches = colaboradores.map((colaborador) => calcularMatch(colaborador, colaborador.cargo));
  const mediaMatch = matches.length
    ? Math.round(matches.reduce((total, match) => total + match, 0) / matches.length)
    : 0;

  const ranking = colaboradores
    .map((colaborador) => ({
      id: colaborador.id,
      nome: colaborador.nome,
      match: calcularMatch(colaborador, colaborador.cargo),
    }))
    .sort((a, b) => b.match - a.match)
    .slice(0, 5);

  const lacunas = {};

  colaboradores.forEach((colaborador) => {
    const cargo = colaborador.cargo;
    if (!cargo) return;

    const requisitos = [
      ...(Array.isArray(cargo.hardskills) ? cargo.hardskills : []),
      ...(Array.isArray(cargo.softskills) ? cargo.softskills : []),
    ];

    requisitos.forEach((skill) => {
      const possui =
        colaborador.hardskills?.includes(skill) ||
        colaborador.softskills?.includes(skill);

      if (!possui) {
        lacunas[skill] = (lacunas[skill] || 0) + 1;
      }
    });
  });

  const topLacunas = Object.entries(lacunas)
    .map(([skill, quantidade]) => ({ skill, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade)
    .slice(0, 5);

  return {
    totalColaboradores: colaboradores.length,
    mediaMatch,
    ranking,
    topLacunas,
  };
}

module.exports = {
  calcularMatch,
  obterPainel,
};

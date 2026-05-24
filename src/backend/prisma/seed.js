require('dotenv/config');

const bcrypt = require('bcrypt');
const prisma = require('../services/prisma');

async function main() {
  const senhaHash = await bcrypt.hash('admin123', 10);

  await prisma.usuario.upsert({
    where: { usuario: 'admin' },
    update: {},
    create: {
      nome: 'Administrador',
      usuario: 'admin',
      senhaHash,
      role: 'admin',
    },
  });

  await prisma.cargo.createMany({
    data: [
      {
        nome: 'Desenvolvedor',
        escolaridade: 'Superior',
        hardskills: ['React', 'Node.js', 'SQL'],
        softskills: ['Comunicacao', 'Trabalho em equipe'],
      },
      {
        nome: 'Analista',
        escolaridade: 'Superior',
        hardskills: ['Excel Avancado (com VBA)', 'Power BI'],
        softskills: ['Organizacao', 'Pensamento critico'],
      },
      {
        nome: 'Gerente',
        escolaridade: 'Superior',
        hardskills: ['Gestao de Processos (BPM)'],
        softskills: ['Lideranca', 'Comunicacao'],
      },
    ],
    skipDuplicates: true,
  });

  const gerente = await prisma.cargo.findUnique({
    where: { nome: 'Gerente' },
  });

  await prisma.colaborador.upsert({
    where: { empresaId: '001' },
    update: {
      nome: 'Joao',
      hardskills: ['React', 'Git'],
      softskills: ['Comunicacao'],
    },
    create: {
      nome: 'Joao',
      empresaId: '001',
      hardskills: ['React', 'Git'],
      softskills: ['Comunicacao'],
    },
  });

  await prisma.colaborador.upsert({
    where: { empresaId: '002' },
    update: {
      nome: 'Maria',
      hardskills: ['Power BI', 'SQL'],
      softskills: ['Organizacao', 'Trabalho em equipe'],
    },
    create: {
      nome: 'Maria',
      empresaId: '002',
      hardskills: ['Power BI', 'SQL'],
      softskills: ['Organizacao', 'Trabalho em equipe'],
    },
  });

  await prisma.colaborador.upsert({
    where: { empresaId: '003' },
    update: {
      nome: 'Carlos',
      cargoId: gerente?.id || null,
      hardskills: ['Gestao de Processos (BPM)'],
      softskills: ['Lideranca', 'Comunicacao'],
    },
    create: {
      nome: 'Carlos',
      empresaId: '003',
      cargoId: gerente?.id || null,
      hardskills: ['Gestao de Processos (BPM)'],
      softskills: ['Lideranca', 'Comunicacao'],
    },
  });

  console.log('Seed concluido. Login inicial: admin / admin123');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

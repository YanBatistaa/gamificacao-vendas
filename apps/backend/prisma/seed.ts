import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Criar badges
  const badges = [
    {
      name: 'Primeira Venda',
      description: 'Realizou sua primeira venda',
      xpBonus: 50,
      trigger: 'PRIMEIRA_VENDA',
      imageUrl: '🎯',
    },
    {
      name: '100 Ligações',
      description: 'Realizou 100 ligações',
      xpBonus: 100,
      trigger: '100_LIGACOES',
      imageUrl: '📞',
    },
    {
      name: 'Profissional',
      description: 'Alcançou o nível 5',
      xpBonus: 200,
      trigger: 'NIVEL_5',
      imageUrl: '⭐',
    },
    {
      name: 'Closer do Mês',
      description: 'Maior número de vendas no mês',
      xpBonus: 300,
      trigger: 'CLOSER_MES',
      imageUrl: '🏆',
    },
    {
      name: 'Meta Perfeita',
      description: 'Completou todas as metas do período',
      xpBonus: 150,
      trigger: 'META_PERFEITA',
      imageUrl: '💎',
    },
  ];

  for (const badge of badges) {
    const existing = await prisma.badge.findFirst({
      where: { trigger: badge.trigger },
    });

    if (!existing) {
      await prisma.badge.create({
        data: badge,
      });
      console.log(`✅ Badge criada: ${badge.name}`);
    } else {
      console.log(`⏭️  Badge já existe: ${badge.name}`);
    }
  }

  console.log('✅ Seed concluído!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

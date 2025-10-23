import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ActionType } from '@prisma/client';

@Injectable()
export class GamificationService {
  constructor(private prisma: PrismaService) {}

  // Fórmula de XP necessário para subir de nível: 100 * n^1.5
  calculateXpForLevel(level: number): number {
    return Math.floor(100 * Math.pow(level, 1.5));
  }

  // Calcular nível baseado no XP total
  calculateLevel(totalXp: number): number {
    let level = 1;
    let xpRequired = 0;

    while (totalXp >= xpRequired) {
      level++;
      xpRequired += this.calculateXpForLevel(level);
    }

    return level - 1;
  }

  // Calcular XP de uma ação
  getXpForAction(actionType: ActionType, metadata?: any): number {
    const xpMap = {
      LIGACAO: 2,
      VENDA: 25,
      META_DIARIA: 50,
      META_SEMANAL: 150,
      META_MENSAL: 500,
    };

    let baseXp = xpMap[actionType] || 0;

    // Bônus por valor de venda
    if (actionType === 'VENDA' && metadata?.valor) {
      if (metadata.valor >= 10000) {
        baseXp += 75; // Bônus para vendas acima de R$ 10.000
      }
    }

    return baseXp;
  }

  // Registrar ação e atualizar XP/nível do usuário
  async registerAction(
    userId: string,
    actionType: ActionType,
    metadata?: any,
  ) {
    const xpEarned = this.getXpForAction(actionType, metadata);

    // Criar registro da ação
    const action = await this.prisma.action.create({
      data: {
        userId,
        type: actionType,
        xpEarned,
        metadata: metadata || {},
      },
    });

    // Buscar usuário atual
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new Error('Usuário não encontrado');

    const newTotalXp = user.xp + xpEarned;
    const newLevel = this.calculateLevel(newTotalXp);
    const leveledUp = newLevel > user.level;

    // Atualizar usuário
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        xp: newTotalXp,
        level: newLevel,
      },
    });

    // Verificar e conceder badges automaticamente
    if (leveledUp) {
      await this.checkAndGrantBadges(userId, updatedUser);
    }

    return {
      action,
      user: updatedUser,
      xpEarned,
      leveledUp,
      newLevel,
    };
  }

  // Verificar e conceder badges automaticamente
  async checkAndGrantBadges(userId: string, user: any) {
    const badges = await this.prisma.badge.findMany();

    for (const badge of badges) {
      const hasAlready = await this.prisma.userBadge.findUnique({
        where: {
          userId_badgeId: {
            userId,
            badgeId: badge.id,
          },
        },
      });

      if (hasAlready) continue;

      let shouldGrant = false;

      // Lógica de verificação baseada no trigger
      if (badge.trigger === 'PRIMEIRA_VENDA') {
        const vendas = await this.prisma.action.count({
          where: { userId, type: 'VENDA' },
        });
        shouldGrant = vendas >= 1;
      }

      if (badge.trigger === '100_LIGACOES') {
        const ligacoes = await this.prisma.action.count({
          where: { userId, type: 'LIGACAO' },
        });
        shouldGrant = ligacoes >= 100;
      }

      if (badge.trigger === 'NIVEL_5') {
        shouldGrant = user.level >= 5;
      }

      if (shouldGrant) {
        await this.prisma.userBadge.create({
          data: {
            userId,
            badgeId: badge.id,
          },
        });

        // Adicionar XP bônus da badge
        await this.prisma.user.update({
          where: { id: userId },
          data: {
            xp: { increment: badge.xpBonus },
          },
        });
      }
    }
  }

  // Buscar progresso do usuário
  async getUserProgress(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        badges: {
          include: {
            badge: true,
          },
        },
        actions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!user) throw new Error('Usuário não encontrado');

    const currentLevel = user.level;
    const nextLevel = currentLevel + 1;
    const xpForNextLevel = this.calculateXpForLevel(nextLevel);
    
    // Calcular XP acumulado até o nível atual
    let xpForCurrentLevel = 0;
    for (let i = 1; i <= currentLevel; i++) {
      xpForCurrentLevel += this.calculateXpForLevel(i);
    }

    const xpInCurrentLevel = user.xp - xpForCurrentLevel;
    const progressPercentage = Math.floor((xpInCurrentLevel / xpForNextLevel) * 100);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        level: user.level,
        xp: user.xp,
        role: user.role,
      },
      progress: {
        currentLevel,
        nextLevel,
        xpInCurrentLevel,
        xpForNextLevel,
        progressPercentage,
      },
      badges: user.badges.map((ub) => ub.badge),
      recentActions: user.actions,
    };
  }

  // Ranking de usuários
  async getRanking(period: 'day' | 'week' | 'month' | 'all' = 'all') {
    let dateFilter: Date | undefined;

    if (period === 'day') {
      dateFilter = new Date(Date.now() - 24 * 60 * 60 * 1000);
    } else if (period === 'week') {
      dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const users = await this.prisma.user.findMany({
      where: dateFilter
        ? {
            actions: {
              some: {
                createdAt: {
                  gte: dateFilter,
                },
              },
            },
          }
        : {},
      include: {
        actions: dateFilter
          ? {
              where: {
                createdAt: {
                  gte: dateFilter,
                },
              },
            }
          : true,
        badges: {
          include: {
            badge: true,
          },
        },
      },
    });

    const ranking = users
      .map((user) => {
        const xpInPeriod = user.actions.reduce(
          (sum, action) => sum + action.xpEarned,
          0,
        );

        return {
          id: user.id,
          name: user.name,
          level: user.level,
          totalXp: user.xp,
          xpInPeriod,
          badgesCount: user.badges.length,
        };
      })
      .sort((a, b) => {
        if (period === 'all') {
          return b.totalXp - a.totalXp;
        }
        return b.xpInPeriod - a.xpInPeriod;
      })
      .map((user, index) => ({
        ...user,
        position: index + 1,
      }));

    return ranking;
  }
}

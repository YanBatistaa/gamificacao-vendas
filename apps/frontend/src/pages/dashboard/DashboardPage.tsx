import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { gamificationService, authService } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

export const DashboardPage: React.FC = () => {
  const { logout } = useAuthStore();
  const [progress, setProgress] = useState<any>(null);
  const [ranking, setRanking] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('all');

  const loadData = async () => {
    try {
      const [progressData, rankingData] = await Promise.all([
        gamificationService.getProgress(),
        gamificationService.getRanking(period),
      ]);
      setProgress(progressData);
      setRanking(rankingData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [period]);

  const handleAction = async (type: string, metadata?: any) => {
    try {
      await gamificationService.registerAction(type, metadata);
      await loadData();
      alert(`Ação ${type} registrada com sucesso!`);
    } catch (error) {
      console.error('Erro ao registrar ação:', error);
      alert('Erro ao registrar ação');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl font-semibold text-gray-600">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                🎮 Dashboard de Vendas
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Olá, {progress?.user?.name}!
              </p>
            </div>
            <Button variant="outline" onClick={() => authService.logout()}>
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Nível Atual</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">
                  {progress?.user?.level}
                </p>
              </div>
              <div className="text-5xl">🏆</div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">XP Total</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {progress?.user?.xp}
                </p>
              </div>
              <div className="text-5xl">⚡</div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Badges</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {progress?.badges?.length || 0}
                </p>
              </div>
              <div className="text-5xl">🎖️</div>
            </div>
          </Card>
        </div>

        {/* Progress Section */}
        <Card className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Progresso para o Próximo Nível
          </h2>
          <ProgressBar
            value={progress?.progress?.xpInCurrentLevel || 0}
            max={progress?.progress?.xpForNextLevel || 1}
          />
          <div className="mt-4 flex justify-between text-sm text-gray-600">
            <span>Nível {progress?.progress?.currentLevel}</span>
            <span>Nível {progress?.progress?.nextLevel}</span>
          </div>
        </Card>

        {/* Actions */}
        <Card className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Registrar Ações
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button onClick={() => handleAction('LIGACAO')}>
              📞 Ligação (+2 XP)
            </Button>
            <Button
              onClick={() =>
                handleAction('VENDA', { valor: parseFloat(prompt('Valor da venda:') || '0') })
              }
            >
              💰 Venda (+25 XP)
            </Button>
            <Button onClick={() => handleAction('META_DIARIA')}>
              ✅ Meta Diária (+50 XP)
            </Button>
            <Button onClick={() => handleAction('META_SEMANAL')}>
              🎯 Meta Semanal (+150 XP)
            </Button>
          </div>
        </Card>

        {/* Badges */}
        {progress?.badges?.length > 0 && (
          <Card className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Minhas Badges
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {progress.badges.map((badge: any) => (
                <div
                  key={badge.id}
                  className="flex flex-col items-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border-2 border-yellow-200"
                >
                  <div className="text-4xl mb-2">{badge.imageUrl}</div>
                  <p className="font-semibold text-gray-900 text-center">
                    {badge.name}
                  </p>
                  <p className="text-xs text-gray-600 text-center mt-1">
                    {badge.description}
                  </p>
                  <p className="text-xs text-green-600 font-bold mt-2">
                    +{badge.xpBonus} XP
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Ranking */}
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Ranking</h2>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
            >
              <option value="day">Hoje</option>
              <option value="week">Semana</option>
              <option value="month">Mês</option>
              <option value="all">Geral</option>
            </select>
          </div>

          <div className="space-y-3">
            {ranking.map((user: any, index: number) => (
              <div
                key={user.id}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  index < 3
                    ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200'
                    : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`text-2xl font-bold ${
                      index === 0
                        ? 'text-yellow-500'
                        : index === 1
                        ? 'text-gray-400'
                        : index === 2
                        ? 'text-orange-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${user.position}`}
                  </span>
                  <div>
                    <p className="font-semibold text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-600">Nível {user.level}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-600">
                    {period === 'all' ? user.totalXp : user.xpInPeriod} XP
                  </p>
                  <p className="text-xs text-gray-600">
                    {user.badgesCount} badges
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
};

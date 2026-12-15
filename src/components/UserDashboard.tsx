import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  Camera,
  CheckCircle2,
  Flame,
  History,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  Save,
  Shield,
  Trash2,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { DEPARTMENTS, getGameName, getInitials } from '../data/championshipData';
import {
  changePasswordApi,
  deleteRegistrationApi,
  fetchRankingsApi,
  fetchUserDashboardApi,
  updateProfileApi,
} from '../services/api';
import {
  CmsConfig,
  GameId,
  MatchOutcome,
  NavTab,
  RankingEntry,
  User,
  UserDashboardData,
} from '../types';
import {
  FormBadges,
  HorizontalBarChart,
  OutcomeDonutChart,
  ProgressionLineChart,
} from './Charts';
import { GameIcon } from './GameIcons';

interface UserDashboardProps {
  user: User;
  cms: CmsConfig;
  onUserUpdated: (user: User) => void;
  onLogout: () => Promise<void>;
  onNavigate: (tab: NavTab) => void;
  onRegistrationsChanged: () => void;
}

type DashboardSection = 'resumo' | 'historico' | 'classificacao' | 'perfil';

export const UserDashboard: React.FC<UserDashboardProps> = ({
  user,
  cms,
  onUserUpdated,
  onLogout,
  onNavigate,
  onRegistrationsChanged,
}) => {
  const [section, setSection] = useState<DashboardSection>('resumo');
  const [data, setData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // History filters
  const [historyGame, setHistoryGame] = useState<'todos' | GameId>('todos');
  const [historyOutcome, setHistoryOutcome] = useState<'todos' | MatchOutcome>('todos');
  const [cancelingRegId, setCancelingRegId] = useState<string | null>(null);

  // Ranking modality filter
  const [rankingGame, setRankingGame] = useState<'todos' | GameId>('todos');
  const [rankingRows, setRankingRows] = useState<RankingEntry[]>([]);
  const [rankingLoading, setRankingLoading] = useState(false);

  // Profile editing state
  const [fullName, setFullName] = useState(user.fullName);
  const [department, setDepartment] = useState(user.department);
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(user.bio || '');
  const [favoriteGame, setFavoriteGame] = useState<GameId>(user.favoriteGame || 'matraquilhos');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.avatarUrl);
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(undefined);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchUserDashboardApi();
      setData(res);
      setRankingRows(res.leaderboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar o teu painel.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [user.id]);

  useEffect(() => {
    setFullName(user.fullName);
    setDepartment(user.department);
    setPhone(user.phone || '');
    setBio(user.bio || '');
    setFavoriteGame(user.favoriteGame || 'matraquilhos');
    setAvatarPreview(user.avatarUrl);
  }, [user]);

  useEffect(() => {
    if (section !== 'classificacao') return;
    let active = true;
    setRankingLoading(true);
    fetchRankingsApi(rankingGame)
      .then((rows) => {
        if (active) setRankingRows(rows);
      })
      .finally(() => {
        if (active) setRankingLoading(false);
      });
    return () => {
      active = false;
    };
  }, [rankingGame, section]);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setProfileFeedback({ type: 'err', msg: 'A fotografia não pode exceder 3 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
        setAvatarDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    if (fullName.trim().length < 3) {
      setProfileFeedback({ type: 'err', msg: 'O nome deve ter pelo menos 3 caracteres.' });
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateProfileApi({
        fullName: fullName.trim(),
        department,
        phone: phone.trim(),
        bio: bio.trim(),
        favoriteGame,
        avatarDataUrl,
      });
      setAvatarDataUrl(undefined);
      onUserUpdated(updated);
      setProfileFeedback({ type: 'ok', msg: 'Perfil actualizado com sucesso.' });
      loadDashboard();
    } catch (err) {
      setProfileFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Erro ao actualizar perfil.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdFeedback(null);
    if (!currentPassword || !newPassword) {
      setPwdFeedback({ type: 'err', msg: 'Preenche todos os campos de palavra-passe.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdFeedback({ type: 'err', msg: 'As novas palavras-passe não coincidem.' });
      return;
    }
    setSavingPwd(true);
    try {
      const res = await changePasswordApi({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwdFeedback({ type: 'ok', msg: res.message });
    } catch (err) {
      setPwdFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Não foi possível alterar a palavra-passe.',
      });
    } finally {
      setSavingPwd(false);
    }
  };

  const handleCancelRegistration = async (regId: string) => {
    setCancelingRegId(regId);
    try {
      await deleteRegistrationApi(regId);
      onRegistrationsChanged();
      await loadDashboard();
    } finally {
      setCancelingRegId(null);
    }
  };

  const filteredResults = (data?.results || []).filter((r) => {
    const matchGame = historyGame === 'todos' || r.gameId === historyGame;
    const matchOutcome = historyOutcome === 'todos' || r.outcome === historyOutcome;
    return matchGame && matchOutcome;
  });

  const navTabs: { id: DashboardSection; label: string; icon: React.ComponentType<{ size?: number | string }> }[] = [
    { id: 'resumo', label: 'Visão Geral', icon: BarChart3 },
    { id: 'historico', label: 'Resultados & Histórico', icon: History },
    { id: 'classificacao', label: 'Classificação', icon: Trophy },
    { id: 'perfil', label: 'O Meu Perfil', icon: UserIcon },
  ];

  return (
    <>
      {/* TOP PERSONAL HEADER BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f1115] via-[#1c2028] to-[#343a46] pt-8 pb-14 text-white">
        <div
          className="pointer-events-none absolute -top-10 right-[8%] h-[150%] w-52 -skew-x-[28deg] bg-gradient-to-b from-white/10 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white/25"
                />
              ) : (
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-[#111317]">
                  {getInitials(user.fullName)}
                </span>
              )}
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-300">
                  <span>Painel Pessoal</span>
                  <span>·</span>
                  <span>{user.department}</span>
                </div>
                <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Olá, {user.fullName.split(' ')[0]}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('inscricao')}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#111317] transition-all hover:bg-neutral-200"
              >
                <Plus size={15} />
                <span>Nova Inscrição</span>
              </button>
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-all hover:bg-white/20"
                >
                  <Shield size={15} />
                  <span>Área de Administração</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onLogout()}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-200 transition-colors hover:border-white/40 hover:text-white"
              >
                <LogOut size={15} />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 -mt-7 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* SUB-NAVIGATION BAR */}
          <div className="rounded-xl border border-neutral-200/90 bg-white p-1.5 shadow-sm">
            <div className="flex flex-wrap gap-1">
              {navTabs.map((t) => {
                const Icon = t.icon;
                const active = section === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSection(t.id)}
                    className={`inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                      active
                        ? 'bg-[#111317] text-white shadow-xs'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#111317]'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-neutral-200 bg-white">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-neutral-500">
                <Loader2 size={18} className="animate-spin text-[#111317]" />
                <span>A carregar os teus dados...</span>
              </div>
            </div>
          ) : error || !data ? (
            <div className="rounded-xl border border-red-200 bg-white p-6 text-center text-sm font-semibold text-red-700">
              {error || 'Erro ao carregar dados.'}
            </div>
          ) : (
            <>
              {/* ==================== TAB 1: VISÃO GERAL ==================== */}
              {section === 'resumo' && (
                <div className="space-y-6">
                  {/* KPI CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-xl border border-[#111317] bg-[#111317] p-5 text-white shadow-sm">
                      <div className="flex items-center justify-between text-neutral-300">
                        <span className="text-xs font-semibold">Posição no Ranking</span>
                        <Trophy size={17} />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold">
                        #{data.summary.rank}
                        <span className="ml-1 text-xs font-semibold text-neutral-400">
                          de {Math.max(1, data.summary.totalRanked)}
                        </span>
                      </div>
                      <div className="mt-1.5 text-[11px] font-semibold text-neutral-300">
                        {data.summary.pointsToLeader === 0
                          ? 'Liderança actual da tabela'
                          : `A ${data.summary.pointsToLeader} pts do 1.º lugar`}
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200/90 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500">
                        <span className="text-xs font-semibold">Pontos Totais</span>
                        <Award size={17} className="text-[#111317]" />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-[#111317]">
                        {data.summary.points}
                        <span className="ml-1 text-xs font-semibold text-neutral-500">pts</span>
                      </div>
                      <div className="mt-1.5 text-[11px] font-semibold text-neutral-500">
                        {data.summary.wins}V · {data.summary.draws}E · {data.summary.losses}D
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200/90 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500">
                        <span className="text-xs font-semibold">Taxa de Vitória</span>
                        <Activity size={17} className="text-[#111317]" />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-[#111317]">
                        {data.summary.winRate}%
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#eceef2]">
                        <div
                          className="h-full rounded-full bg-[#111317]"
                          style={{ width: `${data.summary.winRate}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200/90 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500">
                        <span className="text-xs font-semibold">Jogos & Sequência</span>
                        <Flame size={17} className="text-[#111317]" />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-[#111317]">
                        {data.summary.played}
                        <span className="ml-1.5 text-xs font-semibold text-neutral-500">
                          {data.summary.played === 1 ? 'jogo' : 'jogos'}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-neutral-500">
                          Série: {data.summary.streak}V
                        </span>
                        <FormBadges form={data.summary.recentForm} />
                      </div>
                    </div>
                  </div>

                  {/* CHARTS ROW */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-extrabold text-[#111317]">
                            Evolução de Pontos
                          </h2>
                          <p className="text-xs text-neutral-500">
                            Progressão acumulada ao longo das jornadas disputadas
                          </p>
                        </div>
                        <span className="rounded-lg bg-[#eceef2] px-2.5 py-1 text-xs font-bold text-[#111317]">
                          {data.progression.length} registos
                        </span>
                      </div>
                      <ProgressionLineChart data={data.progression} />
                    </div>

                    <div className="lg:col-span-5 rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between">
                      <div>
                        <h2 className="text-base font-extrabold text-[#111317]">
                          Distribuição de Resultados
                        </h2>
                        <p className="text-xs text-neutral-500">
                          Balanço global das tuas participações
                        </p>
                      </div>
                      <OutcomeDonutChart
                        wins={data.summary.wins}
                        draws={data.summary.draws}
                        losses={data.summary.losses}
                      />
                      <div className="border-t border-neutral-100 pt-3 flex items-center justify-between text-xs text-neutral-500">
                        <span>Inscrições activas</span>
                        <strong className="text-[#111317]">
                          {data.summary.activeRegistrations}{' '}
                          {data.summary.activeRegistrations === 1 ? 'modalidade' : 'modalidades'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* MODALITY BREAKDOWN + RECENT MATCHES */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                      <h2 className="mb-4 text-base font-extrabold text-[#111317]">
                        Desempenho por Modalidade
                      </h2>
                      <HorizontalBarChart
                        items={data.byModality.map((m) => ({
                          label: getGameName(m.gameId, cms.games),
                          value: m.points,
                          hint:
                            m.played > 0
                              ? `${m.wins}/${m.played} vitórias${m.rank ? ` · #${m.rank}` : ''}`
                              : 'Sem jogos',
                        }))}
                      />
                    </div>

                    <div className="lg:col-span-7 rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-[#111317]">
                          Resultados Recentes
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSection('historico')}
                          className="text-xs font-bold text-[#111317] hover:underline"
                        >
                          Ver histórico completo
                        </button>
                      </div>

                      {data.results.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-neutral-200 bg-[#f7f8fa] p-6 text-center text-xs text-neutral-500">
                          Ainda não tens resultados registados. Assim que jogares, os resultados
                          aparecem aqui automaticamente.
                        </div>
                      ) : (
                        <div className="divide-y divide-neutral-100">
                          {data.results.slice(0, 4).map((r) => (
                            <div
                              key={r.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eceef2] text-[#111317]">
                                  <GameIcon gameId={r.gameId} size={18} />
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-bold text-[#111317]">
                                    vs {r.opponentName}
                                  </div>
                                  <div className="text-xs text-neutral-500">
                                    {getGameName(r.gameId, cms.games)} · {r.stage} · {r.playedAt}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5">
                                <span className="rounded-md bg-[#f4f5f8] px-2.5 py-1 text-xs font-extrabold text-[#111317]">
                                  {r.scoreLabel}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    r.outcome === 'vitoria'
                                      ? 'bg-[#111317] text-white'
                                      : r.outcome === 'empate'
                                        ? 'bg-neutral-400 text-white'
                                        : 'bg-[#e5e8ee] text-neutral-700'
                                  }`}
                                >
                                  {r.outcome === 'vitoria'
                                    ? `+${r.points} pts`
                                    : r.outcome === 'empate'
                                      ? `+${r.points} pt`
                                      : 'Derrota'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 2: RESULTADOS & HISTÓRICO ==================== */}
              {section === 'historico' && (
                <div className="space-y-6">
                  {/* Personal Matches Table */}
                  <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                    <div className="mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#111317]">
                          Histórico de Resultados
                        </h2>
                        <p className="text-xs text-neutral-500">
                          Registo individual de todas as tuas partidas validadas.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={historyGame}
                          onChange={(e) => setHistoryGame(e.target.value as 'todos' | GameId)}
                          className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#111317]"
                        >
                          <option value="todos">Todas as modalidades</option>
                          {cms.games.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={historyOutcome}
                          onChange={(e) =>
                            setHistoryOutcome(e.target.value as 'todos' | MatchOutcome)
                          }
                          className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#111317]"
                        >
                          <option value="todos">Todos os desfechos</option>
                          <option value="vitoria">Vitórias</option>
                          <option value="empate">Empates</option>
                          <option value="derrota">Derrotas</option>
                        </select>
                      </div>
                    </div>

                    {filteredResults.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-neutral-200 bg-[#f7f8fa] py-10 text-center text-sm text-neutral-500">
                        Sem registos para os filtros selecionados.
                      </div>
                    ) : (
                      <div className="-mx-5 sm:mx-0 overflow-x-auto">
                        <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                          <table className="min-w-[640px] w-full border-collapse text-left text-sm">
                            <thead>
                              <tr className="border-b border-neutral-200 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                                <th className="py-2.5 pr-3">Data</th>
                                <th className="py-2.5 px-3">Modalidade</th>
                                <th className="py-2.5 px-3">Fase</th>
                                <th className="py-2.5 px-3">Adversário</th>
                                <th className="py-2.5 px-3 text-center">Marcador</th>
                                <th className="py-2.5 px-3">Resultado</th>
                                <th className="py-2.5 pl-3 text-right">Pontos</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                              {filteredResults.map((r) => (
                                <tr key={r.id} className="hover:bg-neutral-50">
                                  <td className="py-3 pr-3 whitespace-nowrap text-xs font-semibold text-neutral-600">
                                    {r.playedAt}
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#eceef2] px-2.5 py-0.5 text-xs font-bold text-[#111317]">
                                      <GameIcon gameId={r.gameId} size={14} />
                                      {getGameName(r.gameId, cms.games)}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap text-xs text-neutral-600">
                                    {r.stage}
                                  </td>
                                  <td className="py-3 px-3 font-bold text-[#111317]">
                                    <div>{r.opponentName}</div>
                                    {r.notes && (
                                      <div className="text-[11px] font-normal text-neutral-500">
                                        {r.notes}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 text-center font-extrabold text-[#111317]">
                                    {r.scoreLabel}
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    <span
                                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                        r.outcome === 'vitoria'
                                          ? 'bg-[#111317] text-white'
                                          : r.outcome === 'empate'
                                            ? 'bg-neutral-400 text-white'
                                            : 'bg-[#e5e8ee] text-neutral-700'
                                      }`}
                                    >
                                      {r.outcome === 'vitoria'
                                        ? 'Vitória'
                                        : r.outcome === 'empate'
                                          ? 'Empate'
                                          : 'Derrota'}
                                    </span>
                                  </td>
                                  <td className="py-3 pl-3 text-right font-extrabold text-[#111317]">
                                    +{r.points}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Personal Active Registrations */}
                  <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#111317]">
                          As Minhas Inscrições
                        </h2>
                        <p className="text-xs text-neutral-500">
                          Modalidades em que te encontras actualmente inscrito.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('inscricao')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#242830]"
                      >
                        <Plus size={14} />
                        <span>Inscrever noutra modalidade</span>
                      </button>
                    </div>

                    {data.registrations.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-neutral-200 bg-[#f7f8fa] py-8 text-center text-sm text-neutral-500">
                        Ainda não tens inscrições activas nesta edição.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {data.registrations.map((reg) => (
                          <div
                            key={reg.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-[#f7f8fa] p-4"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#111317] border border-neutral-200">
                                <GameIcon gameId={reg.gameId} size={19} />
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <strong className="text-sm font-extrabold text-[#111317] truncate">
                                    {getGameName(reg.gameId, cms.games)}
                                  </strong>
                                  <span className="rounded bg-[#111317] px-2 py-0.5 text-[10px] font-bold text-white">
                                    {reg.status}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-xs text-neutral-500">
                                  {reg.code} ·{' '}
                                  {reg.partnerName
                                    ? `Dupla com ${reg.partnerName}`
                                    : reg.experienceLevel
                                      ? `Nível ${reg.experienceLevel}`
                                      : 'Participação individual'}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={cancelingRegId === reg.id}
                              onClick={() => handleCancelRegistration(reg.id)}
                              title="Cancelar inscrição"
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 transition-colors hover:border-red-300 hover:text-red-600"
                            >
                              {cancelingRegId === reg.id ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Trash2 size={14} />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ==================== TAB 3: CLASSIFICAÇÃO ==================== */}
              {section === 'classificacao' && (
                <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold text-[#111317]">
                        Posição na Classificação
                      </h2>
                      <p className="text-xs text-neutral-500">
                        A tua linha surge destacada na tabela oficial.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'todos' as const, label: 'Geral' },
                        ...cms.games.map((g) => ({ id: g.id, label: g.name })),
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setRankingGame(item.id)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                            rankingGame === item.id
                              ? 'border-[#111317] bg-[#111317] text-white'
                              : 'border-neutral-300 bg-white text-neutral-600 hover:border-[#111317]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {rankingLoading ? (
                    <div className="py-10 text-center text-sm text-neutral-500">
                      A carregar tabela...
                    </div>
                  ) : (
                    <div className="-mx-5 sm:mx-0 overflow-x-auto">
                      <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                        <table className="min-w-[600px] w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-neutral-200 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                              <th className="py-2.5 pr-3">Pos.</th>
                              <th className="py-2.5 px-3">Participante</th>
                              <th className="py-2.5 px-3">Departamento</th>
                              <th className="py-2.5 px-3 text-center">Jogos</th>
                              <th className="py-2.5 px-3 text-center">Eficácia</th>
                              <th className="py-2.5 px-3">Forma</th>
                              <th className="py-2.5 pl-3 text-right">Pontos</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100">
                            {rankingRows.map((row) => {
                              const isMe = row.userId === user.id;
                              return (
                                <tr
                                  key={row.userId}
                                  className={isMe ? 'bg-[#111317] text-white' : 'hover:bg-neutral-50'}
                                >
                                  <td className="py-3 pr-3 font-extrabold">#{row.rank}</td>
                                  <td className="py-3 px-3 font-bold">
                                    {row.fullName}{' '}
                                    {isMe && (
                                      <span className="ml-1.5 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                                        Tu
                                      </span>
                                    )}
                                  </td>
                                  <td
                                    className={`py-3 px-3 ${
                                      isMe ? 'text-neutral-300' : 'text-neutral-600'
                                    }`}
                                  >
                                    {row.department}
                                  </td>
                                  <td className="py-3 px-3 text-center font-bold">{row.played}</td>
                                  <td className="py-3 px-3 text-center font-bold">
                                    {row.winRate}%
                                  </td>
                                  <td className="py-3 px-3">
                                    <FormBadges form={row.recentForm} />
                                  </td>
                                  <td className="py-3 pl-3 text-right font-extrabold">
                                    {row.points}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== TAB 4: PERFIL ==================== */}
              {section === 'perfil' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Profile Details Form */}
                  <div className="lg:col-span-7 rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                    <h2 className="mb-1 text-base sm:text-lg font-extrabold text-[#111317]">
                      Dados Pessoais
                    </h2>
                    <p className="mb-5 text-xs text-neutral-500">
                      Mantém o teu perfil actualizado nos Campeonatos Internos.
                    </p>

                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      {/* Avatar picker */}
                      <div className="flex items-center gap-4">
                        {avatarPreview ? (
                          <img
                            src={avatarPreview}
                            alt={fullName}
                            className="h-16 w-16 rounded-2xl object-cover border border-neutral-200"
                          />
                        ) : (
                          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111317] text-lg font-extrabold text-white">
                            {getInitials(fullName)}
                          </span>
                        )}
                        <div>
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-bold text-[#111317] transition-colors hover:border-[#111317]">
                            <Camera size={14} />
                            <span>Alterar fotografia</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={handleAvatarFile}
                              className="sr-only"
                            />
                          </label>
                          <p className="mt-1 text-[11px] text-neutral-500">
                            PNG, JPG ou WEBP até 3 MB.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#111317]">
                            Nome completo
                          </label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#111317]">
                            E-mail (identificador)
                          </label>
                          <input
                            type="email"
                            value={user.email}
                            disabled
                            className="h-10 w-full rounded-lg border border-neutral-200 bg-neutral-100 px-3 text-sm text-neutral-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#111317]">
                            Departamento
                          </label>
                          <select
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                          >
                            {DEPARTMENTS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#111317]">
                            Modalidade preferida
                          </label>
                          <select
                            value={favoriteGame}
                            onChange={(e) => setFavoriteGame(e.target.value as GameId)}
                            className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                          >
                            {cms.games.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#111317]">
                          Contacto telefónico
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+351 9XX XXX XXX"
                          className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#111317]">
                          Nota / Apresentação
                        </label>
                        <textarea
                          rows={3}
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Breve apresentação pessoal ou modalidade favorita..."
                          className="w-full rounded-lg border border-neutral-300 p-3 text-sm font-medium text-[#111317] outline-none focus:border-[#111317]"
                        />
                      </div>

                      {profileFeedback && (
                        <div
                          className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                            profileFeedback.type === 'ok'
                              ? 'bg-[#f4f5f8] text-[#111317] border border-neutral-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {profileFeedback.msg}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-bold text-white hover:bg-[#242830] disabled:opacity-60"
                      >
                        {savingProfile ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        <span>Guardar Alterações</span>
                      </button>
                    </form>
                  </div>

                  {/* Security & Password Change */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                      <div className="mb-4 flex items-center gap-2">
                        <KeyRound size={18} className="text-[#111317]" />
                        <h2 className="text-base font-extrabold text-[#111317]">
                          Alterar Palavra-passe
                        </h2>
                      </div>

                      <form onSubmit={handleChangePassword} className="space-y-3.5">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#111317]">
                            Palavra-passe actual
                          </label>
                          <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm outline-none focus:border-[#111317]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#111317]">
                            Nova palavra-passe
                          </label>
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Mínimo 8 caracteres (letras e números)"
                            required
                            className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm outline-none focus:border-[#111317]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-[#111317]">
                            Confirmar nova palavra-passe
                          </label>
                          <input
                            type="password"
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            required
                            className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm outline-none focus:border-[#111317]"
                          />
                        </div>

                        {pwdFeedback && (
                          <div
                            className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                              pwdFeedback.type === 'ok'
                                ? 'bg-[#f4f5f8] text-[#111317] border border-neutral-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {pwdFeedback.msg}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={savingPwd}
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-4 text-xs sm:text-sm font-bold text-white hover:bg-[#242830] disabled:opacity-60"
                        >
                          {savingPwd ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                          <span>Actualizar Palavra-passe</span>
                        </button>
                      </form>
                    </div>

                    <div className="rounded-xl border border-neutral-200/90 bg-white p-5 shadow-sm text-xs text-neutral-600 space-y-2">
                      <div className="flex items-center gap-2 font-bold text-[#111317]">
                        <Calendar size={15} />
                        <span>Informação da Conta</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Nível de acesso</span>
                        <strong className="text-[#111317]">
                          {user.role === 'admin' ? 'Administrador' : 'Participante'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Conta criada em</span>
                        <strong className="text-[#111317]">{user.createdAt.slice(0, 10)}</strong>
                      </div>
                      {user.lastLoginAt && (
                        <div className="flex justify-between">
                          <span>Último acesso</span>
                          <strong className="text-[#111317]">
                            {user.lastLoginAt.replace('T', ' ').slice(0, 16)}
                          </strong>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
};

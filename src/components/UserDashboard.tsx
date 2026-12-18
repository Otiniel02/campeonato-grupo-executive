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
import { COMPANIES, DEPARTMENTS, getGameName, getInitials } from '../data/championshipData';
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
import { QuickNavBar } from './QuickNavBar';

interface UserDashboardProps {
  user: User;
  cms: CmsConfig;
  requestedSection?: DashboardSection;
  sectionRequestSeq?: number;
  onUserUpdated: (user: User) => void;
  onLogout: () => Promise<void>;
  onNavigate: (tab: NavTab) => void;
  onGoToRegister: (gameId?: GameId) => void;
  onRegistrationsChanged: () => void;
}

export type DashboardSection = 'resumo' | 'historico' | 'classificacao' | 'perfil';

export const UserDashboard: React.FC<UserDashboardProps> = ({
  user,
  cms,
  requestedSection = 'resumo',
  sectionRequestSeq = 0,
  onUserUpdated,
  onLogout,
  onNavigate,
  onGoToRegister,
  onRegistrationsChanged,
}) => {
  const [section, setSection] = useState<DashboardSection>(requestedSection);
  const [data, setData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [historyGame, setHistoryGame] = useState<'todos' | GameId>('todos');
  const [historyOutcome, setHistoryOutcome] = useState<'todos' | MatchOutcome>('todos');
  const [cancelingRegId, setCancelingRegId] = useState<string | null>(null);

  const [rankingGame, setRankingGame] = useState<'todos' | GameId>('todos');
  const [rankingRows, setRankingRows] = useState<RankingEntry[]>([]);
  const [rankingLoading, setRankingLoading] = useState(false);

  const [fullName, setFullName] = useState(user.fullName);
  const [company, setCompany] = useState(user.company || COMPANIES[0]);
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
    setSection(requestedSection);
  }, [requestedSection, sectionRequestSeq]);

  useEffect(() => {
    setFullName(user.fullName);
    setCompany(user.company || COMPANIES[0]);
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
        company,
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

  const navTabs: {
    id: DashboardSection;
    label: string;
    icon: React.ComponentType<{ size?: number | string }>;
  }[] = [
    { id: 'resumo', label: 'Visão Geral', icon: BarChart3 },
    { id: 'historico', label: 'Resultados & Histórico', icon: History },
    { id: 'classificacao', label: 'Classificação', icon: Trophy },
    { id: 'perfil', label: 'O Meu Perfil', icon: UserIcon },
  ];

  return (
    <div className="relative flex-1 overflow-hidden bg-[#07080a] text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* TOP PERSONAL HEADER */}
      <section className="relative z-10 border-b border-white/10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white/25"
                />
              ) : (
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-base font-extrabold text-[#08090c]">
                  {getInitials(user.fullName)}
                </span>
              )}
              <div>
                <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  <span>Minhas Estatísticas</span>
                  {user.company && (
                    <>
                      <span>·</span>
                      <span className="text-neutral-200">{user.company}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{user.department}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Olá, {user.fullName.split(' ')[0]}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onGoToRegister()}
                className="btn-metallic inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold text-[#08090c]"
              >
                <Plus size={14} />
                <span>Nova Inscrição</span>
              </button>
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:border-white/50 hover:bg-white/[0.12]"
                >
                  <Shield size={14} />
                  <span>Administração</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onLogout()}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-semibold text-neutral-300 hover:border-white/40 hover:text-white"
              >
                <LogOut size={14} />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {/* SUB-NAVIGATION BAR */}
          <div className="rounded-2xl border border-white/12 bg-[#111318] p-1.5">
            <div className="flex flex-wrap gap-1">
              {navTabs.map((t) => {
                const Icon = t.icon;
                const active = section === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSection(t.id)}
                    className={`inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                      active
                        ? 'bg-white text-[#08090c] shadow-sm'
                        : 'text-neutral-400 hover:bg-white/[0.06] hover:text-white'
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
            <div className="flex h-64 items-center justify-center rounded-2xl border border-white/12 bg-[#111318]">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-neutral-400">
                <Loader2 size={18} className="animate-spin text-white" />
                <span>A carregar os teus dados...</span>
              </div>
            </div>
          ) : error || !data ? (
            <div className="rounded-2xl border border-white/20 bg-[#111318] p-6 text-center text-sm font-semibold text-white">
              {error || 'Erro ao carregar dados.'}
            </div>
          ) : (
            <>
              {/* ==================== TAB 1: VISÃO GERAL ==================== */}
              {section === 'resumo' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-white/30 bg-white/[0.08] p-5">
                      <div className="flex items-center justify-between text-neutral-300">
                        <span className="text-xs font-semibold">Posição no Ranking</span>
                        <Trophy size={17} />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white">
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

                    <div className="rounded-2xl border border-white/12 bg-[#111318] p-5">
                      <div className="flex items-center justify-between text-neutral-400">
                        <span className="text-xs font-semibold">Pontos Totais</span>
                        <Award size={17} className="text-white" />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white">
                        {data.summary.points}
                        <span className="ml-1 text-xs font-semibold text-neutral-400">pts</span>
                      </div>
                      <div className="mt-1.5 text-[11px] font-semibold text-neutral-400">
                        {data.summary.wins}V · {data.summary.draws}E · {data.summary.losses}D
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/12 bg-[#111318] p-5">
                      <div className="flex items-center justify-between text-neutral-400">
                        <span className="text-xs font-semibold">Taxa de Vitória</span>
                        <Activity size={17} className="text-white" />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white">
                        {data.summary.winRate}%
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-white"
                          style={{ width: `${data.summary.winRate}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/12 bg-[#111318] p-5">
                      <div className="flex items-center justify-between text-neutral-400">
                        <span className="text-xs font-semibold">Jogos & Sequência</span>
                        <Flame size={17} className="text-white" />
                      </div>
                      <div className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white">
                        {data.summary.played}
                        <span className="ml-1.5 text-xs font-semibold text-neutral-400">
                          {data.summary.played === 1 ? 'jogo' : 'jogos'}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-neutral-400">
                          Série: {data.summary.streak}V
                        </span>
                        <FormBadges form={data.summary.recentForm} dark />
                      </div>
                    </div>
                  </div>

                  {/* CHARTS ROW */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-extrabold text-white">Evolução de Pontos</h2>
                          <p className="text-xs text-neutral-400">
                            Progressão acumulada ao longo das jornadas disputadas
                          </p>
                        </div>
                        <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs font-bold text-neutral-200">
                          {data.progression.length} registos
                        </span>
                      </div>
                      <ProgressionLineChart data={data.progression} dark />
                    </div>

                    <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6 flex flex-col justify-between">
                      <div>
                        <h2 className="text-base font-extrabold text-white">
                          Distribuição de Resultados
                        </h2>
                        <p className="text-xs text-neutral-400">
                          Balanço global das tuas participações
                        </p>
                      </div>
                      <OutcomeDonutChart
                        wins={data.summary.wins}
                        draws={data.summary.draws}
                        losses={data.summary.losses}
                        dark
                      />
                      <div className="border-t border-white/10 pt-3 space-y-2">
                        <div className="flex items-center justify-between text-xs text-neutral-400">
                          <span>Inscrições activas</span>
                          <strong className="text-white">
                            {data.summary.activeRegistrations}{' '}
                            {data.summary.activeRegistrations === 1 ? 'modalidade' : 'modalidades'}
                          </strong>
                        </div>
                        {data.registrations.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {data.registrations.map((reg) => (
                              <span
                                key={reg.id}
                                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-white"
                              >
                                <GameIcon gameId={reg.gameId} size={12} />
                                <span>{getGameName(reg.gameId, cms.games)}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* MODALITY BREAKDOWN + RECENT MATCHES */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                      <h2 className="mb-4 text-base font-extrabold text-white">
                        Desempenho por Modalidade
                      </h2>
                      <HorizontalBarChart
                        dark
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

                    <div className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-white">Resultados Recentes</h2>
                        <button
                          type="button"
                          onClick={() => setSection('historico')}
                          className="text-xs font-bold text-neutral-300 hover:text-white hover:underline"
                        >
                          Ver histórico completo
                        </button>
                      </div>

                      {data.results.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-center text-xs text-neutral-400">
                          Ainda não tens resultados registados. Assim que jogares, os resultados
                          aparecem aqui automaticamente.
                        </div>
                      ) : (
                        <div className="divide-y divide-white/8">
                          {data.results.slice(0, 4).map((r) => (
                            <div
                              key={r.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-white">
                                  <GameIcon gameId={r.gameId} size={18} />
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-bold text-white">
                                    vs {r.opponentName}
                                  </div>
                                  <div className="text-xs text-neutral-400">
                                    {getGameName(r.gameId, cms.games)} · {r.stage} · {r.playedAt}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5">
                                <span className="rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs font-extrabold text-white">
                                  {r.scoreLabel}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    r.outcome === 'vitoria'
                                      ? 'bg-white text-[#08090c]'
                                      : r.outcome === 'empate'
                                        ? 'bg-neutral-500 text-white'
                                        : 'bg-white/10 text-neutral-300'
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
                  <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                    <div className="mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-white">
                          Histórico de Resultados
                        </h2>
                        <p className="text-xs text-neutral-400">
                          Registo individual de todas as tuas partidas validadas.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={historyGame}
                          onChange={(e) => setHistoryGame(e.target.value as 'todos' | GameId)}
                          className="h-9 rounded-full border border-white/15 bg-[#171a22] px-3 text-xs font-semibold text-white"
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
                          className="h-9 rounded-full border border-white/15 bg-[#171a22] px-3 text-xs font-semibold text-white"
                        >
                          <option value="todos">Todos os desfechos</option>
                          <option value="vitoria">Vitórias</option>
                          <option value="empate">Empates</option>
                          <option value="derrota">Derrotas</option>
                        </select>
                      </div>
                    </div>

                    {filteredResults.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.03] py-10 text-center text-sm text-neutral-400">
                        Sem registos para os filtros selecionados.
                      </div>
                    ) : (
                      <div className="-mx-5 sm:mx-0 overflow-x-auto">
                        <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                          <table className="min-w-[640px] w-full border-collapse text-left text-sm">
                            <thead>
                              <tr className="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                                <th className="py-2.5 pr-3">Data</th>
                                <th className="py-2.5 px-3">Modalidade</th>
                                <th className="py-2.5 px-3">Fase</th>
                                <th className="py-2.5 px-3">Adversário</th>
                                <th className="py-2.5 px-3 text-center">Marcador</th>
                                <th className="py-2.5 px-3">Resultado</th>
                                <th className="py-2.5 pl-3 text-right">Pontos</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/8">
                              {filteredResults.map((r) => (
                                <tr key={r.id} className="hover:bg-white/[0.03]">
                                  <td className="py-3 pr-3 whitespace-nowrap text-xs font-semibold text-neutral-400">
                                    {r.playedAt}
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 text-xs font-bold text-white">
                                      <GameIcon gameId={r.gameId} size={14} />
                                      {getGameName(r.gameId, cms.games)}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap text-xs text-neutral-400">
                                    {r.stage}
                                  </td>
                                  <td className="py-3 px-3 font-bold text-white">
                                    <div>{r.opponentName}</div>
                                    {r.notes && (
                                      <div className="text-[11px] font-normal text-neutral-400">
                                        {r.notes}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 text-center font-extrabold text-white">
                                    {r.scoreLabel}
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    <span
                                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                        r.outcome === 'vitoria'
                                          ? 'bg-white text-[#08090c]'
                                          : r.outcome === 'empate'
                                            ? 'bg-neutral-500 text-white'
                                            : 'bg-white/10 text-neutral-300'
                                      }`}
                                    >
                                      {r.outcome === 'vitoria'
                                        ? 'Vitória'
                                        : r.outcome === 'empate'
                                          ? 'Empate'
                                          : 'Derrota'}
                                    </span>
                                  </td>
                                  <td className="py-3 pl-3 text-right font-extrabold text-white">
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
                  <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-white">
                          As Minhas Inscrições
                        </h2>
                        <p className="text-xs text-neutral-400">
                          Modalidades em que te encontras actualmente inscrito.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onGoToRegister()}
                        className="btn-metallic inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold text-[#08090c]"
                      >
                        <Plus size={14} />
                        <span>Inscrever noutra modalidade</span>
                      </button>
                    </div>

                    {data.registrations.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.03] py-8 text-center text-sm text-neutral-400">
                        Ainda não tens inscrições activas nesta edição.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {data.registrations.map((reg) => (
                          <div
                            key={reg.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.03] p-4"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white">
                                <GameIcon gameId={reg.gameId} size={19} />
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <strong className="text-sm font-extrabold text-white truncate">
                                    {getGameName(reg.gameId, cms.games)}
                                  </strong>
                                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#08090c]">
                                    {reg.status}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-xs text-neutral-400">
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
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-neutral-400 transition-colors hover:border-white/50 hover:text-white"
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
                <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold text-white">
                        Posição na Classificação
                      </h2>
                      <p className="text-xs text-neutral-400">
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
                          className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                            rankingGame === item.id
                              ? 'border-white bg-white text-[#08090c]'
                              : 'border-white/15 bg-white/[0.04] text-neutral-300 hover:border-white/40 hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {rankingLoading ? (
                    <div className="py-10 text-center text-sm text-neutral-400">
                      A carregar tabela...
                    </div>
                  ) : (
                    <div className="-mx-5 sm:mx-0 overflow-x-auto">
                      <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                        <table className="min-w-[600px] w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                              <th className="py-2.5 pr-3">Pos.</th>
                              <th className="py-2.5 px-3">Participante</th>
                              <th className="py-2.5 px-3">Departamento</th>
                              <th className="py-2.5 px-3 text-center">Jogos</th>
                              <th className="py-2.5 px-3 text-center">Eficácia</th>
                              <th className="py-2.5 px-3">Forma</th>
                              <th className="py-2.5 pl-3 text-right">Pontos</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/8">
                            {rankingRows.map((row) => {
                              const isMe = row.userId === user.id;
                              return (
                                <tr
                                  key={row.userId}
                                  className={
                                    isMe
                                      ? 'bg-white text-[#08090c]'
                                      : 'text-white hover:bg-white/[0.03]'
                                  }
                                >
                                  <td className="py-3 pr-3 font-extrabold">#{row.rank}</td>
                                  <td className="py-3 px-3 font-bold">
                                    {row.fullName}{' '}
                                    {isMe && (
                                      <span className="ml-1.5 rounded bg-[#08090c] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                        Tu
                                      </span>
                                    )}
                                  </td>
                                  <td
                                    className={`py-3 px-3 ${
                                      isMe ? 'text-neutral-700' : 'text-neutral-400'
                                    }`}
                                  >
                                    {row.department}
                                  </td>
                                  <td className="py-3 px-3 text-center font-bold">{row.played}</td>
                                  <td className="py-3 px-3 text-center font-bold">
                                    {row.winRate}%
                                  </td>
                                  <td className="py-3 px-3">
                                    <FormBadges form={row.recentForm} dark={!isMe} />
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
                  <div className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                    <h2 className="mb-1 text-base sm:text-lg font-extrabold text-white">
                      Dados Pessoais
                    </h2>
                    <p className="mb-5 text-xs text-neutral-400">
                      Mantém o teu perfil actualizado nas Competições Internas.
                    </p>

                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div className="flex items-center gap-4">
                        {avatarPreview ? (
                          <img
                            src={avatarPreview}
                            alt={fullName}
                            className="h-16 w-16 rounded-2xl object-cover border border-white/20"
                          />
                        ) : (
                          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-[#08090c]">
                            {getInitials(fullName)}
                          </span>
                        )}
                        <div>
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:border-white/50">
                            <Camera size={14} />
                            <span>Alterar fotografia</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={handleAvatarFile}
                              className="sr-only"
                            />
                          </label>
                          <p className="mt-1 text-[11px] text-neutral-400">
                            PNG, JPG ou WEBP até 3 MB.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            Nome completo
                          </label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            E-mail (identificador)
                          </label>
                          <input
                            type="email"
                            value={user.email}
                            disabled
                            className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.02] px-3 text-sm text-neutral-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            Empresa
                          </label>
                          <select
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className="h-10 w-full rounded-xl border border-white/15 bg-[#171a22] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                          >
                            {!COMPANIES.includes(company) && company && (
                              <option value={company}>{company}</option>
                            )}
                            {COMPANIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            Departamento
                          </label>
                          <select
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className="h-10 w-full rounded-xl border border-white/15 bg-[#171a22] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                          >
                            {!DEPARTMENTS.includes(department) && department && (
                              <option value={department}>{department}</option>
                            )}
                            {DEPARTMENTS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            Modalidade preferida
                          </label>
                          <select
                            value={favoriteGame}
                            onChange={(e) => setFavoriteGame(e.target.value as GameId)}
                            className="h-10 w-full rounded-xl border border-white/15 bg-[#171a22] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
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
                        <label className="mb-1 block text-xs font-bold text-neutral-200">
                          Contacto telefónico
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+351 9XX XXX XXX"
                          className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-neutral-200">
                          Nota / Apresentação
                        </label>
                        <textarea
                          rows={3}
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Breve apresentação pessoal ou modalidade favorita..."
                          className="w-full rounded-xl border border-white/15 bg-white/[0.05] p-3 text-sm font-medium text-white placeholder-neutral-500 outline-none focus:border-white/60"
                        />
                      </div>

                      {profileFeedback && (
                        <div className="rounded-xl border border-white/20 bg-white/[0.07] px-3.5 py-2 text-xs font-semibold text-white">
                          {profileFeedback.msg}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="btn-metallic inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-extrabold text-[#08090c] disabled:opacity-60"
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

                  <div className="lg:col-span-5 space-y-5">
                    <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
                      <div className="mb-4 flex items-center gap-2">
                        <KeyRound size={18} className="text-white" />
                        <h2 className="text-base font-extrabold text-white">
                          Alterar Palavra-passe
                        </h2>
                      </div>

                      <form onSubmit={handleChangePassword} className="space-y-3.5">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            Palavra-passe actual
                          </label>
                          <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm text-white outline-none focus:border-white/60"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            Nova palavra-passe
                          </label>
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Mínimo 8 caracteres (letras e números)"
                            required
                            className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm text-white outline-none focus:border-white/60"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-neutral-200">
                            Confirmar nova palavra-passe
                          </label>
                          <input
                            type="password"
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            required
                            className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 text-sm text-white outline-none focus:border-white/60"
                          />
                        </div>

                        {pwdFeedback && (
                          <div className="rounded-xl border border-white/20 bg-white/[0.07] px-3 py-2 text-xs font-semibold text-white">
                            {pwdFeedback.msg}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={savingPwd}
                          className="btn-metallic inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-xs sm:text-sm font-extrabold text-[#08090c] disabled:opacity-60"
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

                    <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 text-xs text-neutral-400 space-y-2">
                      <div className="flex items-center gap-2 font-bold text-white">
                        <Calendar size={15} />
                        <span>Informação da Conta</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Nível de acesso</span>
                        <strong className="text-white">
                          {user.role === 'admin' ? 'Administrador' : 'Participante'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Conta criada em</span>
                        <strong className="text-white">{user.createdAt.slice(0, 10)}</strong>
                      </div>
                      {user.lastLoginAt && (
                        <div className="flex justify-between">
                          <span>Último acesso</span>
                          <strong className="text-white">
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

          <QuickNavBar activeTab="painel" user={user} onNavigate={onNavigate} />
        </div>
      </section>
    </div>
  );
};

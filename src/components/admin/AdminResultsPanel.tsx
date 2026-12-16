import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Loader2,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { getGameName } from '../../data/championshipData';
import {
  createAdminResultApi,
  deleteAdminResultApi,
  deleteRegistrationApi,
  fetchAdminResultsApi,
  fetchAdminUsersApi,
  fetchRankingsApi,
  fetchRegistrations,
  updateAdminRegistrationApi,
  updateAdminResultApi,
  updateRankingAdjustmentApi,
} from '../../services/api';
import {
  AdminUserListItem,
  GameId,
  GameInfo,
  MatchOutcome,
  MatchResult,
  PublicSettings,
  RankingEntry,
  Registration,
} from '../../types';
import { FormBadges } from '../Charts';

interface AdminResultsPanelProps {
  games: GameInfo[];
  publicSettings: PublicSettings;
  onDataChanged: () => void;
}

type ResultsSubTab = 'resultados' | 'classificacoes' | 'inscricoes';

export const AdminResultsPanel: React.FC<AdminResultsPanelProps> = ({
  games,
  publicSettings,
  onDataChanged,
}) => {
  const [subTab, setSubTab] = useState<ResultsSubTab>('resultados');
  const [results, setResults] = useState<MatchResult[]>([]);
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [gameFilter, setGameFilter] = useState<'todos' | GameId>('todos');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Result modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingResult, setEditingResult] = useState<MatchResult | null>(null);
  const [userId, setUserId] = useState('');
  const [gameId, setGameId] = useState<GameId>('matraquilhos');
  const [stage, setStage] = useState('Fase de Grupos');
  const [opponentName, setOpponentName] = useState('');
  const [scoreFor, setScoreFor] = useState(2);
  const [scoreAgainst, setScoreAgainst] = useState(0);
  const [scoreLabel, setScoreLabel] = useState('2 - 0');
  const [outcome, setOutcome] = useState<MatchOutcome>('vitoria');
  const [points, setPoints] = useState(publicSettings.pointsWin ?? 3);
  const [playedAt, setPlayedAt] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Ranking adjustment modal state
  const [adjusting, setAdjusting] = useState<RankingEntry | null>(null);
  const [bonusPoints, setBonusPoints] = useState(0);
  const [bonusReason, setBonusReason] = useState('');

  const showMsg = (type: 'ok' | 'err', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [resList, rankList, regList, userList] = await Promise.all([
        fetchAdminResultsApi(gameFilter),
        fetchRankingsApi(gameFilter),
        fetchRegistrations(),
        fetchAdminUsersApi(),
      ]);
      setResults(resList);
      setRankings(rankList);
      setRegistrations(regList);
      setUsers(userList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [gameFilter]);

  const participants = users.filter((u) => u.status === 'active');

  const openNewResult = () => {
    setEditingResult(null);
    setUserId(participants.find((u) => u.role === 'user')?.id || participants[0]?.id || '');
    setGameId('matraquilhos');
    setStage('Fase de Grupos');
    setOpponentName('');
    setScoreFor(2);
    setScoreAgainst(0);
    setScoreLabel('2 - 0');
    setOutcome('vitoria');
    setPoints(publicSettings.pointsWin ?? 3);
    setPlayedAt(new Date().toISOString().slice(0, 10));
    setNotes('');
    setModalOpen(true);
  };

  const openEditResult = (r: MatchResult) => {
    setEditingResult(r);
    setUserId(r.userId);
    setGameId(r.gameId);
    setStage(r.stage);
    setOpponentName(r.opponentName);
    setScoreFor(r.scoreFor);
    setScoreAgainst(r.scoreAgainst);
    setScoreLabel(r.scoreLabel);
    setOutcome(r.outcome);
    setPoints(r.points);
    setPlayedAt(r.playedAt);
    setNotes(r.notes || '');
    setModalOpen(true);
  };

  const handleOutcomeChange = (next: MatchOutcome) => {
    setOutcome(next);
    if (next === 'vitoria') setPoints(publicSettings.pointsWin ?? 3);
    else if (next === 'empate') setPoints(publicSettings.pointsDraw ?? 1);
    else setPoints(publicSettings.pointsLoss ?? 0);
  };

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        userId,
        gameId,
        stage: stage.trim(),
        opponentName: opponentName.trim(),
        scoreFor: Number(scoreFor),
        scoreAgainst: Number(scoreAgainst),
        scoreLabel: scoreLabel.trim() || `${scoreFor} - ${scoreAgainst}`,
        outcome,
        points: Number(points),
        playedAt,
        notes: notes.trim(),
      };
      if (editingResult) {
        await updateAdminResultApi(editingResult.id, payload);
        showMsg('ok', 'Resultado actualizado com sucesso.');
      } else {
        await createAdminResultApi(payload);
        showMsg('ok', 'Novo resultado registado e classificação actualizada.');
      }
      setModalOpen(false);
      await loadAll();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao gravar resultado.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResult = async (id: string) => {
    if (!window.confirm('Eliminar este registo de resultado?')) return;
    try {
      await deleteAdminResultApi(id);
      showMsg('ok', 'Registo eliminado e classificação recalculada.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao eliminar resultado.');
    }
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjusting) return;
    setSaving(true);
    try {
      await updateRankingAdjustmentApi(adjusting.userId, Number(bonusPoints), bonusReason);
      showMsg('ok', `Ajuste guardado para ${adjusting.fullName}.`);
      setAdjusting(null);
      await loadAll();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao ajustar pontos.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRegStatus = async (reg: Registration) => {
    const nextStatus = reg.status === 'Confirmada' ? 'A aguardar dupla' : 'Confirmada';
    try {
      await updateAdminRegistrationApi(reg.id, { status: nextStatus });
      showMsg('ok', `Inscrição ${reg.code} actualizada para "${nextStatus}".`);
      await loadAll();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao actualizar inscrição.');
    }
  };

  const handleDeleteReg = async (reg: Registration) => {
    if (!window.confirm(`Eliminar a inscrição ${reg.code} de ${reg.fullName}?`)) return;
    try {
      await deleteRegistrationApi(reg.id);
      showMsg('ok', `Inscrição ${reg.code} eliminada.`);
      await loadAll();
      onDataChanged();
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Erro ao eliminar inscrição.');
    }
  };

  const filteredResults = results.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.userName || '').toLowerCase().includes(q) ||
      r.opponentName.toLowerCase().includes(q) ||
      r.stage.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#111317]">
            Resultados, Classificações & Inscrições
          </h2>
          <p className="text-xs text-neutral-500">
            Regista jogos, edita marcadores, ajusta classificações e valida inscrições.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewResult}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111317] px-4 text-xs sm:text-sm font-bold text-white hover:bg-[#242830]"
        >
          <Plus size={15} />
          <span>Inserir Resultado</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'border-neutral-200 bg-[#f4f5f8] text-[#111317]'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <CheckCircle2 size={15} />
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Sub-tabs + Modality Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-2">
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'resultados' as const, label: `Resultados (${results.length})`, icon: Award },
            { id: 'classificacoes' as const, label: 'Classificações', icon: Trophy },
            {
              id: 'inscricoes' as const,
              label: `Inscrições (${registrations.length})`,
              icon: ClipboardList,
            },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  subTab === t.id
                    ? 'bg-[#111317] text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={gameFilter}
            onChange={(e) => setGameFilter(e.target.value as 'todos' | GameId)}
            className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-bold"
          >
            <option value="todos">Todas as modalidades</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          {subTab === 'resultados' && (
            <div className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar participante..."
                className="h-9 w-48 rounded-lg border border-neutral-300 bg-neutral-50 pl-8 pr-2.5 text-xs outline-none focus:border-[#111317] focus:bg-white"
              />
            </div>
          )}
        </div>
      </div>

      {/* ==================== SUB-TAB: RESULTADOS ==================== */}
      {subTab === 'resultados' && (
        <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
          {loading ? (
            <div className="py-12 text-center text-xs text-neutral-500">
              A carregar resultados...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-[740px] w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-[#f7f8fa] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 px-4">Data</th>
                    <th className="py-3 px-3">Participante</th>
                    <th className="py-3 px-3">Modalidade</th>
                    <th className="py-3 px-3">Adversário / Fase</th>
                    <th className="py-3 px-3 text-center">Marcador</th>
                    <th className="py-3 px-3">Desfecho</th>
                    <th className="py-3 px-4 text-right">Acções</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredResults.map((r) => (
                    <tr key={r.id} className="hover:bg-neutral-50">
                      <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold text-neutral-500">
                        {r.playedAt}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#111317]">{r.userName}</div>
                        <div className="text-[11px] text-neutral-500">{r.userDepartment}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="rounded-md bg-[#eceef2] px-2 py-0.5 text-[11px] font-bold text-[#111317]">
                          {getGameName(r.gameId, games)}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#111317]">vs {r.opponentName}</div>
                        <div className="text-[11px] text-neutral-500">{r.stage}</div>
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-[#111317]">
                        {r.scoreLabel}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            r.outcome === 'vitoria'
                              ? 'bg-[#111317] text-white'
                              : r.outcome === 'empate'
                                ? 'bg-neutral-400 text-white'
                                : 'bg-[#e5e8ee] text-neutral-700'
                          }`}
                        >
                          {r.outcome === 'vitoria'
                            ? `Vitória (+${r.points})`
                            : r.outcome === 'empate'
                              ? `Empate (+${r.points})`
                              : `Derrota (+${r.points})`}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditResult(r)}
                            title="Editar resultado"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-[#111317] hover:text-[#111317]"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteResult(r.id)}
                            title="Eliminar registo"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 hover:border-red-300 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== SUB-TAB: CLASSIFICAÇÕES ==================== */}
      {subTab === 'classificacoes' && (
        <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[700px] w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-[#f7f8fa] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <th className="py-3 px-4">Pos.</th>
                  <th className="py-3 px-3">Participante</th>
                  <th className="py-3 px-3 text-center">Jogos (V/E/D)</th>
                  <th className="py-3 px-3 text-center">Eficácia</th>
                  <th className="py-3 px-3">Forma</th>
                  <th className="py-3 px-3 text-right">Pts + Ajuste</th>
                  <th className="py-3 px-4 text-right">Ajustar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rankings.map((row) => (
                  <tr key={row.userId} className="hover:bg-neutral-50">
                    <td className="py-3 px-4 font-extrabold text-[#111317]">#{row.rank}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-[#111317]">{row.fullName}</div>
                      <div className="text-[11px] text-neutral-500">{row.department}</div>
                    </td>
                    <td className="py-3 px-3 text-center font-semibold">
                      {row.played}{' '}
                      <span className="text-neutral-500">
                        ({row.wins}/{row.draws}/{row.losses})
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-bold">{row.winRate}%</td>
                    <td className="py-3 px-3">
                      <FormBadges form={row.recentForm} dark={false} />
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#111317]">
                      {row.points}
                      {row.bonusPoints !== 0 && (
                        <span className="ml-1 text-[11px] font-semibold text-neutral-500">
                          ({row.bonusPoints > 0 ? `+${row.bonusPoints}` : row.bonusPoints})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjusting(row);
                          setBonusPoints(row.bonusPoints || 0);
                          setBonusReason(row.bonusReason || '');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-2.5 py-1 text-xs font-bold text-[#111317] hover:border-[#111317]"
                      >
                        <SlidersHorizontal size={12} />
                        <span>Ajuste</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB: INSCRIÇÕES ==================== */}
      {subTab === 'inscricoes' && (
        <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[680px] w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-[#f7f8fa] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-3">Participante</th>
                  <th className="py-3 px-3">Modalidade</th>
                  <th className="py-3 px-3">Detalhes</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-4 text-right">Acções</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {registrations
                  .filter((r) => gameFilter === 'todos' || r.gameId === gameFilter)
                  .map((reg) => (
                    <tr key={reg.id} className="hover:bg-neutral-50">
                      <td className="py-3 px-4 font-bold text-[#111317]">{reg.code}</td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#111317]">{reg.fullName}</div>
                        <div className="text-[11px] text-neutral-500">{reg.department}</div>
                      </td>
                      <td className="py-3 px-3 font-semibold">{getGameName(reg.gameId, games)}</td>
                      <td className="py-3 px-3 text-neutral-600">
                        {reg.partnerName
                          ? `Dupla: ${reg.partnerName}`
                          : reg.experienceLevel || 'Individual'}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => handleToggleRegStatus(reg)}
                          title="Alternar estado"
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            reg.status === 'Confirmada'
                              ? 'bg-[#111317] text-white'
                              : 'bg-[#e5e8ee] text-neutral-700'
                          }`}
                        >
                          {reg.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReg(reg)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 hover:border-red-300 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INSERT / EDIT RESULT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/70 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111317]">
                {editingResult ? 'Editar Resultado' : 'Registar Novo Resultado'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveResult} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Participante</label>
                  <select
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold"
                  >
                    {participants.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.department})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Modalidade</label>
                  <select
                    value={gameId}
                    onChange={(e) => setGameId(e.target.value as GameId)}
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold"
                  >
                    {games.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Adversário</label>
                  <input
                    type="text"
                    value={opponentName}
                    onChange={(e) => setOpponentName(e.target.value)}
                    placeholder="Nome do adversário ou dupla"
                    required
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Fase / Jornada</label>
                  <input
                    type="text"
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    placeholder="Ex.: Fase de Grupos · J3"
                    required
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">A favor</label>
                  <input
                    type="number"
                    min={0}
                    value={scoreFor}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setScoreFor(val);
                      setScoreLabel(`${val} - ${scoreAgainst}`);
                    }}
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Contra</label>
                  <input
                    type="number"
                    min={0}
                    value={scoreAgainst}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setScoreAgainst(val);
                      setScoreLabel(`${scoreFor} - ${val}`);
                    }}
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Marcador</label>
                  <input
                    type="text"
                    value={scoreLabel}
                    onChange={(e) => setScoreLabel(e.target.value)}
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Desfecho</label>
                  <select
                    value={outcome}
                    onChange={(e) => handleOutcomeChange(e.target.value as MatchOutcome)}
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-bold"
                  >
                    <option value="vitoria">Vitória</option>
                    <option value="empate">Empate</option>
                    <option value="derrota">Derrota</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Pontos</label>
                  <input
                    type="number"
                    value={points}
                    onChange={(e) => setPoints(Number(e.target.value))}
                    className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Data</label>
                  <input
                    type="date"
                    value={playedAt}
                    onChange={(e) => setPlayedAt(e.target.value)}
                    required
                    className="h-10 w-full rounded-lg border border-neutral-300 px-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Observações (opcional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: Parciais dos sets ou nota de arbitragem"
                  className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 rounded-lg border border-neutral-300 px-4 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-bold text-white"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>{editingResult ? 'Actualizar Resultado' : 'Guardar Resultado'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RANKING ADJUSTMENT MODAL */}
      {adjusting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1115]/70 p-4 backdrop-blur-sm"
          onClick={() => setAdjusting(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111317]">
                Ajuste de Classificação — {adjusting.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setAdjusting(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveAdjustment} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Pontos de bonificação ou penalização
                </label>
                <input
                  type="number"
                  value={bonusPoints}
                  onChange={(e) => setBonusPoints(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm font-bold"
                />
                <p className="mt-1 text-[11px] text-neutral-500">
                  Usa valores positivos para bónus (ex.: +2) ou negativos para penalização (ex.: -1).
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Justificação</label>
                <input
                  type="text"
                  value={bonusReason}
                  onChange={(e) => setBonusReason(e.target.value)}
                  placeholder="Ex.: Prémio Desportivismo ou decisão da arbitragem"
                  className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjusting(null)}
                  className="h-9 rounded-lg border border-neutral-300 px-4 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-lg bg-[#111317] px-4 text-xs font-bold text-white"
                >
                  Aplicar Ajuste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

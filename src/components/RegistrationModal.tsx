import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Gamepad2,
  Loader2,
  Lock,
  Search,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { COLLEAGUES, DEPARTMENTS, getInitials } from '../data/championshipData';
import {
  CmsConfig,
  Colleague,
  ExperienceLevel,
  GameId,
  NavTab,
  ParticipationType,
  PublicSettings,
  RankingEntry,
  Registration,
  User,
} from '../types';
import { GameIcon } from './GameIcons';

interface RegistrationModalProps {
  isOpen: boolean;
  selectedGame: GameId;
  onSelectGame: (gameId: GameId) => void;
  cms: CmsConfig;
  publicSettings: PublicSettings;
  currentUser: User | null;
  registrations: Registration[];
  showcaseStandings?: RankingEntry[];
  onSubmitRegistration: (
    reg: Omit<Registration, 'id' | 'code' | 'createdAt'>
  ) => Promise<Registration>;
  onClose: () => void;
  onOpenRulesModal: () => void;
  onNavigate: (tab: NavTab) => void;
}

const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Iniciante', 'Intermédio', 'Avançado'];
const TIME_SLOTS = [
  'Almoço (12h30 - 14h00)',
  'Final do dia (17h30 - 19h00)',
  'Qualquer horário',
];

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  selectedGame,
  onSelectGame,
  cms,
  publicSettings,
  currentUser,
  registrations,
  showcaseStandings,
  onSubmitRegistration,
  onClose,
  onOpenRulesModal,
  onNavigate,
}) => {
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [department, setDepartment] = useState(
    currentUser?.department && DEPARTMENTS.includes(currentUser.department)
      ? currentUser.department
      : DEPARTMENTS[0]
  );
  const [customDepartment, setCustomDepartment] = useState('');
  const [participationType, setParticipationType] = useState<ParticipationType>('dupla');
  const [partnerName, setPartnerName] = useState('');
  const [partnerMenuOpen, setPartnerMenuOpen] = useState(false);
  const [partnerQuery, setPartnerQuery] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Intermédio');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [acceptedRules, setAcceptedRules] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedReg, setConfirmedReg] = useState<Registration | null>(null);
  const [copied, setCopied] = useState(false);

  const partnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      setConfirmedReg(null);
      setCopied(false);
      if (currentUser) {
        setFullName(currentUser.fullName);
        if (DEPARTMENTS.includes(currentUser.department)) {
          setDepartment(currentUser.department);
          setCustomDepartment('');
        } else {
          setDepartment('Outro');
          setCustomDepartment(currentUser.department);
        }
      }
    }
  }, [isOpen, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onOutside = (e: MouseEvent) => {
      if (partnerRef.current && !partnerRef.current.contains(e.target as Node)) {
        setPartnerMenuOpen(false);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const games = cms.games;
  const currentGame = games.find((g) => g.id === selectedGame) || games[0];
  const isDoublesGame = currentGame.mode === 'doubles';
  const currentCount = registrations.filter((r) => r.gameId === currentGame.id).length;
  const occupancyPct = Math.min(100, Math.round((currentCount / Math.max(1, currentGame.maxSlots)) * 100));

  const colleaguePool: Colleague[] =
    showcaseStandings && showcaseStandings.length > 0
      ? showcaseStandings
          .filter((entry) => !currentUser || entry.userId !== currentUser.id)
          .map((entry) => ({
            id: entry.userId,
            name: entry.fullName,
            department: entry.company
              ? `${entry.department} · ${entry.company}`
              : entry.department,
            email: '',
            avatarUrl: entry.avatarUrl || undefined,
            initials: getInitials(entry.fullName),
            avatarBg: 'linear-gradient(135deg, #2e333d, #111317)',
          }))
      : COLLEAGUES;

  const selectedColleague = colleaguePool.find(
    (c) => c.name.toLowerCase() === partnerName.trim().toLowerCase()
  );
  const filteredColleagues = colleaguePool.filter(
    (c) =>
      c.name.toLowerCase().includes(partnerQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(partnerQuery.toLowerCase())
  );

  const registrationsClosed = !publicSettings.registrationsOpen && currentUser?.role !== 'admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = fullName.trim();
    if (!trimmedName || trimmedName.length < 3) {
      setFormError('Indica o teu nome completo (mínimo 3 caracteres).');
      return;
    }

    if (isDoublesGame && participationType === 'dupla') {
      if (!partnerName.trim()) {
        setFormError('Seleciona ou indica o nome do teu parceiro de dupla.');
        return;
      }
      if (partnerName.trim().toLowerCase() === trimmedName.toLowerCase()) {
        setFormError('O nome do parceiro não pode ser igual ao teu próprio nome.');
        return;
      }
    }

    if (!acceptedRules) {
      setFormError('Aceita o Regulamento do Campeonato para confirmar a inscrição.');
      return;
    }

    const finalDepartment =
      department === 'Outro' ? customDepartment.trim() || 'Outro' : department;
    const finalParticipation: ParticipationType = isDoublesGame ? participationType : 'individual';
    setSubmitting(true);
    try {
      const saved = await onSubmitRegistration({
        fullName: trimmedName,
        department: finalDepartment,
        gameId: selectedGame,
        participationType: finalParticipation,
        partnerName:
          isDoublesGame && finalParticipation === 'dupla' ? partnerName.trim() : undefined,
        partnerAvatarUrl:
          isDoublesGame && finalParticipation === 'dupla'
            ? selectedColleague?.avatarUrl
            : undefined,
        experienceLevel: !isDoublesGame ? experienceLevel : undefined,
        preferredSlot: !isDoublesGame ? preferredSlot : undefined,
        status:
          isDoublesGame && finalParticipation === 'individual'
            ? 'A aguardar dupla'
            : 'Confirmada',
      });
      setConfirmedReg(saved);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao registar inscrição.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (!confirmedReg) return;
    navigator.clipboard?.writeText(confirmedReg.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Inscrição na Competição"
      onClick={onClose}
    >
      <div
        className="gamified-modal-enter relative w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-2xl border border-white/18 bg-[#0f1116] text-white shadow-[0_32px_90px_rgba(0,0,0,0.88)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gamified Animated Silver Energy Bar */}
        <div className="gamified-energy-line relative h-[2px] w-full overflow-hidden bg-white/10" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de inscrição"
          className="absolute right-3.5 top-3.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-neutral-200 backdrop-blur-md transition-all hover:border-white hover:bg-white hover:text-[#08090c]"
        >
          <X size={16} />
        </button>

        {/* ==================== SUCCESS TICKET VIEW ==================== */}
        {confirmedReg ? (
          <div className="p-6 sm:p-8 text-center">
            <div className="pop-badge mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-white text-[#08090c] shadow-[0_0_32px_rgba(255,255,255,0.22)]">
              <CheckCircle2 size={32} />
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-neutral-300">
              <Trophy size={12} />
              <span>Passe de Competição Emitido</span>
            </div>

            <h2 className="mt-3 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Inscrição Confirmada!
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-400">
              Estás pronto para entrar em campo em{' '}
              <strong className="text-white">{currentGame.name}</strong>.
            </p>

            <div className="my-5 rounded-2xl border border-dashed border-white/20 bg-white/[0.04] p-4 sm:p-5 text-left">
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Código Oficial
                  </span>
                  <strong className="text-lg font-extrabold tracking-wider text-white">
                    {confirmedReg.code}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white hover:border-white/50"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>

              <dl className="divide-y divide-white/10 text-xs sm:text-sm">
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-neutral-400">Participante</dt>
                  <dd className="font-bold text-white">{confirmedReg.fullName}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-neutral-400">Departamento</dt>
                  <dd className="font-bold text-white">{confirmedReg.department}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-neutral-400">Modalidade</dt>
                  <dd className="font-bold text-white">{currentGame.name}</dd>
                </div>
                {confirmedReg.partnerName && (
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-neutral-400">Parceiro de Dupla</dt>
                    <dd className="font-bold text-white">{confirmedReg.partnerName}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-neutral-400">Estado</dt>
                  <dd className="font-bold text-white">{confirmedReg.status}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('painel');
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:border-white/45 hover:bg-white/[0.1]"
              >
                <BarChart3 size={15} />
                <span>Minhas Estatísticas</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('calendario');
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:border-white/45 hover:bg-white/[0.1]"
              >
                <Calendar size={15} />
                <span>Ver Calendário</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-metallic inline-flex flex-1 items-center justify-center rounded-full px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#08090c]"
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* ==================== GAMIFIED VISUAL GAME HEADER ==================== */}
            <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-[#14171f]">
              <img
                key={currentGame.id}
                src={currentGame.image}
                alt={currentGame.name}
                className="page-enter h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f1116] via-[#0f1116]/55 to-black/25"
                aria-hidden="true"
              />

              <div className="absolute inset-x-0 bottom-0 p-4 sm:px-6 sm:pb-4 flex flex-wrap items-end justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/60 text-white backdrop-blur-md">
                    <GameIcon gameId={currentGame.id} size={22} />
                  </span>
                  <div>
                    <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-neutral-300">
                      <Gamepad2 size={12} />
                      <span>Inscrição Oficial · {currentGame.badgeLabel}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-tight">
                      {currentGame.name}
                    </h2>
                  </div>
                </div>

                <div className="min-w-[130px]">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-neutral-300">
                    <span>Vagas</span>
                    <strong className="text-white">
                      {currentCount}/{currentGame.maxSlots}
                    </strong>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-500"
                      style={{ width: `${Math.max(8, occupancyPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== QUICK GAME SWITCHER PILLS ==================== */}
            <div className="border-b border-white/10 bg-white/[0.02] px-4 sm:px-6 py-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Escolher jogo">
                {games.map((g) => {
                  const active = g.id === selectedGame;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        onSelectGame(g.id);
                        setFormError(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                        active
                          ? 'border-white bg-white text-[#08090c] shadow-sm'
                          : 'border-white/15 bg-white/[0.03] text-neutral-300 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      <GameIcon gameId={g.id} size={13} />
                      <span>{g.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ==================== FORM BODY ==================== */}
            <div className="p-4 sm:p-6">
              {!currentUser && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-xs text-neutral-300">
                  <span>Queres acompanhar os teus resultados e pontos no painel?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('entrar');
                    }}
                    className="font-bold text-white underline underline-offset-2 hover:text-neutral-300"
                  >
                    Iniciar sessão
                  </button>
                </div>
              )}

              {registrationsClosed ? (
                <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-8 text-center space-y-2">
                  <Lock size={26} className="mx-auto text-neutral-300" />
                  <h3 className="text-sm font-extrabold text-white">
                    Inscrições temporariamente encerradas
                  </h3>
                  <p className="text-xs text-neutral-400">
                    O período de inscrições foi encerrado pela administração.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="modal-fullName"
                        className="mb-1.5 block text-xs font-bold text-neutral-200"
                      >
                        Nome completo<span className="ml-0.5 text-neutral-500">*</span>
                      </label>
                      <input
                        id="modal-fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          setFormError(null);
                        }}
                        placeholder="Ex.: Miguel Ferreira"
                        required
                        className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none transition-all focus:border-white/60 focus:bg-white/[0.08]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="modal-department"
                        className="mb-1.5 block text-xs font-bold text-neutral-200"
                      >
                        Departamento<span className="ml-0.5 text-neutral-500">*</span>
                      </label>
                      <select
                        id="modal-department"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="h-11 w-full rounded-xl border border-white/15 bg-[#151820] px-3 text-sm font-medium text-white outline-none transition-all focus:border-white/60"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d} className="bg-[#151820] text-white">
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {department === 'Outro' && (
                    <div>
                      <label
                        htmlFor="modal-customDepartment"
                        className="mb-1.5 block text-xs font-bold text-neutral-200"
                      >
                        Especifica o departamento
                      </label>
                      <input
                        id="modal-customDepartment"
                        type="text"
                        value={customDepartment}
                        onChange={(e) => setCustomDepartment(e.target.value)}
                        placeholder="Ex.: Produção Audiovisual"
                        className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white placeholder-neutral-500 outline-none transition-all focus:border-white/60"
                      />
                    </div>
                  )}

                  {/* Conditional Doubles vs Individual */}
                  {isDoublesGame ? (
                    <div className="space-y-3.5">
                      <div>
                        <label className="mb-2 block text-xs font-bold text-neutral-200">
                          Modo de participação<span className="ml-0.5 text-neutral-500">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setParticipationType('dupla');
                              setFormError(null);
                            }}
                            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                              participationType === 'dupla'
                                ? 'border-white bg-white/12 text-white'
                                : 'border-white/12 bg-white/[0.03] text-neutral-300 hover:border-white/30'
                            }`}
                          >
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                participationType === 'dupla'
                                  ? 'bg-white text-[#08090c]'
                                  : 'bg-white/10 text-neutral-300'
                              }`}
                            >
                              <Users size={15} />
                            </span>
                            <div>
                              <div className="text-xs font-bold">Em dupla</div>
                              <div className="text-[11px] text-neutral-400">Já tenho parceiro</div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setParticipationType('individual');
                              setFormError(null);
                            }}
                            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                              participationType === 'individual'
                                ? 'border-white bg-white/12 text-white'
                                : 'border-white/12 bg-white/[0.03] text-neutral-300 hover:border-white/30'
                            }`}
                          >
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                participationType === 'individual'
                                  ? 'bg-white text-[#08090c]'
                                  : 'bg-white/10 text-neutral-300'
                              }`}
                            >
                              <Sparkles size={15} />
                            </span>
                            <div>
                              <div className="text-xs font-bold">Individual</div>
                              <div className="text-[11px] text-neutral-400">Formar dupla</div>
                            </div>
                          </button>
                        </div>
                      </div>

                      {participationType === 'dupla' ? (
                        <div ref={partnerRef} className="relative">
                          <label className="mb-1.5 block text-xs font-bold text-neutral-200">
                            Nome do parceiro<span className="ml-0.5 text-neutral-500">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setPartnerMenuOpen((o) => !o)}
                            className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-left text-sm transition-all hover:border-white/40"
                          >
                            <span className={partnerName ? 'font-semibold text-white' : 'text-neutral-500'}>
                              {partnerName || 'Selecionar ou escrever nome do parceiro...'}
                            </span>
                            <ChevronDown size={15} className="shrink-0 text-neutral-400" />
                          </button>

                          {partnerMenuOpen && (
                            <div className="dropdown-enter absolute inset-x-0 top-[calc(100%+6px)] z-30 rounded-xl border border-white/15 bg-[#151820] p-2 shadow-2xl">
                              <div className="relative mb-2">
                                <Search
                                  size={14}
                                  className="pointer-events-none absolute left-2.5 top-2.5 text-neutral-400"
                                />
                                <input
                                  type="text"
                                  placeholder="Pesquisar colega..."
                                  value={partnerQuery}
                                  onChange={(e) => setPartnerQuery(e.target.value)}
                                  autoFocus
                                  className="h-9 w-full rounded-lg border border-white/15 bg-black/40 pl-8 pr-3 text-xs text-white placeholder-neutral-500 outline-none focus:border-white/50"
                                />
                              </div>
                              <div className="max-h-44 overflow-y-auto space-y-0.5">
                                {filteredColleagues.map((col) => (
                                  <button
                                    key={col.id}
                                    type="button"
                                    onClick={() => {
                                      setPartnerName(col.name);
                                      setPartnerMenuOpen(false);
                                      setPartnerQuery('');
                                    }}
                                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                                      partnerName === col.name
                                        ? 'bg-white text-[#08090c] font-bold'
                                        : 'text-neutral-200 hover:bg-white/10'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      {col.avatarUrl ? (
                                        <img
                                          src={col.avatarUrl}
                                          alt={col.name}
                                          className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-white/20"
                                        />
                                      ) : (
                                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] font-extrabold text-white">
                                          {col.initials}
                                        </span>
                                      )}
                                      <div className="min-w-0">
                                        <div className="truncate">{col.name}</div>
                                        <div
                                          className={`truncate text-[10px] ${
                                            partnerName === col.name
                                              ? 'text-neutral-600'
                                              : 'text-neutral-400'
                                          }`}
                                        >
                                          {col.department}
                                        </div>
                                      </div>
                                    </div>
                                    {partnerName === col.name && <Check size={14} />}
                                  </button>
                                ))}

                                {partnerQuery.trim().length >= 3 &&
                                  !filteredColleagues.some(
                                    (c) =>
                                      c.name.toLowerCase() === partnerQuery.trim().toLowerCase()
                                  ) && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPartnerName(partnerQuery.trim());
                                        setPartnerMenuOpen(false);
                                        setPartnerQuery('');
                                      }}
                                      className="w-full rounded-lg px-2.5 py-2 text-left text-xs font-bold text-white hover:bg-white/10"
                                    >
                                      + Utilizar &ldquo;{partnerQuery.trim()}&rdquo;
                                    </button>
                                  )}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-start gap-2.5 rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-3 text-xs text-neutral-300">
                          <Sparkles size={15} className="mt-0.5 shrink-0 text-white" />
                          <span>
                            A organização emparelha-te automaticamente com outro participante
                            individual antes do sorteio oficial.
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-neutral-200">
                          Nível de experiência
                        </label>
                        <select
                          value={experienceLevel}
                          onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                          className="h-11 w-full rounded-xl border border-white/15 bg-[#151820] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                        >
                          {EXPERIENCE_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl} className="bg-[#151820]">
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-neutral-200">
                          Horário preferencial
                        </label>
                        <select
                          value={preferredSlot}
                          onChange={(e) => setPreferredSlot(e.target.value)}
                          className="h-11 w-full rounded-xl border border-white/15 bg-[#151820] px-3 text-sm font-medium text-white outline-none focus:border-white/60"
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot} className="bg-[#151820]">
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Rules Acceptance */}
                  <div className="flex items-start gap-2.5 pt-1 text-xs text-neutral-300">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={acceptedRules}
                      onClick={() => {
                        setAcceptedRules((prev) => !prev);
                        setFormError(null);
                      }}
                      className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        acceptedRules
                          ? 'border-white bg-white text-[#08090c]'
                          : 'border-white/30 bg-transparent'
                      }`}
                    >
                      {acceptedRules && <Check size={12} strokeWidth={3} />}
                    </button>
                    <span>
                      Li e aceito o{' '}
                      <button
                        type="button"
                        onClick={onOpenRulesModal}
                        className="font-bold text-white underline underline-offset-2 hover:text-neutral-300"
                      >
                        Regulamento do Campeonato.
                      </button>
                    </span>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-white/25 bg-white/[0.08] px-3.5 py-2.5 text-xs font-semibold text-white"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('inscricao');
                      }}
                      className="text-xs font-semibold text-neutral-400 transition-colors hover:text-white"
                    >
                      Ver lista completa de inscritos
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-metallic group inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold text-[#08090c] transition-all hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>A registar...</span>
                        </>
                      ) : (
                        <>
                          <span>Confirmar Inscrição</span>
                          <ArrowRight
                            size={15}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

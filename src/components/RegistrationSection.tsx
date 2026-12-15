import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Loader2,
  Lock,
  Search,
  Send,
  Sparkles,
  Trash2,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { COLLEAGUES, DEPARTMENTS } from '../data/championshipData';
import {
  CmsConfig,
  ExperienceLevel,
  GameId,
  NavTab,
  ParticipationType,
  PublicSettings,
  Registration,
  User,
} from '../types';
import { GameIcon } from './GameIcons';
import { Reveal } from './Reveal';

interface RegistrationSectionProps {
  cms: CmsConfig;
  publicSettings: PublicSettings;
  currentUser: User | null;
  selectedGame: GameId;
  onSelectGame: (gameId: GameId) => void;
  registrations: Registration[];
  loadingRegistrations: boolean;
  onSubmitRegistration: (
    reg: Omit<Registration, 'id' | 'code' | 'createdAt'>
  ) => Promise<void>;
  onDeleteRegistration: (id: string) => Promise<void>;
  onOpenRulesModal: () => void;
  onNavigate: (tab: NavTab) => void;
}

const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Iniciante', 'Intermédio', 'Avançado'];
const TIME_SLOTS = [
  'Almoço (12h30 - 14h00)',
  'Final do dia (17h30 - 19h00)',
  'Qualquer horário',
];

export const RegistrationSection: React.FC<RegistrationSectionProps> = ({
  cms,
  publicSettings,
  currentUser,
  selectedGame,
  onSelectGame,
  registrations,
  loadingRegistrations,
  onSubmitRegistration,
  onDeleteRegistration,
  onOpenRulesModal,
  onNavigate,
}) => {
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [department, setDepartment] = useState(currentUser?.department || DEPARTMENTS[0]);
  const [participationType, setParticipationType] = useState<ParticipationType>('dupla');
  const [partnerName, setPartnerName] = useState('');
  const [partnerMenuOpen, setPartnerMenuOpen] = useState(false);
  const [deptMenuOpen, setDeptMenuOpen] = useState(false);
  const [expMenuOpen, setExpMenuOpen] = useState(false);
  const [slotMenuOpen, setSlotMenuOpen] = useState(false);
  const [partnerQuery, setPartnerQuery] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Intermédio');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [acceptedRules, setAcceptedRules] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const partnerRef = useRef<HTMLDivElement>(null);
  const deptRef = useRef<HTMLDivElement>(null);
  const expRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setDepartment(currentUser.department);
    }
  }, [currentUser]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (partnerRef.current && !partnerRef.current.contains(target)) setPartnerMenuOpen(false);
      if (deptRef.current && !deptRef.current.contains(target)) setDeptMenuOpen(false);
      if (expRef.current && !expRef.current.contains(target)) setExpMenuOpen(false);
      if (slotRef.current && !slotRef.current.contains(target)) setSlotMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const games = cms.games;
  const currentGame = games.find((g) => g.id === selectedGame) || games[0];
  const isDoublesGame = currentGame.mode === 'doubles';

  const selectedColleague = COLLEAGUES.find(
    (c) => c.name.toLowerCase() === partnerName.trim().toLowerCase()
  );

  const filteredColleagues = COLLEAGUES.filter(
    (c) =>
      c.name.toLowerCase().includes(partnerQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(partnerQuery.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = fullName.trim();
    if (!trimmedName || trimmedName.length < 3) {
      setFormError('Indica o teu nome completo.');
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
      setFormError('Deves ler e aceitar o Regulamento do Campeonato para confirmar a inscrição.');
      return;
    }

    const finalParticipation: ParticipationType = isDoublesGame ? participationType : 'individual';

    setSubmitting(true);
    try {
      await onSubmitRegistration({
        fullName: trimmedName,
        department,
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
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Ocorreu um erro ao gravar a inscrição.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteRegistration(id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Não foi possível cancelar a inscrição.');
    } finally {
      setDeletingId(null);
    }
  };

  const canDeleteReg = (reg: Registration) => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    return (
      reg.userId === currentUser.id ||
      reg.fullName.toLowerCase() === currentUser.fullName.toLowerCase()
    );
  };

  const registrationsClosed = !publicSettings.registrationsOpen && currentUser?.role !== 'admin';

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f1115] via-[#1c2028] to-[#343a46] pt-8 pb-14 sm:pt-10 sm:pb-16 text-white">
        <div
          className="pointer-events-none absolute -top-10 right-[8%] h-[150%] w-52 -skew-x-[28deg] bg-gradient-to-b from-white/10 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-2.5 inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-neutral-300">
            <span className="inline-block h-0.5 w-6 rounded-full bg-white" />
            <span>{cms.pages.inscricao.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            {cms.pages.inscricao.title}
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-neutral-300">
            {cms.pages.inscricao.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-7 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-6">
            {/* LEFT: 4 GAMES SELECTION */}
            <Reveal className="lg:col-span-7">
              <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                <div className="mb-5">
                  <h2 className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-extrabold tracking-tight text-[#111317]">
                    <span className="inline-block h-0.5 w-5 rounded-full bg-[#111317]" />
                    <span>Escolhe a Modalidade</span>
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    Seleciona uma das modalidades disponíveis para confirmar a tua vaga.
                  </p>
                </div>

                <div
                  className="mb-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  role="radiogroup"
                  aria-label="Escolher modalidade"
                >
                  {games.map((game) => {
                    const isSelected = selectedGame === game.id;
                    return (
                      <button
                        key={game.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => {
                          onSelectGame(game.id);
                          setFormError(null);
                        }}
                        className={`group relative flex flex-col rounded-xl p-2.5 pb-3.5 text-left transition-all duration-200 ${
                          isSelected
                            ? 'border-2 border-[#111317] bg-[#f4f5f8] shadow-md'
                            : 'border border-neutral-200 bg-white hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-sm'
                        }`}
                      >
                        {isSelected && (
                          <span
                            className="absolute right-2 top-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#111317] text-white shadow-sm"
                            aria-hidden="true"
                          >
                            <Check size={13} strokeWidth={3} />
                          </span>
                        )}

                        <div className="mb-2.5 aspect-video w-full overflow-hidden rounded-lg bg-[#14171c]">
                          <img
                            src={game.image}
                            alt={game.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div className="flex items-start gap-2.5 px-1">
                          <GameIcon
                            gameId={game.id}
                            size={20}
                            className="mt-0.5 shrink-0 text-[#111317]"
                          />
                          <div className="min-w-0">
                            <div className="text-sm sm:text-base font-extrabold text-[#111317]">
                              {game.name}
                            </div>
                            <div className="mt-0.5 text-xs text-neutral-600">
                              {game.shortSubtitle}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Key Dates Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-neutral-200/80 bg-[#f7f8fa] p-4">
                  <div className="flex items-center gap-3">
                    <Calendar size={18} className="shrink-0 text-[#111317]" />
                    <div>
                      <span className="block text-[11px] font-medium text-neutral-500">
                        {cms.home.statsDatesLabel}
                      </span>
                      <strong className="text-xs sm:text-sm font-extrabold text-[#111317]">
                        {cms.home.statsDatesValue}
                      </strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users size={18} className="shrink-0 text-[#111317]" />
                    <div>
                      <span className="block text-[11px] font-medium text-neutral-500">
                        Início dos jogos
                      </span>
                      <strong className="text-xs sm:text-sm font-extrabold text-[#111317]">
                        23 de Dezembro
                      </strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Trophy size={18} className="shrink-0 text-[#111317]" />
                    <div>
                      <span className="block text-[11px] font-medium text-neutral-500">
                        {cms.home.statsFinalsLabel}
                      </span>
                      <strong className="text-xs sm:text-sm font-extrabold text-[#111317]">
                        {cms.home.statsFinalsValue}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* RIGHT: REGISTRATION FORM */}
            <Reveal delay={90} className="lg:col-span-5">
              <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2.5">
                  <UserCheck size={21} className="shrink-0 text-[#111317]" />
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#111317]">
                    Formulário de Inscrição
                  </h2>
                </div>

                {!currentUser && (
                  <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-[#f7f8fa] px-3 py-2 text-xs text-neutral-600">
                    <span>Tens conta? Inicia sessão para acompanhar o teu ranking.</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('entrar')}
                      className="shrink-0 font-bold text-[#111317] underline"
                    >
                      Entrar
                    </button>
                  </div>
                )}

                {registrationsClosed ? (
                  <div className="rounded-xl border border-neutral-200 bg-[#f7f8fa] p-6 text-center space-y-2">
                    <Lock size={26} className="mx-auto text-[#111317]" />
                    <h3 className="text-sm font-extrabold text-[#111317]">
                      Inscrições temporariamente encerradas
                    </h3>
                    <p className="text-xs text-neutral-600">
                      O período de inscrições foi encerrado pela administração.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="fullName"
                          className="mb-1.5 block text-xs font-bold text-[#111317]"
                        >
                          Nome completo<span className="ml-0.5 text-neutral-500">*</span>
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            setFormError(null);
                          }}
                          placeholder="Ex.: Miguel Ferreira"
                          required
                          className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3.5 text-sm font-medium text-[#111317] outline-none transition-all focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
                        />
                      </div>

                      <div ref={deptRef} className="relative">
                        <label className="mb-1.5 block text-xs font-bold text-[#111317]">
                          Departamento<span className="ml-0.5 text-neutral-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setDeptMenuOpen((o) => !o)}
                          className={`flex h-11 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3.5 text-left text-sm font-medium text-[#111317] transition-all ${
                            deptMenuOpen
                              ? 'border-[#111317] ring-2 ring-[#111317]/15'
                              : 'border-neutral-300 hover:border-neutral-500'
                          }`}
                        >
                          <span className="truncate">{department}</span>
                          <ChevronDown size={16} className="shrink-0 text-neutral-500" />
                        </button>

                        {deptMenuOpen && (
                          <div className="dropdown-enter absolute inset-x-0 top-[calc(100%+6px)] z-40 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
                            <div className="max-h-52 overflow-y-auto space-y-0.5">
                              {DEPARTMENTS.map((dept) => (
                                <button
                                  key={dept}
                                  type="button"
                                  onClick={() => {
                                    setDepartment(dept);
                                    setDeptMenuOpen(false);
                                  }}
                                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                                    department === dept
                                      ? 'bg-[#eceef2] font-bold text-[#111317]'
                                      : 'text-neutral-700 hover:bg-neutral-100'
                                  }`}
                                >
                                  <span className="truncate">{dept}</span>
                                  {department === dept && <Check size={15} className="shrink-0" />}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#111317]">
                        Modalidade selecionada
                      </label>
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-[#f4f5f7] px-3.5 py-2.5 text-sm font-bold text-[#111317]">
                        <div className="flex items-center gap-2.5">
                          <GameIcon gameId={selectedGame} size={19} className="text-[#111317]" />
                          <span>{currentGame.name}</span>
                        </div>
                        <span className="rounded-md bg-white px-2.5 py-0.5 text-xs font-bold text-[#111317] shadow-xs">
                          {currentGame.badgeLabel}
                        </span>
                      </div>
                    </div>

                    {isDoublesGame ? (
                      <>
                        <div>
                          <label className="mb-2 block text-xs font-bold text-[#111317]">
                            Tipo de participação<span className="ml-0.5 text-neutral-500">*</span>
                          </label>
                          <div className="space-y-2">
                            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#111317] select-none">
                              <input
                                type="radio"
                                name="participationType"
                                checked={participationType === 'dupla'}
                                onChange={() => {
                                  setParticipationType('dupla');
                                  setFormError(null);
                                }}
                                className="sr-only"
                              />
                              <span
                                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                  participationType === 'dupla'
                                    ? 'border-[#111317] bg-[#111317] text-white'
                                    : 'border-neutral-300 bg-white'
                                }`}
                              >
                                {participationType === 'dupla' && (
                                  <Check size={11} strokeWidth={3} />
                                )}
                              </span>
                              <span>Em dupla (tenho parceiro)</span>
                            </label>

                            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#111317] select-none">
                              <input
                                type="radio"
                                name="participationType"
                                checked={participationType === 'individual'}
                                onChange={() => {
                                  setParticipationType('individual');
                                  setFormError(null);
                                }}
                                className="sr-only"
                              />
                              <span
                                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                  participationType === 'individual'
                                    ? 'border-[#111317] bg-[#111317] text-white'
                                    : 'border-neutral-300 bg-white'
                                }`}
                              >
                                {participationType === 'individual' && (
                                  <Check size={11} strokeWidth={3} />
                                )}
                              </span>
                              <span>Individual (ajudar-me a formar dupla)</span>
                            </label>
                          </div>
                        </div>

                        {participationType === 'dupla' ? (
                          <div ref={partnerRef} className="relative">
                            <label className="mb-1.5 block text-xs font-bold text-[#111317]">
                              Nome do parceiro<span className="ml-0.5 text-neutral-500">*</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => setPartnerMenuOpen((o) => !o)}
                              className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-1.5 text-left ${
                                partnerMenuOpen
                                  ? 'border-[#111317] ring-2 ring-[#111317]/15'
                                  : 'border-neutral-300 hover:border-neutral-500'
                              }`}
                            >
                              <span
                                className={`truncate text-sm ${
                                  partnerName
                                    ? 'font-semibold text-[#111317]'
                                    : 'text-neutral-400'
                                }`}
                              >
                                {partnerName || 'Selecionar ou escrever nome do parceiro...'}
                              </span>
                              <ChevronDown size={16} className="shrink-0 text-neutral-500" />
                            </button>

                            {partnerMenuOpen && (
                              <div className="dropdown-enter absolute inset-x-0 top-[calc(100%+6px)] z-40 rounded-xl border border-neutral-200 bg-white p-2 shadow-lg">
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
                                    className="h-9 w-full rounded-lg border border-neutral-200 bg-neutral-50 pl-8 pr-3 text-xs font-medium text-[#111317] outline-none focus:border-[#111317] focus:bg-white"
                                  />
                                </div>
                                <div className="max-h-52 overflow-y-auto space-y-0.5">
                                  {filteredColleagues.map((col) => (
                                    <button
                                      key={col.id}
                                      type="button"
                                      onClick={() => {
                                        setPartnerName(col.name);
                                        setPartnerMenuOpen(false);
                                        setPartnerQuery('');
                                      }}
                                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left ${
                                        partnerName === col.name
                                          ? 'bg-[#eceef2] font-bold text-[#111317]'
                                          : 'hover:bg-neutral-100'
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <div className="truncate text-sm font-semibold text-[#111317]">
                                          {col.name}
                                        </div>
                                        <div className="truncate text-[11px] text-neutral-500">
                                          {col.department}
                                        </div>
                                      </div>
                                      {partnerName === col.name && (
                                        <Check size={15} className="shrink-0 text-[#111317]" />
                                      )}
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
                                        className="w-full rounded-lg px-2.5 py-2 text-left text-xs font-bold text-[#111317] hover:bg-neutral-100"
                                      >
                                        + Utilizar &ldquo;{partnerQuery.trim()}&rdquo;
                                      </button>
                                    )}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="dropdown-enter flex items-start gap-2.5 rounded-lg border border-dashed border-neutral-300 bg-[#f4f5f7] p-3 text-xs leading-relaxed text-neutral-700">
                            <Sparkles size={15} className="mt-0.5 shrink-0 text-[#111317]" />
                            <span>
                              A organização fará o emparelhamento com outro colega inscrito
                              individualmente antes do sorteio.
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div ref={expRef} className="relative">
                          <label className="mb-1.5 block text-xs font-bold text-[#111317]">
                            Nível de experiência
                          </label>
                          <button
                            type="button"
                            onClick={() => setExpMenuOpen((o) => !o)}
                            className="flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-neutral-300 bg-white px-3.5 text-left text-sm font-medium text-[#111317]"
                          >
                            <span className="truncate">{experienceLevel}</span>
                            <ChevronDown size={16} className="shrink-0 text-neutral-500" />
                          </button>
                          {expMenuOpen && (
                            <div className="dropdown-enter absolute inset-x-0 top-[calc(100%+6px)] z-40 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
                              {EXPERIENCE_LEVELS.map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => {
                                    setExperienceLevel(lvl);
                                    setExpMenuOpen(false);
                                  }}
                                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                                    experienceLevel === lvl
                                      ? 'bg-[#eceef2] font-bold text-[#111317]'
                                      : 'text-neutral-700 hover:bg-neutral-100'
                                  }`}
                                >
                                  <span>{lvl}</span>
                                  {experienceLevel === lvl && <Check size={15} />}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div ref={slotRef} className="relative">
                          <label className="mb-1.5 block text-xs font-bold text-[#111317]">
                            Horário preferencial
                          </label>
                          <button
                            type="button"
                            onClick={() => setSlotMenuOpen((o) => !o)}
                            className="flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-neutral-300 bg-white px-3.5 text-left text-sm font-medium text-[#111317]"
                          >
                            <span className="truncate">{preferredSlot}</span>
                            <ChevronDown size={16} className="shrink-0 text-neutral-500" />
                          </button>
                          {slotMenuOpen && (
                            <div className="dropdown-enter absolute inset-x-0 top-[calc(100%+6px)] z-40 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
                              {TIME_SLOTS.map((slot) => (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => {
                                    setPreferredSlot(slot);
                                    setSlotMenuOpen(false);
                                  }}
                                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                                    preferredSlot === slot
                                      ? 'bg-[#eceef2] font-bold text-[#111317]'
                                      : 'text-neutral-700 hover:bg-neutral-100'
                                  }`}
                                >
                                  <span className="truncate">{slot}</span>
                                  {preferredSlot === slot && <Check size={15} className="shrink-0" />}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-2.5 pt-1 text-xs sm:text-sm text-neutral-700">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={acceptedRules}
                        onClick={() => {
                          setAcceptedRules((prev) => !prev);
                          setFormError(null);
                        }}
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                          acceptedRules
                            ? 'border-[#111317] bg-[#111317] text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        {acceptedRules && <Check size={12} strokeWidth={3} />}
                      </button>
                      <span>
                        Li e aceito o{' '}
                        <button
                          type="button"
                          onClick={onOpenRulesModal}
                          className="font-bold text-[#111317] underline underline-offset-2 hover:text-neutral-600"
                        >
                          Regulamento do Campeonato.
                        </button>
                      </span>
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="dropdown-enter rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                      >
                        {formError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#242830] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>A registar inscrição...</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          <span>Confirmar Inscrição</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>

          {/* LIVE PARTICIPANTS TABLE */}
          <Reveal delay={120}>
            <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="inline-flex items-center gap-2.5 text-base sm:text-lg font-extrabold tracking-tight text-[#111317]">
                  <span className="inline-block h-0.5 w-5 rounded-full bg-[#111317]" />
                  <span>Inscrições Confirmadas</span>
                </h3>

                <span className="inline-flex items-center rounded-lg bg-[#eceef2] px-3 py-1 text-xs font-bold text-[#111317]">
                  {loadingRegistrations
                    ? 'A actualizar...'
                    : `${registrations.length} ${registrations.length === 1 ? 'participante' : 'participantes'}`}
                </span>
              </div>

              <div className="-mx-5 sm:mx-0 overflow-x-auto">
                <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                  <table className="min-w-[640px] w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                        <th className="py-2.5 pr-4">Código</th>
                        <th className="py-2.5 px-3">Colaborador</th>
                        <th className="py-2.5 px-3">Departamento</th>
                        <th className="py-2.5 px-3">Modalidade</th>
                        <th className="py-2.5 px-3">Detalhes</th>
                        <th className="py-2.5 px-3">Estado</th>
                        <th className="w-10 py-2.5 pl-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {registrations.map((reg) => {
                        const game = games.find((g) => g.id === reg.gameId);
                        return (
                          <tr key={reg.id} className="transition-colors hover:bg-neutral-50/90">
                            <td className="whitespace-nowrap py-3 pr-4 font-bold text-[#111317]">
                              {reg.code}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3 font-bold text-[#111317]">
                              {reg.fullName}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3 text-neutral-600">
                              {reg.department}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3">
                              <span className="inline-flex rounded-md bg-[#eceef2] px-2.5 py-0.5 text-xs font-bold text-[#111317]">
                                {game?.name || reg.gameId}
                              </span>
                            </td>
                            <td className="whitespace-nowrap py-3 px-3 text-neutral-600">
                              {reg.partnerName
                                ? `Dupla com ${reg.partnerName}`
                                : reg.gameId === 'matraquilhos'
                                  ? 'Individual (emparelhamento)'
                                  : reg.experienceLevel
                                    ? `Nível ${reg.experienceLevel}`
                                    : 'Individual'}
                            </td>
                            <td className="whitespace-nowrap py-3 px-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                  reg.status === 'Confirmada'
                                    ? 'bg-[#111317] text-white'
                                    : 'bg-[#e5e8ee] text-neutral-700'
                                }`}
                              >
                                {reg.status}
                              </span>
                            </td>
                            <td className="py-3 pl-2 text-right">
                              {canDeleteReg(reg) && (
                                <button
                                  type="button"
                                  disabled={deletingId === reg.id}
                                  onClick={() => handleDelete(reg.id)}
                                  title="Cancelar inscrição"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-red-600 disabled:opacity-50"
                                >
                                  {deletingId === reg.id ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={15} />
                                  )}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
};

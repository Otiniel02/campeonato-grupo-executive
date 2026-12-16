import React from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  Clock,
  Gamepad2,
  Info,
  Medal,
  Trophy,
  Users,
} from 'lucide-react';
import { getInitials } from '../data/championshipData';
import {
  CmsConfig,
  GameId,
  NavTab,
  PublicSettings,
  PublicShowcaseData,
  RankingEntry,
  Registration,
  User,
} from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { GameIcon } from './GameIcons';
import { Reveal } from './Reveal';

interface HomePageProps {
  cms: CmsConfig;
  publicSettings: PublicSettings;
  registrations: Registration[];
  topRankings: RankingEntry[];
  showcase: PublicShowcaseData;
  user: User | null;
  onGoToRegister: (gameId?: GameId) => void;
  onNavigate: (tab: NavTab) => void;
}

function formatDeadlinePt(isoDate?: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '1 de Fevereiro';
  const [, monthStr, dayStr] = isoDate.split('-');
  const months = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  const day = Number(dayStr);
  const monthName = months[Number(monthStr) - 1] || 'Fevereiro';
  return `${day} de ${monthName}`;
}

export const HomePage: React.FC<HomePageProps> = ({
  cms,
  publicSettings,
  registrations,
  showcase,
  user,
  onGoToRegister,
  onNavigate,
}) => {
  const { home, games, brand } = cms;

  const isLegacyCopy =
    home.heroTitleLine1 === 'Campeonatos Internos' &&
    home.heroPrimaryCta === 'Inscrever-me Agora';
  const headlineLine1 = isLegacyCopy
    ? 'Competições Internas'
    : home.heroTitleLine1 || 'Competições Internas';
  const headlinePrefix = isLegacyCopy ? 'do Grupo' : home.heroTitlePrefix || 'do Grupo';
  const headlineHighlight = isLegacyCopy ? 'Executive' : home.heroTitleHighlight || 'Executive';
  const heroSubtitle = isLegacyCopy
    ? 'Participa, representa o teu departamento e conquista o título.'
    : home.heroSubtitle;
  const primaryCta = isLegacyCopy
    ? 'Inscreve-te Agora'
    : home.heroPrimaryCta || 'Inscreve-te Agora';
  const secondaryCta = home.heroSecondaryCta || 'Ver Classificação';
  const modalitiesHeading =
    home.modalitiesHeading === 'Modalidades em Competição'
      ? 'Jogos Disponíveis'
      : home.modalitiesHeading || 'Jogos Disponíveis';
  const trophyImageUrl = brand.trophyImageUrl || '/images/hero-trophy-gold.png';
  const heroAccentImageUrl = brand.heroAccentImageUrl || '/images/xadrez-hd.jpg';
  const deadlineLabel = formatDeadlinePt(publicSettings.registrationDeadline);

  // Build seamless continuous track (always wide enough even when 1 real user registers)
  const profiles = showcase.profiles || [];
  const halfTrack = React.useMemo(() => {
    if (profiles.length === 0) return [];
    const repeatCount = Math.max(1, Math.ceil(10 / profiles.length));
    const list: typeof profiles = [];
    for (let i = 0; i < repeatCount; i += 1) {
      list.push(...profiles);
    }
    return list;
  }, [profiles]);

  const standings = showcase.standings || [];

  return (
    <div className="relative flex-1 overflow-hidden bg-[#07080a] text-white">
      {/* ==================== DARK ARENA BACKDROP ==================== */}
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <div
        className="pointer-events-none absolute -top-24 left-[4%] h-[460px] w-40 -skew-x-[26deg] bg-gradient-to-b from-white/[0.045] to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-20 right-[6%] h-[480px] w-56 skew-x-[24deg] bg-gradient-to-b from-white/[0.05] to-transparent"
        aria-hidden="true"
      />

      <div
        className="arena-left-chess-mask pointer-events-none absolute left-0 top-12 hidden xl:block h-[360px] w-[260px] opacity-20"
        aria-hidden="true"
      >
        <img
          src={heroAccentImageUrl}
          alt=""
          className="h-full w-full object-cover grayscale contrast-125 blur-[2px]"
        />
      </div>

      {/* ==================== HERO SECTION WITH LARGER GOLDEN PNG TROPHY ==================== */}
      <section className="relative z-10 pt-8 pb-8 sm:pt-10 sm:pb-10 lg:pt-12 lg:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 lg:gap-10">
            {/* Left: Headline, Short Support Text & Metallic CTA */}
            <div className="md:col-span-7 text-center md:text-left">
              <Reveal delay={0}>
                <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-extrabold tracking-tight text-white leading-[1.08]">
                  {headlineLine1}
                  <br />
                  <span>{headlinePrefix} </span>
                  <span className="bg-gradient-to-b from-neutral-100 via-neutral-400 to-neutral-500 bg-clip-text text-transparent">
                    {headlineHighlight}
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={60}>
                <p className="mt-3 mx-auto md:mx-0 max-w-[44ch] text-sm sm:text-base leading-relaxed text-neutral-300">
                  {heroSubtitle}
                </p>
              </Reveal>

              <Reveal delay={90}>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-neutral-300">
                  <Clock size={13} className="text-white shrink-0" />
                  <span>
                    {publicSettings.registrationsOpen
                      ? `Inscrições abertas até ${deadlineLabel} · Calendário definido após encerramento`
                      : `Inscrições encerradas em ${deadlineLabel} · Calendário de jogos em preparação`}
                  </span>
                </div>
              </Reveal>

              <Reveal delay={120}>
                <div className="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => onGoToRegister()}
                    className="btn-metallic group inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm sm:text-[15px] font-extrabold text-[#08090c] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Gamepad2 size={18} strokeWidth={2.2} />
                    <span>{primaryCta}</span>
                    <ArrowRight
                      size={16}
                      strokeWidth={2.4}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </button>

                  {user && (
                    <button
                      type="button"
                      onClick={() => onNavigate('classificacao')}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-neutral-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/[0.1]"
                    >
                      <Medal size={16} />
                      <span>{secondaryCta}</span>
                    </button>
                  )}
                </div>
              </Reveal>
            </div>

            {/* Right: Larger Realistic Transparent Golden Trophy PNG */}
            <div className="md:col-span-5 flex justify-center md:justify-end">
              <Reveal delay={80} className="relative flex items-center justify-center">
                <div
                  className="pointer-events-none absolute h-56 w-56 sm:h-64 sm:w-64 lg:h-72 lg:w-72 rounded-full bg-amber-400/14 blur-3xl"
                  aria-hidden="true"
                />
                <img
                  src={trophyImageUrl}
                  alt={`Troféu Oficial — ${brand.siteName}`}
                  className="trophy-ambient relative z-10 h-56 sm:h-64 md:h-[290px] lg:h-[340px] xl:h-[360px] w-auto object-contain select-none drop-shadow-[0_22px_32px_rgba(0,0,0,0.8)]"
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== JOGOS DISPONÍVEIS (FULL-COLOR REAL PHOTO CARDS) ==================== */}
      <section className="relative z-10 pt-8 pb-8 sm:pt-10 sm:pb-10 lg:pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centered Section Divider */}
          <Reveal>
            <div className="mb-5 sm:mb-6 flex items-center justify-center gap-4">
              <span className="h-px flex-1 max-w-[200px] bg-gradient-to-r from-transparent to-white/25" />
              <div className="inline-flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/[0.05] text-neutral-200">
                  <Trophy size={15} strokeWidth={2} />
                </span>
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-white">
                  {modalitiesHeading}
                </h2>
              </div>
              <span className="h-px flex-1 max-w-[200px] bg-gradient-to-l from-transparent to-white/25" />
            </div>
          </Reveal>

          {/* 4 Compact Full-Color Real Photo Cards (Zero Grayscale, Zero Dark Overlay) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {games.map((game, idx) => {
              const count = registrations.filter((r) => r.gameId === game.id).length;
              return (
                <Reveal key={game.id} delay={idx * 55}>
                  <button
                    type="button"
                    onClick={() => onGoToRegister(game.id)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#12141a] text-left shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-all duration-300 hover:-translate-y-1.5 hover:border-white/45 hover:shadow-[0_20px_44px_rgba(0,0,0,0.8)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {/* Real Full-Color Photograph — Untouched */}
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#181b22]">
                      <img
                        src={game.image}
                        alt={game.name}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>

                    {/* Clean Compact Dark Info Bar Below Photo */}
                    <div className="flex items-center justify-between gap-2 px-4 py-3.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.06] text-white transition-colors group-hover:bg-white group-hover:text-[#08090c]">
                          <GameIcon gameId={game.id} size={17} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm sm:text-[15px] font-bold text-white leading-tight">
                            {game.name}
                          </h3>
                          <span className="block text-[11px] font-medium text-neutral-400">
                            {game.badgeLabel} · {count}/{game.maxSlots}
                          </span>
                        </div>
                      </div>

                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-neutral-200 transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-white group-hover:bg-white group-hover:text-[#08090c]"
                        aria-hidden="true"
                      >
                        <ArrowRight size={14} strokeWidth={2.3} />
                      </span>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* Small Quick-Access Pill Buttons Below the 4 Game Cards */}
          <Reveal delay={110}>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('competicoes')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-neutral-300 transition-all hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
              >
                <Trophy size={13} />
                <span>Competições</span>
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => onNavigate('classificacao')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-neutral-300 transition-all hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
                >
                  <Medal size={13} />
                  <span>Classificação</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('calendario')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-neutral-300 transition-all hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
              >
                <Calendar size={13} />
                <span>Calendário</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('regulamento')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-neutral-300 transition-all hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
              >
                <BookOpen size={13} />
                <span>Regulamento</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('painel')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-neutral-300 transition-all hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
              >
                <BarChart3 size={13} />
                <span>Minhas Estatísticas</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sobre')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-neutral-300 transition-all hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
              >
                <Info size={13} />
                <span>Sobre Nós</span>
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== CONTINUOUS INFINITE PROFILES CAROUSEL (ONLY PHOTO + NAME) ==================== */}
      {halfTrack.length > 0 && (
        <section className="relative z-10 py-6 sm:py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-4 flex items-center justify-center gap-4">
                <span className="h-px flex-1 max-w-[180px] bg-gradient-to-r from-transparent to-white/20" />
                <div className="inline-flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-neutral-200">
                    <Users size={14} />
                  </span>
                  <h2 className="text-xs sm:text-sm font-bold tracking-wide text-white">
                    Participantes Registados
                  </h2>
                </div>
                <span className="h-px flex-1 max-w-[180px] bg-gradient-to-l from-transparent to-white/20" />
              </div>
            </Reveal>

            <div className="marquee-viewport py-2" aria-label="Perfis registados na plataforma">
              <div className="marquee-track gap-4">
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    className="flex shrink-0 items-center gap-4 pr-4"
                    aria-hidden={dupIdx === 1}
                  >
                    {halfTrack.map((profile, idx) => (
                      <div
                        key={`${dupIdx}-${profile.id}-${idx}`}
                        className="flex shrink-0 items-center gap-3 rounded-full border border-white/12 bg-[#111318] py-2 pl-2 pr-4 shadow-[0_8px_22px_rgba(0,0,0,0.45)]"
                      >
                        {profile.avatarUrl ? (
                          <img
                            src={profile.avatarUrl}
                            alt={profile.fullName}
                            className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-white/25"
                          />
                        ) : (
                          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#08090c]">
                            {getInitials(profile.fullName)}
                          </span>
                        )}
                        <span className="whitespace-nowrap text-xs sm:text-sm font-bold text-white">
                          {profile.fullName}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== STATISTICS & RANKING POSITIONS SECTION ==================== */}
      {standings.length > 0 && (
        <section className="relative z-10 pt-4 pb-12 sm:pt-6 sm:pb-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/[0.05] text-neutral-200">
                    <BarChart3 size={15} />
                  </span>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold tracking-wide text-white">
                      Estatísticas & Posições
                    </h2>
                    <p className="text-[11px] sm:text-xs text-neutral-400">
                      Posição actual de cada colaborador na tabela geral das competições.
                    </p>
                  </div>
                </div>

                {!user && (
                  <button
                    type="button"
                    onClick={() => onNavigate('registar')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-3.5 py-1.5 text-xs font-bold text-white transition-all hover:border-white/50 hover:bg-white/[0.12]"
                  >
                    <span>Criar conta e competir</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </Reveal>

            <Reveal delay={60}>
              <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#111318] shadow-[0_18px_48px_rgba(0,0,0,0.55)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.03] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                        <th className="py-3 pl-4 pr-2 w-16">Pos.</th>
                        <th className="py-3 px-3">Colaborador</th>
                        <th className="py-3 px-3 hidden sm:table-cell">Empresa</th>
                        <th className="py-3 px-2 text-center">J</th>
                        <th className="py-3 px-2 text-center">V / E / D</th>
                        <th className="py-3 px-3 hidden md:table-cell">Aproveitamento</th>
                        <th className="py-3 pl-2 pr-4 text-right">Pontos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.07]">
                      {standings.map((entry) => {
                        const isTop3 = entry.rank <= 3;
                        const rankBadgeStyle =
                          entry.rank === 1
                            ? 'bg-white text-[#08090c] font-black'
                            : entry.rank === 2
                              ? 'bg-neutral-300 text-[#08090c] font-extrabold'
                              : entry.rank === 3
                                ? 'bg-neutral-500 text-white font-extrabold'
                                : 'bg-white/[0.06] text-neutral-300 font-bold';

                        return (
                          <tr
                            key={entry.userId}
                            className="transition-colors hover:bg-white/[0.03]"
                          >
                            <td className="py-2.5 pl-4 pr-2">
                              <span
                                className={`inline-flex h-7 min-w-[30px] items-center justify-center rounded-lg px-2 text-xs ${rankBadgeStyle}`}
                              >
                                {entry.rank}.º
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2.5">
                                {entry.avatarUrl ? (
                                  <img
                                    src={entry.avatarUrl}
                                    alt={entry.fullName}
                                    className={`h-8 w-8 shrink-0 rounded-full object-cover ${
                                      isTop3 ? 'ring-2 ring-white/40' : 'ring-1 ring-white/15'
                                    }`}
                                  />
                                ) : (
                                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-extrabold text-white">
                                    {getInitials(entry.fullName)}
                                  </span>
                                )}
                                <div className="min-w-0">
                                  <div className="truncate font-bold text-white">
                                    {entry.fullName}
                                  </div>
                                  <div className="truncate text-[11px] text-neutral-400">
                                    {entry.department}
                                    {entry.company ? (
                                      <span className="sm:hidden"> · {entry.company}</span>
                                    ) : null}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 hidden sm:table-cell">
                              <span className="inline-flex rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-neutral-200">
                                {entry.company || 'Bee Executive'}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-center font-semibold text-neutral-300">
                              {entry.played}
                            </td>
                            <td className="py-2.5 px-2 text-center text-neutral-300">
                              <span className="font-bold text-white">{entry.wins}</span>
                              <span className="text-neutral-500"> / </span>
                              <span>{entry.draws}</span>
                              <span className="text-neutral-500"> / </span>
                              <span className="text-neutral-400">{entry.losses}</span>
                            </td>
                            <td className="py-2.5 px-3 hidden md:table-cell">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-white transition-all duration-500"
                                    style={{ width: `${Math.min(100, Math.max(0, entry.winRate))}%` }}
                                  />
                                </div>
                                <span className="text-[11px] font-bold text-neutral-300">
                                  {entry.winRate}%
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 pl-2 pr-4 text-right">
                              <span className="inline-flex items-baseline gap-1 font-extrabold text-white">
                                <span className="text-sm sm:text-base">{entry.points}</span>
                                <span className="text-[10px] font-semibold text-neutral-400">
                                  pts
                                </span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* CMS DYNAMIC SECTIONS FOR HOME (if created by Admin) */}
      <CustomSectionsRenderer
        sections={cms.customSections}
        page="inicio"
        onNavigate={onNavigate}
      />
    </div>
  );
};

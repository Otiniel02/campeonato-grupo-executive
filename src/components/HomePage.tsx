import React from 'react';
import { ArrowRight, Calendar, Medal, Trophy, Users } from 'lucide-react';
import { getInitials } from '../data/championshipData';
import { CmsConfig, GameId, NavTab, RankingEntry, Registration, User } from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { GameIcon } from './GameIcons';
import { Reveal } from './Reveal';

interface HomePageProps {
  cms: CmsConfig;
  registrations: Registration[];
  topRankings: RankingEntry[];
  user: User | null;
  onGoToRegister: (gameId?: GameId) => void;
  onNavigate: (tab: NavTab) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  cms,
  registrations,
  topRankings,
  user,
  onGoToRegister,
  onNavigate,
}) => {
  const { home, brand, games } = cms;

  return (
    <>
      {/* EXECUTIVE HERO */}
      <section className="relative overflow-hidden border-b border-neutral-300/70 bg-[#eceef2] pt-10 pb-16 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24">
        <div
          className="exec-hero-bg hero-bg-animate pointer-events-none absolute inset-0 opacity-25 lg:opacity-100"
          style={brand.heroImageUrl ? { backgroundImage: `url('${brand.heroImageUrl}')` } : undefined}
          aria-hidden="true"
        />
        <div className="exec-hero-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <Reveal delay={0}>
              <div className="mb-3.5 inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-600">
                <span className="inline-block h-0.5 w-6 rounded-full bg-[#111317]" />
                <span>{home.heroBadge}</span>
              </div>
            </Reveal>

            <Reveal delay={70}>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111317] leading-[1.12]">
                {home.heroTitleLine1}
                <br />
                {home.heroTitlePrefix}{' '}
                <span className="bg-gradient-to-r from-[#111317] via-[#4b5260] to-[#6b7280] bg-clip-text text-transparent">
                  {home.heroTitleHighlight}
                </span>
              </h1>
            </Reveal>

            <Reveal delay={140}>
              <p className="mt-4 max-w-[50ch] text-sm sm:text-base leading-relaxed text-neutral-600">
                {home.heroSubtitle}
              </p>
            </Reveal>

            <Reveal delay={210}>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onGoToRegister()}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#242830] hover:shadow-md active:translate-y-0"
                >
                  <Trophy size={17} strokeWidth={2.1} />
                  <span>{home.heroPrimaryCta}</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate(user ? 'classificacao' : 'calendario')}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-[#111317] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#111317] hover:bg-neutral-50"
                >
                  {user ? (
                    <>
                      <Medal size={17} strokeWidth={2} />
                      <span>{home.heroSecondaryCta}</span>
                    </>
                  ) : (
                    <>
                      <Calendar size={17} strokeWidth={2} />
                      <span>Ver Calendário</span>
                    </>
                  )}
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FLOATING 3-STATS BAR */}
      <section className="relative z-20 -mt-8 sm:-mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal delay={160}>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-200 rounded-xl border border-neutral-200/90 bg-white shadow-md">
              <div className="flex items-center gap-3.5 p-4 sm:p-5 md:justify-center">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#eceef2] text-[#111317]">
                  <Calendar size={20} strokeWidth={2} />
                </span>
                <div>
                  <span className="block text-xs font-medium text-neutral-500">
                    {home.statsDatesLabel}
                  </span>
                  <strong className="block text-sm sm:text-base font-extrabold text-[#111317]">
                    {home.statsDatesValue}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 sm:p-5 md:justify-center">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#eceef2] text-[#111317]">
                  <Users size={20} strokeWidth={2} />
                </span>
                <div>
                  <span className="block text-xs font-medium text-neutral-500">
                    {home.statsParticipantsLabel}
                  </span>
                  <strong className="block text-sm sm:text-base font-extrabold text-[#111317]">
                    {registrations.length}{' '}
                    {registrations.length === 1 ? 'participante' : 'participantes'}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 sm:p-5 md:justify-center">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#eceef2] text-[#111317]">
                  <Trophy size={20} strokeWidth={2} />
                </span>
                <div>
                  <span className="block text-xs font-medium text-neutral-500">
                    {home.statsFinalsLabel}
                  </span>
                  <strong className="block text-sm sm:text-base font-extrabold text-[#111317]">
                    {home.statsFinalsValue}
                  </strong>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MODALIDADES EM COMPETIÇÃO */}
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#111317]">
                <span className="inline-block h-0.5 w-6 rounded-full bg-[#111317]" />
                <span>{home.modalitiesHeading}</span>
              </h2>

              <button
                type="button"
                onClick={() => onNavigate('competicoes')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111317] transition-all hover:gap-2.5 hover:text-neutral-600"
              >
                <span>Ver todas</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {games.map((game, idx) => (
              <Reveal key={game.id} delay={idx * 75} className="h-full">
                <button
                  type="button"
                  onClick={() => onGoToRegister(game.id)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-neutral-200/90 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#111317] hover:shadow-md"
                >
                  <div className="aspect-video w-full overflow-hidden bg-[#14171c]">
                    <img
                      src={game.image}
                      alt={game.name}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="mb-4 flex items-start gap-3">
                      <GameIcon
                        gameId={game.id}
                        size={22}
                        className="mt-0.5 shrink-0 text-[#111317] transition-transform duration-200 group-hover:scale-110"
                      />
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-[#111317] leading-snug">
                          {game.name}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-neutral-600">
                          {game.cardDescription}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-1">
                      <span className="inline-flex items-center rounded-lg bg-[#eceef2] px-2.5 py-1 text-xs font-bold text-[#111317]">
                        {game.badgeLabel}
                      </span>
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#eceef2] text-[#111317] transition-all duration-200 group-hover:translate-x-1 group-hover:bg-[#111317] group-hover:text-white"
                        aria-hidden="true"
                      >
                        <ArrowRight size={15} strokeWidth={2.3} />
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE TOP 3 PODIUM STRIP (AUTHENTICATED USERS ONLY) */}
      {user && topRankings.length > 0 && (
        <section className="pb-8 sm:pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-block h-0.5 w-5 rounded-full bg-[#111317]" />
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#111317]">
                      Pódio Actual
                    </h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(user ? 'painel' : 'entrar')}
                      className="text-xs font-bold text-neutral-500 hover:text-[#111317]"
                    >
                      {user ? 'O meu desempenho' : 'Ver a minha posição'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('classificacao')}
                      className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#111317] hover:text-neutral-600"
                    >
                      <span>Tabela completa</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {topRankings.slice(0, 3).map((entry, idx) => (
                    <div
                      key={entry.userId}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                        idx === 0
                          ? 'border-[#111317] bg-[#111317] text-white'
                          : 'border-neutral-200 bg-[#f7f8fa] text-[#111317]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                            idx === 0
                              ? 'bg-white text-[#111317]'
                              : 'bg-[#111317] text-white'
                          }`}
                        >
                          {entry.avatarUrl ? (
                            <img
                              src={entry.avatarUrl}
                              alt={entry.fullName}
                              className="h-full w-full rounded-lg object-cover"
                            />
                          ) : (
                            getInitials(entry.fullName)
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-extrabold">
                            {entry.rank}.º {entry.fullName}
                          </div>
                          <div
                            className={`truncate text-xs ${
                              idx === 0 ? 'text-neutral-300' : 'text-neutral-500'
                            }`}
                          >
                            {entry.department}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-extrabold leading-none">{entry.points}</div>
                        <div
                          className={`text-[10px] font-bold uppercase ${
                            idx === 0 ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
                          pts
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* CMS DYNAMIC SECTIONS FOR HOME */}
      <CustomSectionsRenderer
        sections={cms.customSections}
        page="inicio"
        onNavigate={onNavigate}
      />

      {/* DARK EXECUTIVE CTA BANNER */}
      <section className="pb-8 sm:pb-12 lg:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-xl border border-neutral-800 bg-gradient-to-r from-[#111317] via-[#1b1f27] to-[#282d38] p-6 sm:p-8 shadow-md transition-shadow hover:shadow-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-5 lg:gap-8">
                <div className="lg:col-span-5">
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug">
                    {home.ctaTitleLine1}
                    <br />
                    {home.ctaTitleLine2}
                  </h2>
                </div>

                <div className="lg:col-span-4 lg:border-l lg:border-white/15 lg:pl-6">
                  <p className="max-w-[48ch] text-sm leading-relaxed text-neutral-300">
                    {home.ctaDescription}
                  </p>
                </div>

                <div className="lg:col-span-3 lg:flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => onGoToRegister()}
                    className="inline-flex w-full lg:w-auto items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#111317] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-200 active:translate-y-0"
                  >
                    <Users size={17} strokeWidth={2.2} />
                    <span>{home.ctaButtonLabel}</span>
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
};

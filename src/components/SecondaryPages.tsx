import React, { useState } from 'react';
import { ArrowRight, Clock, MapPin, Trophy } from 'lucide-react';
import { CmsConfig, GameId, NavTab, Registration, User } from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { GameIcon } from './GameIcons';
import { QuickNavBar } from './QuickNavBar';
import { Reveal } from './Reveal';

/* ==================== COMPETIÇÕES PAGE ==================== */
interface CompetitionsPageProps {
  cms: CmsConfig;
  registrations: Registration[];
  user: User | null;
  onGoToRegister: (gameId: GameId) => void;
  onNavigate: (tab: NavTab) => void;
}

export const CompetitionsPage: React.FC<CompetitionsPageProps> = ({
  cms,
  registrations,
  user,
  onGoToRegister,
  onNavigate,
}) => {
  const { pages, games } = cms;

  return (
    <div className="relative flex-1 overflow-hidden bg-[#07080a] text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <section className="relative z-10 border-b border-white/10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <span className="inline-block h-0.5 w-5 rounded-full bg-white" />
              <span>{pages.competicoes.badge}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              {pages.competicoes.title}
            </h1>
          </div>
          <p className="max-w-[50ch] text-xs sm:text-sm text-neutral-400">
            {pages.competicoes.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {games.map((game, idx) => {
              const count = registrations.filter((r) => r.gameId === game.id).length;
              const pct = Math.min(100, Math.round((count / Math.max(1, game.maxSlots)) * 100));

              return (
                <Reveal key={game.id} delay={idx * 55}>
                  <article className="group flex h-full flex-col rounded-2xl border border-white/12 bg-[#111318] p-4 sm:p-5 shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-white/30">
                    <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
                      <div className="sm:col-span-5 overflow-hidden rounded-xl bg-[#181b22]">
                        <img
                          src={game.image}
                          alt={game.name}
                          className="aspect-[16/10] w-full object-cover block transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>

                      <div className="sm:col-span-7 flex flex-col">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white">
                              <GameIcon gameId={game.id} size={17} />
                            </span>
                            <h2 className="truncate text-base sm:text-lg font-extrabold tracking-tight text-white">
                              {game.name}
                            </h2>
                          </div>
                          <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[11px] font-bold text-neutral-200">
                            {game.badgeLabel}
                          </span>
                        </div>

                        <p className="mb-2.5 text-xs leading-relaxed text-neutral-300">
                          {game.formatDescription}
                        </p>

                        <div className="mb-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] font-medium text-neutral-400">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={13} className="shrink-0 text-white" />
                            {game.venue}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={13} className="shrink-0 text-white" />
                            {game.duration}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Trophy size={13} className="shrink-0 text-neutral-300" />
                            {game.prize}
                          </span>
                        </div>

                        <div className="mt-auto flex items-center gap-3">
                          <div className="flex-1">
                            <div className="mb-1 flex items-center justify-between text-[11px]">
                              <span className="text-neutral-400">Vagas</span>
                              <span className="font-bold text-white">
                                {count}/{game.maxSlots}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-neutral-300 to-white transition-all duration-500"
                                style={{ width: `${Math.max(8, pct)}%` }}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onGoToRegister(game.id)}
                            className="btn-metallic shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold text-[#08090c] transition-all hover:-translate-y-0.5"
                          >
                            <span>Inscrever</span>
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <QuickNavBar activeTab="competicoes" user={user} onNavigate={onNavigate} />
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="competicoes"
        onNavigate={onNavigate}
      />
    </div>
  );
};

/* ==================== CALENDÁRIO PAGE ==================== */
interface CalendarPageProps {
  cms: CmsConfig;
  user: User | null;
  onGoToRegister: (gameId?: GameId) => void;
  onNavigate: (tab: NavTab) => void;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({
  cms,
  user,
  onGoToRegister,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'todos' | GameId>('todos');

  const events = cms.calendarEvents.filter(
    (ev) => filter === 'todos' || ev.gameId === 'todos' || ev.gameId === filter
  );

  return (
    <div className="relative flex-1 overflow-hidden bg-[#07080a] text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <section className="relative z-10 border-b border-white/10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <span className="inline-block h-0.5 w-5 rounded-full bg-white" />
              <span>{cms.pages.calendario.badge}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              {cms.pages.calendario.title}
            </h1>
          </div>
          <p className="max-w-[50ch] text-xs sm:text-sm text-neutral-400">
            {cms.pages.calendario.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-2xl border border-white/12 bg-[#111318] p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 text-base sm:text-lg font-extrabold tracking-tight text-white">
                  <span className="inline-block h-0.5 w-5 rounded-full bg-white" />
                  <span>{cms.pages.calendario.programHeading || 'Programa dos Jogos'}</span>
                </h2>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'todos' as const, label: 'Todos' },
                    ...cms.games.map((g) => ({ id: g.id, label: g.name })),
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilter(item.id)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-150 ${
                        filter === item.id
                          ? 'border-white bg-white text-[#08090c]'
                          : 'border-white/15 bg-white/[0.04] text-neutral-300 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {events.map((ev, idx) => (
                  <Reveal key={ev.id} delay={idx * 30}>
                    <div className="flex h-full items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition-all duration-200 hover:border-white/25 hover:bg-white/[0.06]">
                      <div className="inline-flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-white/15 bg-[#181b22] text-white">
                        <span className="text-base font-extrabold leading-none">{ev.dayNumber}</span>
                        <span className="mt-0.5 text-[9px] font-bold tracking-wider text-neutral-400">
                          {ev.month}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <h3 className="text-xs sm:text-sm font-extrabold text-white">
                            {ev.title}
                          </h3>
                          <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-neutral-200">
                            {ev.phase}
                          </span>
                        </div>
                        <p className="mb-1.5 text-xs leading-relaxed text-neutral-400">
                          {ev.description}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-neutral-400">
                          <div className="flex flex-wrap gap-x-3 gap-y-1">
                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} className="text-white" />
                              {ev.time}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} className="text-white" />
                              {ev.location}
                            </span>
                          </div>
                          {ev.phase === 'Inscrições' && (
                            <button
                              type="button"
                              onClick={() => onGoToRegister()}
                              className="btn-metallic inline-flex items-center justify-center rounded-full px-3 py-1 text-[11px] font-extrabold text-[#08090c]"
                            >
                              Inscrever
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>

          <QuickNavBar activeTab="calendario" user={user} onNavigate={onNavigate} />
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="calendario"
        onNavigate={onNavigate}
      />
    </div>
  );
};

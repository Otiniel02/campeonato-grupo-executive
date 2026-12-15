import React, { useState } from 'react';
import { ArrowRight, Clock, MapPin, Trophy } from 'lucide-react';
import { CmsConfig, GameId, NavTab, Registration } from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { GameIcon } from './GameIcons';
import { Reveal } from './Reveal';

/* ==================== COMPETIÇÕES PAGE ==================== */
interface CompetitionsPageProps {
  cms: CmsConfig;
  registrations: Registration[];
  onGoToRegister: (gameId: GameId) => void;
  onNavigate: (tab: NavTab) => void;
}

export const CompetitionsPage: React.FC<CompetitionsPageProps> = ({
  cms,
  registrations,
  onGoToRegister,
  onNavigate,
}) => {
  const { pages, games } = cms;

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
            <span>{pages.competicoes.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            {pages.competicoes.title}
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-neutral-300">
            {pages.competicoes.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-7 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {games.map((game, idx) => {
            const count = registrations.filter((r) => r.gameId === game.id).length;
            const pct = Math.min(100, Math.round((count / Math.max(1, game.maxSlots)) * 100));

            return (
              <Reveal key={game.id} delay={idx * 70}>
                <article className="group rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm transition-all duration-300 hover:border-neutral-300 hover:shadow-md">
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-5 lg:gap-6">
                    <div className="md:col-span-5 lg:col-span-4 overflow-hidden rounded-xl bg-[#14171c]">
                      <img
                        src={game.image}
                        alt={game.name}
                        className="aspect-[16/10] w-full object-cover block transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>

                    <div className="md:col-span-7 lg:col-span-8">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <GameIcon gameId={game.id} size={22} className="text-[#111317]" />
                          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#111317]">
                            {game.name}
                          </h2>
                          <span className="inline-flex rounded-lg bg-[#eceef2] px-2.5 py-0.5 text-xs font-bold text-[#111317]">
                            {game.badgeLabel}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onGoToRegister(game.id)}
                          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#111317] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#242830]"
                        >
                          <span>Inscrever-me</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>

                      <p className="mb-3 max-w-[65ch] text-sm leading-relaxed text-neutral-600">
                        {game.formatDescription}
                      </p>

                      <div className="mb-3.5 flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-neutral-700">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={15} className="shrink-0 text-[#111317]" />
                          {game.venue}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={15} className="shrink-0 text-[#111317]" />
                          {game.duration}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Trophy size={15} className="shrink-0 text-neutral-600" />
                          {game.prize}
                        </span>
                      </div>

                      <div className="mb-4 flex flex-wrap gap-2">
                        {game.highlights.map((h) => (
                          <span
                            key={h}
                            className="inline-flex items-center rounded-lg border border-neutral-200 bg-[#f7f8fa] px-2.5 py-1 text-xs font-medium text-neutral-700"
                          >
                            {h}
                          </span>
                        ))}
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-bold text-[#111317]">Ocupação de vagas</span>
                          <span className="text-neutral-500">
                            <strong className="text-[#111317]">{count}</strong> / {game.maxSlots}{' '}
                            {game.slotUnit}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4e7ed]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#111317] to-[#525866] transition-all duration-500"
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="competicoes"
        onNavigate={onNavigate}
      />
    </>
  );
};

/* ==================== CALENDÁRIO PAGE ==================== */
interface CalendarPageProps {
  cms: CmsConfig;
  onGoToRegister: (gameId?: GameId) => void;
  onNavigate: (tab: NavTab) => void;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({ cms, onGoToRegister, onNavigate }) => {
  const [filter, setFilter] = useState<'todos' | GameId>('todos');

  const events = cms.calendarEvents.filter(
    (ev) => filter === 'todos' || ev.gameId === 'todos' || ev.gameId === filter
  );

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
            <span>{cms.pages.calendario.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            {cms.pages.calendario.title}
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-neutral-300">
            {cms.pages.calendario.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-7 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <h2 className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-extrabold tracking-tight text-[#111317]">
                  <span className="inline-block h-0.5 w-5 rounded-full bg-[#111317]" />
                  <span>Programa dos Jogos</span>
                </h2>

                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'todos' as const, label: 'Todos' },
                    ...cms.games.map((g) => ({ id: g.id, label: g.name })),
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilter(item.id)}
                      className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-150 ${
                        filter === item.id
                          ? 'border-[#111317] bg-[#111317] text-white shadow-xs'
                          : 'border-neutral-300 bg-white text-neutral-600 hover:border-[#111317] hover:text-[#111317]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {events.map((ev, idx) => (
                  <Reveal key={ev.id} delay={idx * 40}>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-neutral-200/80 bg-[#f7f8fa] p-4 transition-all duration-200 hover:translate-x-1 hover:bg-white hover:shadow-sm">
                      <div className="inline-flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#2b303a] to-[#111317] text-white shadow-xs">
                        <span className="text-lg font-extrabold leading-none">{ev.dayNumber}</span>
                        <span className="mt-0.5 text-[10px] font-bold tracking-wider text-neutral-300">
                          {ev.month}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#111317]">
                            {ev.title}
                          </h3>
                          <span className="rounded-md bg-[#eceef2] px-2.5 py-0.5 text-xs font-bold text-[#111317]">
                            {ev.phase}
                          </span>
                        </div>
                        <p className="mb-2 max-w-[65ch] text-xs sm:text-sm leading-relaxed text-neutral-600">
                          {ev.description}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-neutral-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={14} className="text-[#111317]" />
                            {ev.time}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={14} className="text-[#111317]" />
                            {ev.location}
                          </span>
                        </div>
                      </div>

                      {ev.phase === 'Inscrições' && (
                        <button
                          type="button"
                          onClick={() => onGoToRegister()}
                          className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center rounded-lg bg-[#111317] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#242830]"
                        >
                          Inscrever-me
                        </button>
                      )}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="calendario"
        onNavigate={onNavigate}
      />
    </>
  );
};

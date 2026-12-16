import React, { useEffect, useState } from 'react';
import { Award, Medal, Search, Trophy, TrendingUp } from 'lucide-react';
import { getGameName, getInitials } from '../data/championshipData';
import { fetchRankingsApi } from '../services/api';
import { CmsConfig, GameId, NavTab, RankingEntry, User } from '../types';
import { FormBadges } from './Charts';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { QuickNavBar } from './QuickNavBar';
import { Reveal } from './Reveal';

interface RankingsPageProps {
  cms: CmsConfig;
  currentUser: User | null;
  onNavigate: (tab: NavTab) => void;
}

export const RankingsPage: React.FC<RankingsPageProps> = ({ cms, currentUser, onNavigate }) => {
  const [selectedGame, setSelectedGame] = useState<'todos' | GameId>('todos');
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchRankingsApi(selectedGame)
      .then((rows) => {
        if (active) setRankings(rows);
      })
      .catch(() => {
        if (active) setRankings([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedGame]);

  const filtered = rankings.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return r.fullName.toLowerCase().includes(q) || r.department.toLowerCase().includes(q);
  });

  const top3 = rankings.slice(0, 3);

  return (
    <div className="relative flex-1 overflow-hidden bg-[#07080a] text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <section className="relative z-10 border-b border-white/10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <span className="inline-block h-0.5 w-5 rounded-full bg-white" />
              <span>{cms.pages.classificacao.badge}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              {cms.pages.classificacao.title}
            </h1>
          </div>
          <p className="max-w-[50ch] text-xs sm:text-sm text-neutral-400">
            {cms.pages.classificacao.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {top3.length > 0 && (
            <Reveal>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {top3.map((entry, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <div
                      key={entry.userId}
                      className={`rounded-2xl border p-5 transition-all ${
                        isFirst
                          ? 'border-white/35 bg-white/[0.09] text-white shadow-[0_14px_38px_rgba(0,0,0,0.55)]'
                          : 'border-white/12 bg-[#111318] text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            isFirst
                              ? 'bg-white text-[#08090c]'
                              : 'border border-white/15 bg-white/[0.06] text-neutral-200'
                          }`}
                        >
                          {isFirst ? <Trophy size={13} /> : <Medal size={13} />}
                          <span>{entry.rank}.º Lugar</span>
                        </span>
                        <span className="text-xs font-bold text-neutral-400">
                          {entry.winRate}% vitórias
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        {entry.avatarUrl ? (
                          <img
                            src={entry.avatarUrl}
                            alt={entry.fullName}
                            className="h-11 w-11 rounded-full object-cover ring-2 ring-white/20"
                          />
                        ) : (
                          <span
                            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                              isFirst
                                ? 'bg-white text-[#08090c]'
                                : 'bg-white/15 text-white'
                            }`}
                          >
                            {getInitials(entry.fullName)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-base font-extrabold">{entry.fullName}</div>
                          <div className="truncate text-xs text-neutral-400">{entry.department}</div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-3">
                        <div>
                          <span className="block text-[11px] font-semibold text-neutral-400">
                            Pontuação
                          </span>
                          <strong className="text-2xl font-extrabold leading-none text-white">
                            {entry.points} <span className="text-xs font-semibold text-neutral-400">pts</span>
                          </strong>
                        </div>
                        <div className="text-right text-xs font-semibold text-neutral-400">
                          {entry.wins}V · {entry.draws}E · {entry.losses}D
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          )}

          <Reveal delay={60}>
            <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
              <div className="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'todos' as const, label: 'Classificação Geral' },
                    ...cms.games.map((g) => ({ id: g.id, label: g.name })),
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedGame(item.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                        selectedGame === item.id
                          ? 'border-white bg-white text-[#08090c]'
                          : 'border-white/15 bg-white/[0.04] text-neutral-300 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full lg:w-64">
                  <Search
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Pesquisar participante..."
                    className="h-10 w-full rounded-full border border-white/15 bg-white/[0.05] pl-9 pr-3 text-sm text-white placeholder-neutral-500 outline-none focus:border-white/50"
                  />
                </div>
              </div>

              {loading ? (
                <div className="py-12 text-center text-sm font-semibold text-neutral-400">
                  A actualizar classificações...
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.03] py-10 text-center text-sm text-neutral-400">
                  Nenhum participante encontrado para o filtro actual.
                </div>
              ) : (
                <div className="-mx-5 sm:mx-0 overflow-x-auto">
                  <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                    <table className="min-w-[680px] w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                          <th className="py-2.5 pr-3">Pos.</th>
                          <th className="py-2.5 px-3">Participante</th>
                          <th className="py-2.5 px-3">Departamento</th>
                          <th className="py-2.5 px-3 text-center">Jogos</th>
                          <th className="py-2.5 px-3 text-center">V / E / D</th>
                          <th className="py-2.5 px-3">Eficácia</th>
                          <th className="py-2.5 px-3">Forma</th>
                          <th className="py-2.5 pl-3 text-right">Pontos</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {filtered.map((row) => {
                          const isMe = currentUser && currentUser.id === row.userId;
                          return (
                            <tr
                              key={row.userId}
                              className={`transition-colors ${
                                isMe ? 'bg-white/[0.08]' : 'hover:bg-white/[0.03]'
                              }`}
                            >
                              <td className="py-3 pr-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold ${
                                    row.rank === 1
                                      ? 'bg-white text-[#08090c]'
                                      : row.rank <= 3
                                        ? 'border border-white/20 bg-white/10 text-white'
                                        : 'text-neutral-400'
                                  }`}
                                >
                                  {row.rank}
                                </span>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-2.5">
                                  {row.avatarUrl ? (
                                    <img
                                      src={row.avatarUrl}
                                      alt={row.fullName}
                                      className="h-8 w-8 rounded-full object-cover"
                                    />
                                  ) : (
                                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-extrabold text-white">
                                      {getInitials(row.fullName)}
                                    </span>
                                  )}
                                  <div>
                                    <div className="font-bold text-white flex items-center gap-1.5">
                                      <span>{row.fullName}</span>
                                      {isMe && (
                                        <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-[#08090c]">
                                          Tu
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-neutral-400">
                                      Destaque: {getGameName(row.bestGame, cms.games)}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap text-neutral-300">
                                {row.department}
                              </td>
                              <td className="py-3 px-3 text-center font-bold text-white">
                                {row.played}
                              </td>
                              <td className="py-3 px-3 text-center whitespace-nowrap text-xs font-semibold text-neutral-400">
                                <span className="text-white font-bold">{row.wins}</span> /{' '}
                                {row.draws} / {row.losses}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/12">
                                    <div
                                      className="h-full rounded-full bg-white"
                                      style={{ width: `${row.winRate}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-white">
                                    {row.winRate}%
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <FormBadges form={row.recentForm} />
                              </td>
                              <td className="py-3 pl-3 text-right whitespace-nowrap">
                                <span className="text-base font-extrabold text-white">
                                  {row.points}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-neutral-400">
                <div className="inline-flex items-center gap-2">
                  <TrendingUp size={15} className="text-white" />
                  <span>Classificação calculada automaticamente a partir dos resultados oficiais.</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('painel')}
                  className="inline-flex items-center gap-1.5 font-bold text-white hover:underline"
                >
                  <Award size={14} />
                  <span>Ver o meu painel individual</span>
                </button>
              </div>
            </div>
          </Reveal>

          <QuickNavBar activeTab="classificacao" user={currentUser} onNavigate={onNavigate} />
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="classificacao"
        onNavigate={onNavigate}
      />
    </div>
  );
};

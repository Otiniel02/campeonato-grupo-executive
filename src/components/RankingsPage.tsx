import React, { useEffect, useState } from 'react';
import { Award, Medal, Search, Trophy, TrendingUp } from 'lucide-react';
import { getGameName, getInitials } from '../data/championshipData';
import { fetchRankingsApi } from '../services/api';
import { CmsConfig, GameId, NavTab, RankingEntry, User } from '../types';
import { FormBadges } from './Charts';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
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
    return (
      r.fullName.toLowerCase().includes(q) || r.department.toLowerCase().includes(q)
    );
  });

  const top3 = rankings.slice(0, 3);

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
            <span>{cms.pages.classificacao.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            {cms.pages.classificacao.title}
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-neutral-300">
            {cms.pages.classificacao.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-7 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Podium Top 3 */}
          {top3.length > 0 && (
            <Reveal>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {top3.map((entry, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <div
                      key={entry.userId}
                      className={`rounded-xl border p-5 shadow-sm transition-all ${
                        isFirst
                          ? 'border-[#111317] bg-[#111317] text-white'
                          : 'border-neutral-200/90 bg-white text-[#111317]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            isFirst
                              ? 'bg-white/15 text-white'
                              : 'bg-[#eceef2] text-[#111317]'
                          }`}
                        >
                          {isFirst ? <Trophy size={13} /> : <Medal size={13} />}
                          <span>{entry.rank}.º Lugar</span>
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            isFirst ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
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
                                ? 'bg-white text-[#111317]'
                                : 'bg-[#111317] text-white'
                            }`}
                          >
                            {getInitials(entry.fullName)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-base font-extrabold">{entry.fullName}</div>
                          <div
                            className={`truncate text-xs ${
                              isFirst ? 'text-neutral-300' : 'text-neutral-500'
                            }`}
                          >
                            {entry.department}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`mt-4 flex items-end justify-between border-t pt-3 ${
                          isFirst ? 'border-white/15' : 'border-neutral-200'
                        }`}
                      >
                        <div>
                          <span
                            className={`block text-[11px] font-semibold ${
                              isFirst ? 'text-neutral-300' : 'text-neutral-500'
                            }`}
                          >
                            Pontuação
                          </span>
                          <strong className="text-2xl font-extrabold leading-none">
                            {entry.points} <span className="text-xs font-semibold">pts</span>
                          </strong>
                        </div>
                        <div className="text-right text-xs font-semibold">
                          <span className={isFirst ? 'text-neutral-300' : 'text-neutral-500'}>
                            {entry.wins}V · {entry.draws}E · {entry.losses}D
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          )}

          {/* Standings Table */}
          <Reveal delay={60}>
            <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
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
                      className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                        selectedGame === item.id
                          ? 'border-[#111317] bg-[#111317] text-white'
                          : 'border-neutral-300 bg-white text-neutral-600 hover:border-[#111317] hover:text-[#111317]'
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
                    className="h-10 w-full rounded-lg border border-neutral-300 bg-neutral-50 pl-9 pr-3 text-sm text-[#111317] outline-none focus:border-[#111317] focus:bg-white"
                  />
                </div>
              </div>

              {loading ? (
                <div className="py-12 text-center text-sm font-semibold text-neutral-500">
                  A actualizar classificações...
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-200 bg-[#f7f8fa] py-10 text-center text-sm text-neutral-500">
                  Nenhum participante encontrado para o filtro actual.
                </div>
              ) : (
                <div className="-mx-5 sm:mx-0 overflow-x-auto">
                  <div className="inline-block min-w-full align-middle px-5 sm:px-0">
                    <table className="min-w-[680px] w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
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
                      <tbody className="divide-y divide-neutral-100">
                        {filtered.map((row) => {
                          const isMe = currentUser && currentUser.id === row.userId;
                          return (
                            <tr
                              key={row.userId}
                              className={`transition-colors ${
                                isMe ? 'bg-[#f4f5f8] font-semibold' : 'hover:bg-neutral-50'
                              }`}
                            >
                              <td className="py-3 pr-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold ${
                                    row.rank === 1
                                      ? 'bg-[#111317] text-white'
                                      : row.rank <= 3
                                        ? 'bg-[#eceef2] text-[#111317]'
                                        : 'text-neutral-600'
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
                                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eceef2] text-[11px] font-extrabold text-[#111317]">
                                      {getInitials(row.fullName)}
                                    </span>
                                  )}
                                  <div>
                                    <div className="font-bold text-[#111317] flex items-center gap-1.5">
                                      <span>{row.fullName}</span>
                                      {isMe && (
                                        <span className="rounded bg-[#111317] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                          Tu
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-neutral-500">
                                      Destaque: {getGameName(row.bestGame, cms.games)}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap text-neutral-600">
                                {row.department}
                              </td>
                              <td className="py-3 px-3 text-center font-bold text-[#111317]">
                                {row.played}
                              </td>
                              <td className="py-3 px-3 text-center whitespace-nowrap text-xs font-semibold text-neutral-600">
                                <span className="text-[#111317] font-bold">{row.wins}</span> /{' '}
                                {row.draws} / {row.losses}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#eceef2]">
                                    <div
                                      className="h-full rounded-full bg-[#111317]"
                                      style={{ width: `${row.winRate}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-[#111317]">
                                    {row.winRate}%
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <FormBadges form={row.recentForm} />
                              </td>
                              <td className="py-3 pl-3 text-right whitespace-nowrap">
                                <span className="text-base font-extrabold text-[#111317]">
                                  {row.points}
                                </span>
                                {row.bonusPoints !== 0 && (
                                  <span
                                    title={row.bonusReason || 'Ajuste oficial'}
                                    className="ml-1 text-[10px] font-bold text-neutral-500"
                                  >
                                    ({row.bonusPoints > 0 ? `+${row.bonusPoints}` : row.bonusPoints})
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4 text-xs text-neutral-500">
                <div className="inline-flex items-center gap-2">
                  <TrendingUp size={15} className="text-[#111317]" />
                  <span>Classificação calculada automaticamente a partir dos resultados oficiais.</span>
                </div>
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('painel')}
                    className="inline-flex items-center gap-1.5 font-bold text-[#111317] hover:underline"
                  >
                    <Award size={14} />
                    <span>Ver o meu painel individual</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('entrar')}
                    className="font-bold text-[#111317] hover:underline"
                  >
                    Iniciar sessão para ver estatísticas pessoais
                  </button>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="classificacao"
        onNavigate={onNavigate}
      />
    </>
  );
};

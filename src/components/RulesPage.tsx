import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Printer,
  Search,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { CmsConfig, NavTab } from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { Reveal } from './Reveal';

interface RulesPageProps {
  cms: CmsConfig;
  onGoToRegister: () => void;
  onGoToCalendar: () => void;
  onNavigate: (tab: NavTab) => void;
}

export const RulesPage: React.FC<RulesPageProps> = ({
  cms,
  onGoToRegister,
  onGoToCalendar,
  onNavigate,
}) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filters = useMemo(
    () => [
      { id: 'all', label: 'Todas' },
      ...cms.rulesSections.map((s) => ({
        id: s.id,
        label: s.title.replace(/^\d+\.\s*/, '').replace(/^Regras de\s+/i, ''),
      })),
    ],
    [cms.rulesSections]
  );

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cms.rulesSections.filter((sec) => {
      const matchesCat = activeCategory === 'all' || sec.id === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        sec.title.toLowerCase().includes(q) ||
        sec.items.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query, cms.rulesSections]);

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
            <span>{cms.pages.regulamento.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            {cms.pages.regulamento.title}
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm sm:text-base leading-relaxed text-neutral-300">
            {cms.pages.regulamento.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-7 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Summary Pillars */}
          <Reveal>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                { icon: Users, title: 'Inscrição Gratuita', desc: 'Aberto a todos os colaboradores.' },
                { icon: Clock, title: 'Tolerância 10 min', desc: 'Pontualidade em cada jornada.' },
                { icon: ShieldCheck, title: 'Desportivismo', desc: 'Respeito e transparência.' },
                { icon: Trophy, title: 'Prémios Oficiais', desc: 'Troféus em todas as modalidades.' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-neutral-200/90 bg-white p-4 shadow-sm"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eceef2] text-[#111317]">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#111317]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-500">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={60}>
            <div className="rounded-xl border border-neutral-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-neutral-200 pb-5">
                <div className="flex items-center gap-2.5">
                  <BookOpen size={20} className="shrink-0 text-[#111317]" />
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#111317]">
                      Normas por Modalidade
                    </h2>
                    <p className="text-xs text-neutral-500">
                      Filtra por tema ou pesquisa uma regra específica.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative">
                    <Search
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                    />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Pesquisar regra..."
                      className="h-10 w-full sm:w-64 rounded-lg border border-neutral-300 bg-neutral-50 pl-9 pr-3 text-sm text-[#111317] outline-none focus:border-[#111317] focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 text-xs sm:text-sm font-semibold text-[#111317] hover:border-[#111317]"
                  >
                    <Printer size={15} />
                    <span>Imprimir</span>
                  </button>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap gap-2">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveCategory(f.id)}
                    className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                      activeCategory === f.id
                        ? 'border-[#111317] bg-[#111317] text-white'
                        : 'border-neutral-300 bg-white text-neutral-600 hover:border-[#111317] hover:text-[#111317]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredSections.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-300 bg-[#f7f8fa] p-8 text-center">
                  <p className="text-sm font-semibold text-neutral-600">
                    Nenhuma regra encontrada para &ldquo;{query}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveCategory('all');
                    }}
                    className="mt-3 rounded-lg bg-[#111317] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Limpar filtros
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredSections.map((sec, idx) => (
                    <Reveal key={sec.id} delay={idx * 45}>
                      <div className="h-full rounded-xl border border-neutral-200/80 bg-[#f7f8fa] p-5 transition-all hover:border-neutral-300 hover:bg-white">
                        <h3 className="mb-3 flex items-center gap-2.5 text-sm sm:text-base font-extrabold text-[#111317]">
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#111317] text-xs font-bold text-white">
                            {idx + 1}
                          </span>
                          <span>{sec.title.replace(/^\d+\.\s*/, '')}</span>
                        </h3>
                        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-neutral-600">
                          {sec.items.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <CheckCircle2
                                size={15}
                                className="mt-0.5 shrink-0 text-[#111317]"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Reveal>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-[#f4f5f7] p-4 sm:p-5">
                <div>
                  <h4 className="text-sm font-extrabold text-[#111317]">Pronto para competir?</h4>
                  <p className="text-xs sm:text-sm text-neutral-600">
                    Consulta as datas das eliminatórias ou confirma já a tua inscrição.
                  </p>
                </div>
                <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={onGoToCalendar}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#111317] hover:border-[#111317]"
                  >
                    <Calendar size={15} />
                    <span>Calendário</span>
                  </button>
                  <button
                    type="button"
                    onClick={onGoToRegister}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#111317] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#242830]"
                  >
                    <span>Inscrever-me Agora</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="regulamento"
        onNavigate={onNavigate}
      />
    </>
  );
};

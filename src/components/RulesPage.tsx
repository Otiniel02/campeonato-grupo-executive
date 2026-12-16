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
import { CmsConfig, NavTab, User } from '../types';
import { CustomSectionsRenderer } from './CustomSectionsRenderer';
import { QuickNavBar } from './QuickNavBar';
import { Reveal } from './Reveal';

interface RulesPageProps {
  cms: CmsConfig;
  user: User | null;
  onGoToRegister: () => void;
  onGoToCalendar: () => void;
  onNavigate: (tab: NavTab) => void;
}

export const RulesPage: React.FC<RulesPageProps> = ({
  cms,
  user,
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
    <div className="relative overflow-hidden bg-[#07080a] text-white">
      <div className="arena-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <section className="relative z-10 border-b border-white/10 pt-8 pb-8 sm:pt-10 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-2.5 inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-neutral-400">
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

      <section className="relative z-10 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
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
                    className="flex items-start gap-3 rounded-2xl border border-white/12 bg-[#111318] p-4"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h3 className="text-xs sm:text-sm font-extrabold text-white">{item.title}</h3>
                      <p className="mt-0.5 text-xs text-neutral-400">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={60}>
            <div className="rounded-2xl border border-white/12 bg-[#111318] p-5 sm:p-6">
              <div className="mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-2.5">
                  <BookOpen size={20} className="shrink-0 text-white" />
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                      Normas por Modalidade
                    </h2>
                    <p className="text-xs text-neutral-400">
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
                      className="h-10 w-full sm:w-64 rounded-full border border-white/15 bg-white/[0.05] pl-9 pr-3 text-sm text-white placeholder-neutral-500 outline-none focus:border-white/50"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 text-xs sm:text-sm font-semibold text-neutral-200 hover:border-white/50 hover:text-white"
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
                    className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                      activeCategory === f.id
                        ? 'border-white bg-white text-[#08090c]'
                        : 'border-white/15 bg-white/[0.04] text-neutral-300 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredSections.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-8 text-center">
                  <p className="text-sm font-semibold text-neutral-300">
                    Nenhuma regra encontrada para &ldquo;{query}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveCategory('all');
                    }}
                    className="mt-3 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#08090c]"
                  >
                    Limpar filtros
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredSections.map((sec, idx) => (
                    <Reveal key={sec.id} delay={idx * 45}>
                      <div className="h-full rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-all hover:border-white/25 hover:bg-white/[0.05]">
                        <h3 className="mb-3 flex items-center gap-2.5 text-sm sm:text-base font-extrabold text-white">
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-[#08090c]">
                            {idx + 1}
                          </span>
                          <span>{sec.title.replace(/^\d+\.\s*/, '')}</span>
                        </h3>
                        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-neutral-300">
                          {sec.items.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-neutral-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Reveal>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-white/12 bg-white/[0.04] p-4 sm:p-5">
                <div>
                  <h4 className="text-sm font-extrabold text-white">Pronto para competir?</h4>
                  <p className="text-xs sm:text-sm text-neutral-400">
                    Consulta as datas das eliminatórias ou confirma já a tua inscrição.
                  </p>
                </div>
                <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={onGoToCalendar}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:border-white/50"
                  >
                    <Calendar size={15} />
                    <span>Calendário</span>
                  </button>
                  <button
                    type="button"
                    onClick={onGoToRegister}
                    className="btn-metallic inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#08090c]"
                  >
                    <span>Inscreve-te Agora</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>

          <QuickNavBar activeTab="regulamento" user={user} onNavigate={onNavigate} />
        </div>
      </section>

      <CustomSectionsRenderer
        sections={cms.customSections}
        page="regulamento"
        onNavigate={onNavigate}
      />
    </div>
  );
};

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CustomSection, NavTab } from '../types';
import { Reveal } from './Reveal';

interface CustomSectionsRendererProps {
  sections: CustomSection[];
  page: CustomSection['page'];
  onNavigate: (tab: NavTab) => void;
}

export const CustomSectionsRenderer: React.FC<CustomSectionsRendererProps> = ({
  sections,
  page,
  onNavigate,
}) => {
  const active = (sections || [])
    .filter((s) => s.visible && s.page === page)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (active.length === 0) return null;

  return (
    <section className="py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {active.map((sec, idx) => (
          <Reveal key={sec.id} delay={idx * 60}>
            <div className="overflow-hidden rounded-xl border border-neutral-200/90 bg-white shadow-sm">
              <div
                className={`grid grid-cols-1 ${sec.imageUrl ? 'lg:grid-cols-12' : ''} items-center`}
              >
                {sec.imageUrl && (
                  <div className="lg:col-span-5 h-56 lg:h-full bg-[#14171c]">
                    <img
                      src={sec.imageUrl}
                      alt={sec.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className={`${sec.imageUrl ? 'lg:col-span-7' : ''} p-6 sm:p-8`}>
                  {sec.subtitle && (
                    <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
                      <span className="inline-block h-0.5 w-5 rounded-full bg-[#111317]" />
                      <span>{sec.subtitle}</span>
                    </div>
                  )}
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111317]">
                    {sec.title}
                  </h2>
                  {sec.content && (
                    <p className="mt-2.5 max-w-[65ch] text-sm sm:text-base leading-relaxed text-neutral-600 whitespace-pre-line">
                      {sec.content}
                    </p>
                  )}
                  {sec.ctaLabel && sec.ctaTarget && (
                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() => onNavigate(sec.ctaTarget!)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#111317] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#242830]"
                      >
                        <span>{sec.ctaLabel}</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

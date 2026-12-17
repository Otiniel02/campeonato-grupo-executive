import React from 'react';

interface FooterProps {
  variant?: 'dark' | 'light';
}

const COMPANY_LOGOS = [
  {
    id: 'bee-executive',
    name: 'Bee Executive',
    src: '/images/companies/bee-executive.png',
    darkImgClass: 'max-h-10 sm:max-h-11',
    lightImgClass: 'max-h-8 sm:max-h-9',
  },
  {
    id: 'blend',
    name: 'Blend',
    src: '/images/companies/blend.png',
    darkImgClass: 'max-h-7 sm:max-h-8',
    lightImgClass: 'max-h-6 sm:max-h-7',
  },
  {
    id: 'edicenter',
    name: 'Edicenter Publicações, LDA',
    src: '/images/companies/edicenter.png',
    darkImgClass: 'max-h-11 sm:max-h-12',
    lightImgClass: 'max-h-9 sm:max-h-10',
  },
] as const;

export const Footer: React.FC<FooterProps> = ({ variant = 'dark' }) => {
  if (variant === 'light') {
    return (
      <footer className="mt-auto border-t border-neutral-200 bg-white px-4 sm:px-6 lg:px-8 py-4">
        <div className="mx-auto grid max-w-2xl grid-cols-1 sm:grid-cols-3 gap-3">
          {COMPANY_LOGOS.map((company) => (
            <div
              key={company.id}
              title={company.name}
              className="flex h-14 sm:h-16 items-center justify-center rounded-xl border border-neutral-200/90 bg-white px-4 py-2.5 shadow-xs transition-transform duration-300 hover:-translate-y-0.5"
            >
              <img
                src={company.src}
                alt={company.name}
                loading="lazy"
                className={`${company.lightImgClass} max-w-full w-auto object-contain select-none`}
              />
            </div>
          ))}
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative z-10 mt-auto border-t border-white/10 bg-[#060709]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        aria-hidden="true"
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
          {COMPANY_LOGOS.map((company) => (
            <div
              key={company.id}
              title={company.name}
              className="group flex h-[76px] sm:h-[84px] items-center justify-center rounded-2xl border border-white/15 bg-white px-5 py-3.5 shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:border-white/70 hover:shadow-[0_16px_34px_rgba(255,255,255,0.08)]"
            >
              <img
                src={company.src}
                alt={company.name}
                loading="lazy"
                className={`${company.darkImgClass} max-w-full w-auto object-contain select-none transition-transform duration-300 group-hover:scale-[1.03]`}
              />
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
};

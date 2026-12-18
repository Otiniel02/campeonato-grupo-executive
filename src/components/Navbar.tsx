import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Edit3,
  LayoutDashboard,
  LogOut,
  Shield,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { getInitials } from '../data/championshipData';
import { CmsConfig, NavTab, PublicSettings, User } from '../types';
import { ExecutiveLogo } from './ExecutiveLogo';

interface NavbarProps {
  activeTab: NavTab;
  cms: CmsConfig;
  publicSettings: PublicSettings;
  user: User | null;
  onSelectTab: (tab: NavTab) => void;
  onOpenProfile: () => void;
  onLogout: () => Promise<void>;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  cms,
  publicSettings,
  user,
  onSelectTab,
  onOpenProfile,
  onLogout,
}) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    setUserMenuOpen(false);
  };

  const statsLabel = cms.ui?.statsButtonLabel || 'Minhas Estatísticas';
  const loginLabel = cms.ui?.loginButtonLabel || 'Entrar';
  const accountLabel = cms.ui?.accountButtonLabel || 'A minha conta';

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#08090c]/95 text-white backdrop-blur-xl">
      {publicSettings.maintenanceNotice && (
        <div className="border-b border-white/10 bg-[#14161b] px-4 py-1.5 text-center text-xs font-medium text-neutral-200">
          {publicSettings.maintenanceNotice}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-[70px] sm:h-[82px] items-center justify-between gap-3">
          {/* Original Grupo Executive Logo — Larger & Proportionally Preserved */}
          <button
            type="button"
            onClick={() => handleNav('inicio')}
            aria-label={`${cms.brand.siteName} — Início`}
            className="inline-flex shrink-0 items-center py-1 transition-opacity hover:opacity-80 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-md"
          >
            <ExecutiveLogo
              inverted
              logoUrl={cms.brand.logoUrl}
              alt={cms.brand.siteName}
              className="h-7 sm:h-9 lg:h-11"
            />
          </button>

          {/* Header Actions ONLY: «Minhas Estatísticas» + «Entrar» / «A minha conta» */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleNav('painel')}
              className={`inline-flex items-center justify-center gap-2 rounded-full border px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === 'painel'
                  ? 'border-white bg-white text-[#08090c] shadow-[0_0_20px_rgba(255,255,255,0.18)]'
                  : 'border-white/20 bg-white/[0.04] text-neutral-100 hover:border-white/50 hover:bg-white/[0.1]'
              }`}
            >
              <BarChart3 size={15} strokeWidth={2.2} />
              <span className="hidden sm:inline">{statsLabel}</span>
              <span className="sm:hidden">Estatísticas</span>
            </button>

            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.07] pl-1.5 pr-3 sm:pr-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white transition-all hover:border-white/55 hover:bg-white/[0.14]"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-[#08090c]">
                      {getInitials(user.fullName)}
                    </span>
                  )}
                  <span className="hidden sm:inline">{accountLabel}</span>
                  <span className="sm:hidden">Conta</span>
                  <ChevronDown size={14} className="text-neutral-300" />
                </button>

                {userMenuOpen && (
                  <div className="dropdown-enter absolute right-0 top-[calc(100%+10px)] w-56 rounded-2xl border border-white/15 bg-[#111317] p-1.5 text-white shadow-2xl">
                    <div className="border-b border-white/10 px-3 py-2.5">
                      <div className="truncate text-xs font-bold text-white">{user.fullName}</div>
                      <div className="truncate text-[11px] text-neutral-400">
                        {user.company ? `${user.company} · ${user.department}` : user.department}
                      </div>
                    </div>
                    <div className="py-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onOpenProfile();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-neutral-100 hover:bg-white/10"
                      >
                        <Edit3 size={14} />
                        <span>Editar Perfil</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('painel')}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-neutral-100 hover:bg-white/10"
                      >
                        <LayoutDashboard size={14} />
                        <span>Minhas Estatísticas</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('classificacao')}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-neutral-100 hover:bg-white/10"
                      >
                        <Trophy size={14} />
                        <span>Classificação Geral</span>
                      </button>
                      {user.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleNav('admin')}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-neutral-100 hover:bg-white/10"
                        >
                          <Shield size={14} />
                          <span>Área Administrativa</span>
                        </button>
                      )}
                      <div className="my-1 border-t border-white/10" />
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onLogout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-neutral-400 hover:bg-white/10 hover:text-white"
                      >
                        <LogOut size={14} />
                        <span>Terminar Sessão</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('entrar')}
                className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  activeTab === 'entrar' || activeTab === 'registar'
                    ? 'border-white bg-white text-[#08090c]'
                    : 'border-white/20 bg-white/[0.04] text-neutral-100 hover:border-white/50 hover:bg-white/[0.1]'
                }`}
              >
                <UserIcon size={15} strokeWidth={2.2} />
                <span>{loginLabel}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

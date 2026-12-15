import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  Trophy,
  User as UserIcon,
  X,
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
  onLogout: () => Promise<void>;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  cms,
  publicSettings,
  user,
  onSelectTab,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const headerNavItems = [...(cms.navItems || [])]
    .filter((item) => item.visibleInHeader && (user || item.target !== 'classificacao'))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200/90 bg-white/95 backdrop-blur-md transition-shadow">
      {publicSettings.maintenanceNotice && (
        <div className="bg-[#111317] px-4 py-1.5 text-center text-xs font-semibold text-neutral-100">
          {publicSettings.maintenanceNotice}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-[72px] items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNav('inicio')}
            aria-label={`${cms.brand.siteName} — Início`}
            className="inline-flex shrink-0 items-center py-1 transition-opacity hover:opacity-80 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111317] rounded-md"
          >
            <ExecutiveLogo
              logoUrl={cms.brand.logoUrl}
              alt={cms.brand.siteName}
              className="h-6 sm:h-8 lg:h-9"
            />
          </button>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-6 xl:gap-7"
            aria-label="Navegação principal"
          >
            {headerNavItems.map((item) => {
              const isActive = activeTab === item.target;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  className={`relative py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111317] rounded-sm ${
                    isActive
                      ? 'text-[#111317] font-bold after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#111317]'
                      : 'text-neutral-500 hover:text-[#111317]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <div ref={menuRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-[#f7f8fa] px-2.5 py-1.5 text-xs font-bold text-[#111317] transition-all hover:border-[#111317]"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#111317] text-[10px] font-extrabold text-white">
                      {getInitials(user.fullName)}
                    </span>
                  )}
                  <span className="max-w-[110px] truncate">{user.fullName.split(' ')[0]}</span>
                  <ChevronDown size={14} className="text-neutral-500" />
                </button>

                {userMenuOpen && (
                  <div className="dropdown-enter absolute right-0 top-[calc(100%+8px)] w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
                    <div className="border-b border-neutral-100 px-3 py-2">
                      <div className="truncate text-xs font-extrabold text-[#111317]">
                        {user.fullName}
                      </div>
                      <div className="truncate text-[11px] text-neutral-500">{user.department}</div>
                    </div>
                    <div className="py-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => handleNav('painel')}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#111317] hover:bg-neutral-100"
                      >
                        <LayoutDashboard size={14} />
                        <span>O Meu Painel</span>
                      </button>
                      {user.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleNav('admin')}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#111317] hover:bg-neutral-100"
                        >
                          <Shield size={14} />
                          <span>Área Administrativa</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onLogout();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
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
                className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#111317] transition-all hover:border-[#111317] hover:bg-neutral-50"
              >
                <LogIn size={15} />
                <span>Entrar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNav('inscricao')}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#111317] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#242830] hover:shadow-md active:translate-y-0"
            >
              <Trophy size={15} strokeWidth={2.2} />
              <span>Inscrever-me</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 text-[#111317] transition-colors hover:bg-neutral-200"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="dropdown-enter lg:hidden border-t border-neutral-200 py-3 space-y-1">
            {headerNavItems.map((item) => {
              const isActive = activeTab === item.target;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#111317] text-white'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="border-t border-neutral-200 pt-2.5 mt-2 space-y-2">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav('painel')}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-bold text-[#111317]"
                  >
                    <LayoutDashboard size={16} />
                    <span>O Meu Painel ({user.fullName.split(' ')[0]})</span>
                  </button>
                  {user.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleNav('admin')}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#111317] bg-[#f4f5f8] px-4 py-2.5 text-sm font-bold text-[#111317]"
                    >
                      <Shield size={16} />
                      <span>Área Administrativa</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold text-red-600"
                  >
                    <LogOut size={15} />
                    <span>Terminar Sessão</span>
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('entrar')}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm font-semibold text-[#111317]"
                  >
                    <LogIn size={15} />
                    <span>Entrar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('registar')}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-[#f7f8fa] px-3 py-2.5 text-sm font-semibold text-[#111317]"
                  >
                    <UserIcon size={15} />
                    <span>Criar Conta</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleNav('inscricao')}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#111317] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#242830]"
              >
                <Trophy size={16} strokeWidth={2.2} />
                <span>Inscrever-me</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

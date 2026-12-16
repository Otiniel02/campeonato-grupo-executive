import React from 'react';
import { BarChart3, BookOpen, Calendar, Home, Info, Medal, Trophy } from 'lucide-react';
import { NavTab, User } from '../types';

interface QuickNavBarProps {
  activeTab: NavTab;
  user: User | null;
  onNavigate: (tab: NavTab) => void;
}

export const QuickNavBar: React.FC<QuickNavBarProps> = ({ activeTab, user, onNavigate }) => {
  const items: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ size?: number | string }>;
    authOnly?: boolean;
  }[] = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'competicoes', label: 'Competições', icon: Trophy },
    { id: 'classificacao', label: 'Classificação', icon: Medal, authOnly: true },
    { id: 'calendario', label: 'Calendário', icon: Calendar },
    { id: 'regulamento', label: 'Regulamento', icon: BookOpen },
    { id: 'painel', label: 'Minhas Estatísticas', icon: BarChart3 },
    { id: 'sobre', label: 'Sobre Nós', icon: Info },
  ];

  return (
    <nav
      aria-label="Navegação rápida"
      className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
    >
      {items
        .filter((it) => !it.authOnly || Boolean(user))
        .map((it) => {
          const Icon = it.icon;
          const isActive = activeTab === it.id;
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => onNavigate(it.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                isActive
                  ? 'border-white bg-white text-[#08090c]'
                  : 'border-white/15 bg-white/[0.04] text-neutral-300 hover:border-white/40 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              <Icon size={13} />
              <span>{it.label}</span>
            </button>
          );
        })}
    </nav>
  );
};

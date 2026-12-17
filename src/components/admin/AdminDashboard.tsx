import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  ClipboardList,
  Globe,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Settings,
  Shield,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { fetchAdminOverviewApi } from '../../services/api';
import { AdminOverviewData, CmsConfig, NavTab, PublicSettings, User } from '../../types';
import { HorizontalBarChart } from '../Charts';
import { ExecutiveLogo } from '../ExecutiveLogo';
import { Footer } from '../Footer';
import { AdminCmsPanel } from './AdminCmsPanel';
import { AdminResultsPanel } from './AdminResultsPanel';
import { AdminSettingsPanel } from './AdminSettingsPanel';
import { AdminUsersPanel } from './AdminUsersPanel';

interface AdminDashboardProps {
  admin: User;
  cms: CmsConfig;
  publicSettings: PublicSettings;
  onCmsUpdated: (cms: CmsConfig) => void;
  onSiteDataChanged: () => void;
  onNavigate: (tab: NavTab) => void;
  onLogout: () => Promise<void>;
}

type AdminSection =
  | 'visao-geral'
  | 'cms'
  | 'utilizadores'
  | 'resultados'
  | 'actividade'
  | 'configuracoes';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  admin,
  cms,
  publicSettings,
  onCmsUpdated,
  onSiteDataChanged,
  onNavigate,
  onLogout,
}) => {
  const [section, setSection] = useState<AdminSection>('visao-geral');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminOverviewApi();
      setOverview(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (section === 'visao-geral') {
      loadOverview();
    }
  }, [section]);

  const menuItems: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ size?: number | string }>;
    badge?: number;
  }[] = [
    { id: 'visao-geral', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'cms', label: 'Gestão do Website', icon: Globe },
    { id: 'utilizadores', label: 'Utilizadores', icon: Users },
    { id: 'resultados', label: 'Resultados & Ranking', icon: Trophy },
    {
      id: 'actividade',
      label: 'Actividade & Mensagens',
      icon: Activity,
      badge: overview?.kpis.unreadMessages || 0,
    },
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
  ];

  const handleDataChanged = () => {
    onSiteDataChanged();
    loadOverview();
  };

  return (
    <div className="min-h-dvh flex bg-[#eceef2] text-[#111317]">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-neutral-800 bg-[#0f1115] text-white">
        <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <ExecutiveLogo inverted logoUrl={cms.brand.logoUrl} className="h-6" />
          </div>
          <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-200">
            <Shield size={10} />
            Admin
          </span>
        </div>

        <nav className="flex-1 p-3.5 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                  active
                    ? 'bg-white text-[#111317] shadow-sm'
                    : 'text-neutral-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? 'bg-[#111317] text-white' : 'bg-white/20 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2">
          <div className="px-1 text-xs">
            <div className="font-bold text-white truncate">{admin.fullName}</div>
            <div className="text-[11px] text-neutral-400 truncate">{admin.email}</div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('inicio')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-2 text-[11px] font-bold text-neutral-200 hover:bg-white/10"
            >
              <ArrowLeft size={13} />
              <span>Website</span>
            </button>
            <button
              type="button"
              onClick={() => onLogout()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-2 text-[11px] font-bold text-neutral-200 hover:bg-white/10"
            >
              <LogOut size={13} />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/60 backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="flex w-64 flex-col bg-[#0f1115] text-white h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <ExecutiveLogo inverted logoUrl={cms.brand.logoUrl} className="h-6" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10"
              >
                <X size={16} />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                      active ? 'bg-white text-[#111317]' : 'text-neutral-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-3 flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('inicio')}
                className="flex-1 rounded-lg border border-white/20 py-2 text-xs font-bold"
              >
                Website
              </button>
              <button
                type="button"
                onClick={() => onLogout()}
                className="flex-1 rounded-lg border border-white/20 py-2 text-xs font-bold"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 sm:h-[72px] items-center justify-between gap-3 border-b border-neutral-200 bg-white/95 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 text-[#111317]"
              aria-label="Abrir menu administrativo"
            >
              <Menu size={18} />
            </button>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Área Administrativa
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#111317]">
                {menuItems.find((m) => m.id === section)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('painel')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-[#111317] hover:border-[#111317]"
            >
              Painel Pessoal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('inicio')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111317] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#242830]"
            >
              <Globe size={13} />
              <span>Ver Website</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {section === 'visao-geral' && (
            <div className="space-y-6">
              {loading || !overview ? (
                <div className="flex h-60 items-center justify-center rounded-xl border border-neutral-200 bg-white">
                  <Loader2 size={20} className="animate-spin text-[#111317]" />
                </div>
              ) : (
                <>
                  {/* KPI GRID */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-xl border border-[#111317] bg-[#111317] p-5 text-white">
                      <div className="flex items-center justify-between text-neutral-300">
                        <span className="text-xs font-semibold">Utilizadores</span>
                        <Users size={17} />
                      </div>
                      <div className="mt-2 text-2xl sm:text-3xl font-extrabold">
                        {overview.kpis.totalUsers}
                      </div>
                      <div className="mt-1 text-[11px] text-neutral-300">
                        {overview.kpis.activeUsers} activos · {overview.kpis.blockedUsers} bloqueados
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-white p-5">
                      <div className="flex items-center justify-between text-neutral-500">
                        <span className="text-xs font-semibold">Inscrições</span>
                        <ClipboardList size={17} className="text-[#111317]" />
                      </div>
                      <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#111317]">
                        {overview.kpis.totalRegistrations}
                      </div>
                      <div className="mt-1 text-[11px] text-neutral-500">
                        Em {cms.games.length} modalidades oficiais
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-white p-5">
                      <div className="flex items-center justify-between text-neutral-500">
                        <span className="text-xs font-semibold">Resultados Validados</span>
                        <Award size={17} className="text-[#111317]" />
                      </div>
                      <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#111317]">
                        {overview.kpis.totalResults}
                      </div>
                      <div className="mt-1 text-[11px] text-neutral-500">
                        Classificação sincronizada
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-white p-5">
                      <div className="flex items-center justify-between text-neutral-500">
                        <span className="text-xs font-semibold">Mensagens por Ler</span>
                        <Mail size={17} className="text-[#111317]" />
                      </div>
                      <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#111317]">
                        {overview.kpis.unreadMessages}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSection('actividade')}
                        className="mt-1 text-[11px] font-bold text-[#111317] hover:underline"
                      >
                        Ver caixa de entrada
                      </button>
                    </div>
                  </div>

                  {/* CHARTS ROW */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 rounded-xl border border-neutral-200 bg-white p-5">
                      <h2 className="mb-4 text-sm font-extrabold text-[#111317]">
                        Ocupação & Jogos por Modalidade
                      </h2>
                      <HorizontalBarChart
                        items={overview.byModality.map((m) => ({
                          label: m.name,
                          value: m.registrations,
                          max: m.maxSlots,
                          hint: `${m.registrations}/${m.maxSlots} vagas · ${m.matches} jogos`,
                        }))}
                      />
                    </div>

                    <div className="lg:col-span-6 rounded-xl border border-neutral-200 bg-white p-5">
                      <h2 className="mb-4 text-sm font-extrabold text-[#111317]">
                        Participação por Departamento
                      </h2>
                      <HorizontalBarChart
                        items={overview.byDepartment.slice(0, 6).map((d) => ({
                          label: d.department,
                          value: d.count,
                          hint: d.count === 1 ? 'conta' : 'contas',
                        }))}
                      />
                    </div>
                  </div>

                  {/* TOP 5 + RECENT AUDIT */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 rounded-xl border border-neutral-200 bg-white p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-[#111317]">
                          Top 5 Classificação Geral
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSection('resultados')}
                          className="text-xs font-bold text-[#111317] hover:underline"
                        >
                          Gerir resultados
                        </button>
                      </div>
                      <div className="divide-y divide-neutral-100">
                        {overview.topRankings.map((r) => (
                          <div
                            key={r.userId}
                            className="flex items-center justify-between py-2.5 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#eceef2] font-extrabold text-[#111317]">
                                {r.rank}
                              </span>
                              <div>
                                <div className="font-bold text-[#111317]">{r.fullName}</div>
                                <div className="text-[11px] text-neutral-500">{r.department}</div>
                              </div>
                            </div>
                            <strong className="font-extrabold text-[#111317]">
                              {r.points} pts
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-6 rounded-xl border border-neutral-200 bg-white p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-[#111317]">
                          Actividade Administrativa Recente
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSection('actividade')}
                          className="text-xs font-bold text-[#111317] hover:underline"
                        >
                          Ver tudo
                        </button>
                      </div>
                      <div className="divide-y divide-neutral-100">
                        {overview.recentLogs.slice(0, 5).map((log) => (
                          <div key={log.id} className="py-2.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#111317]">{log.summary}</span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-neutral-500">
                              {log.adminName} · {log.createdAt.replace('T', ' ').slice(0, 16)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {section === 'cms' && <AdminCmsPanel cms={cms} onCmsUpdated={onCmsUpdated} />}

          {section === 'utilizadores' && (
            <AdminUsersPanel
              currentAdmin={admin}
              games={cms.games}
              onDataChanged={handleDataChanged}
            />
          )}

          {section === 'resultados' && (
            <AdminResultsPanel
              games={cms.games}
              publicSettings={publicSettings}
              onDataChanged={handleDataChanged}
            />
          )}

          {section === 'actividade' && (
            <AdminSettingsPanel
              initialSection="actividade"
              onSettingsUpdated={handleDataChanged}
            />
          )}

          {section === 'configuracoes' && (
            <AdminSettingsPanel
              initialSection="configuracoes"
              onSettingsUpdated={handleDataChanged}
            />
          )}
        </main>

        <Footer variant="light" />
      </div>
    </div>
  );
};

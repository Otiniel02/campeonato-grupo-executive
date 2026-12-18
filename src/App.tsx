import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { AboutPage } from './components/AboutPage';
import { AuthPages } from './components/AuthPages';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ConfirmationModal, RulesModal } from './components/Modals';
import { Navbar } from './components/Navbar';
import { RankingsPage } from './components/RankingsPage';
import { RegistrationModal } from './components/RegistrationModal';
import { RegistrationSection } from './components/RegistrationSection';
import { RulesPage } from './components/RulesPage';
import { CalendarPage, CompetitionsPage } from './components/SecondaryPages';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import {
  DEFAULT_CMS_FALLBACK,
  DEFAULT_PUBLIC_SETTINGS,
  DEFAULT_PUBLIC_SHOWCASE,
} from './data/championshipData';
import {
  createRegistrationApi,
  deleteRegistrationApi,
  fetchCurrentUserApi,
  fetchPublicShowcaseApi,
  fetchRankingsApi,
  fetchRegistrations,
  fetchSiteConfigApi,
  logoutUserApi,
} from './services/api';
import {
  CmsConfig,
  GameId,
  NavTab,
  PublicSettings,
  PublicShowcaseData,
  RankingEntry,
  Registration,
  User,
} from './types';

const PATH_TO_TAB: Record<string, NavTab> = {
  '/': 'inicio',
  '/competicoes': 'competicoes',
  '/classificacao': 'classificacao',
  '/calendario': 'calendario',
  '/regulamento': 'regulamento',
  '/sobre': 'sobre',
  '/inscricao': 'inscricao',
  '/entrar': 'entrar',
  '/registar': 'registar',
  '/painel': 'painel',
  '/admin': 'admin',
};

const TAB_TO_PATH: Record<NavTab, string> = {
  inicio: '/',
  competicoes: '/competicoes',
  classificacao: '/classificacao',
  calendario: '/calendario',
  regulamento: '/regulamento',
  sobre: '/sobre',
  inscricao: '/inscricao',
  entrar: '/entrar',
  registar: '/registar',
  painel: '/painel',
  admin: '/admin',
};

function getInitialTabFromUrl(): NavTab {
  if (typeof window === 'undefined') return 'inicio';
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_TAB[path] || 'inicio';
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(getInitialTabFromUrl);
  const [postAuthRedirect, setPostAuthRedirect] = useState<NavTab | null>(null);
  const [dashboardSectionRequest, setDashboardSectionRequest] = useState<{
    section: 'resumo' | 'perfil';
    seq: number;
  }>({ section: 'resumo', seq: 0 });
  const [selectedGame, setSelectedGame] = useState<GameId>('matraquilhos');
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [cms, setCms] = useState<CmsConfig>(DEFAULT_CMS_FALLBACK);
  const [publicSettings, setPublicSettings] = useState<PublicSettings>(DEFAULT_PUBLIC_SETTINGS);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [topRankings, setTopRankings] = useState<RankingEntry[]>([]);
  const [showcase, setShowcase] = useState<PublicShowcaseData>(DEFAULT_PUBLIC_SHOWCASE);
  const [loadingRegistrations, setLoadingRegistrations] = useState(true);

  const [confirmedReg, setConfirmedReg] = useState<Registration | null>(null);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  const refreshPublicData = useCallback(async (authenticated = false) => {
    try {
      const [configRes, regsRes, showcaseRes] = await Promise.all([
        fetchSiteConfigApi(),
        fetchRegistrations(),
        fetchPublicShowcaseApi().catch(() => null),
      ]);
      setCms(configRes.cms);
      setPublicSettings(configRes.publicSettings);
      setRegistrations(regsRes);
      if (showcaseRes) {
        setShowcase(showcaseRes);
      }
      if (authenticated) {
        const rankRes = await fetchRankingsApi('todos').catch(() => []);
        setTopRankings(rankRes);
      } else {
        setTopRankings([]);
      }
    } catch {
      // Keep fallback state if server is temporarily unreachable
    } finally {
      setLoadingRegistrations(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      const currentUser = await fetchCurrentUserApi().catch(() => null);
      if (active) {
        setUser(currentUser);
        setAuthReady(true);
      }
      await refreshPublicData(Boolean(currentUser));
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [refreshPublicData]);

  useEffect(() => {
    const onPopState = () => {
      setActiveTab(getInitialTabFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title = `${cms.brand.siteName} — ${cms.brand.tagline}`;
  }, [cms.brand.siteName, cms.brand.tagline]);

  const navigate = useCallback(
    (tab: NavTab) => {
      if ((tab === 'painel' || tab === 'admin' || tab === 'classificacao') && authReady && !user) {
        setPostAuthRedirect(tab);
        setActiveTab('entrar');
        window.history.pushState({}, '', TAB_TO_PATH.entrar);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (tab === 'painel') {
        setDashboardSectionRequest((prev) => ({ section: 'resumo', seq: prev.seq + 1 }));
      }
      setActiveTab(tab);
      const targetPath = TAB_TO_PATH[tab] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [authReady, user]
  );

  const handleOpenProfile = useCallback(() => {
    if (authReady && !user) {
      setPostAuthRedirect('painel');
      setDashboardSectionRequest((prev) => ({ section: 'perfil', seq: prev.seq + 1 }));
      setActiveTab('entrar');
      window.history.pushState({}, '', TAB_TO_PATH.entrar);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setDashboardSectionRequest((prev) => ({ section: 'perfil', seq: prev.seq + 1 }));
    setActiveTab('painel');
    if (window.location.pathname !== TAB_TO_PATH.painel) {
      window.history.pushState({}, '', TAB_TO_PATH.painel);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady) return;
    if ((activeTab === 'painel' || activeTab === 'admin' || activeTab === 'classificacao') && !user) {
      setPostAuthRedirect(activeTab);
      setActiveTab('entrar');
      window.history.replaceState({}, '', TAB_TO_PATH.entrar);
    }
  }, [authReady, activeTab, user]);

  // Opens the smooth gamified Registration Modal directly from any game card or CTA
  const handleGoToRegister = (gameId?: GameId) => {
    if (gameId) setSelectedGame(gameId);
    setRegistrationModalOpen(true);
  };

  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    refreshPublicData(true);
    const target: NavTab =
      postAuthRedirect === 'admin' && authenticatedUser.role === 'admin'
        ? 'admin'
        : postAuthRedirect === 'painel' || postAuthRedirect === 'classificacao'
          ? postAuthRedirect
          : authenticatedUser.role === 'admin'
            ? 'admin'
            : 'painel';
    setPostAuthRedirect(null);
    setActiveTab(target);
    window.history.pushState({}, '', TAB_TO_PATH[target]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logoutUserApi().catch(() => {});
    setUser(null);
    setTopRankings([]);
    setActiveTab('inicio');
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitRegistration = async (
    payload: Omit<Registration, 'id' | 'code' | 'createdAt'>
  ): Promise<Registration> => {
    const saved = await createRegistrationApi(payload);
    setRegistrations((prev) => [saved, ...prev]);
    return saved;
  };

  const handleDeleteRegistration = async (id: string) => {
    await deleteRegistrationApi(id);
    setRegistrations((prev) => prev.filter((r) => r.id !== id));
  };

  // Independent Administrative Area Shell (strictly for role === 'admin')
  if (activeTab === 'admin') {
    if (!authReady) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-[#07080a] text-sm font-semibold text-neutral-400">
          A validar permissões...
        </div>
      );
    }
    if (user && user.role === 'admin') {
      return (
        <AdminDashboard
          admin={user}
          cms={cms}
          publicSettings={publicSettings}
          onCmsUpdated={(updatedCms) => setCms(updatedCms)}
          onSiteDataChanged={() => refreshPublicData(true)}
          onNavigate={navigate}
          onLogout={handleLogout}
        />
      );
    }
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#07080a] p-4 text-white">
        <div className="max-w-md w-full rounded-2xl border border-white/15 bg-[#111318] p-8 text-center shadow-2xl space-y-4">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white">
            <ShieldAlert size={24} />
          </span>
          <h1 className="text-lg font-extrabold text-white">Acesso Restrito</h1>
          <p className="text-sm text-neutral-400">
            Esta área é exclusiva a administradores da plataforma.
          </p>
          <div className="flex justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate('painel')}
              className="btn-metallic rounded-full px-4 py-2 text-xs font-extrabold text-[#08090c]"
            >
              Minhas Estatísticas
            </button>
            <button
              type="button"
              onClick={() => navigate('inicio')}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white hover:border-white"
            >
              Página Inicial
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col overflow-x-hidden bg-[#07080a] text-white">
      <Navbar
        activeTab={activeTab}
        cms={cms}
        publicSettings={publicSettings}
        user={user}
        onSelectTab={navigate}
        onOpenProfile={handleOpenProfile}
        onLogout={handleLogout}
      />

      <main key={activeTab} className="page-enter flex-1 flex flex-col">
        {activeTab === 'inicio' && (
          <HomePage
            cms={cms}
            publicSettings={publicSettings}
            registrations={registrations}
            topRankings={topRankings}
            showcase={showcase}
            user={user}
            onGoToRegister={handleGoToRegister}
            onNavigate={navigate}
          />
        )}

        {activeTab === 'competicoes' && (
          <CompetitionsPage
            cms={cms}
            registrations={registrations}
            user={user}
            onGoToRegister={handleGoToRegister}
            onNavigate={navigate}
          />
        )}

        {activeTab === 'classificacao' && user && (
          <RankingsPage cms={cms} currentUser={user} onNavigate={navigate} />
        )}

        {activeTab === 'regulamento' && (
          <RulesPage
            cms={cms}
            user={user}
            onGoToRegister={() => handleGoToRegister()}
            onGoToCalendar={() => navigate('calendario')}
            onNavigate={navigate}
          />
        )}

        {activeTab === 'calendario' && (
          <CalendarPage
            cms={cms}
            user={user}
            onGoToRegister={handleGoToRegister}
            onNavigate={navigate}
          />
        )}

        {activeTab === 'sobre' && (
          <AboutPage
            cms={cms}
            currentUser={user}
            participantsCount={registrations.length}
            onGoToRegister={() => handleGoToRegister()}
            onGoToRules={() => navigate('regulamento')}
            onNavigate={navigate}
          />
        )}

        {activeTab === 'inscricao' && (
          <RegistrationSection
            cms={cms}
            currentUser={user}
            registrations={registrations}
            loadingRegistrations={loadingRegistrations}
            onOpenRegistrationModal={handleGoToRegister}
            onDeleteRegistration={handleDeleteRegistration}
            onNavigate={navigate}
          />
        )}

        {(activeTab === 'entrar' || activeTab === 'registar') && (
          <AuthPages
            mode={activeTab}
            authCopy={cms.pages.auth}
            games={cms.games}
            publicSettings={publicSettings}
            onAuthSuccess={handleAuthSuccess}
            onNavigate={navigate}
          />
        )}

        {activeTab === 'painel' && user && (
          <UserDashboard
            user={user}
            cms={cms}
            requestedSection={dashboardSectionRequest.section}
            sectionRequestSeq={dashboardSectionRequest.seq}
            onUserUpdated={(updated) => {
              setUser(updated);
              refreshPublicData(true);
            }}
            onLogout={handleLogout}
            onNavigate={navigate}
            onGoToRegister={handleGoToRegister}
            onRegistrationsChanged={() => refreshPublicData(true)}
          />
        )}
      </main>

      <Footer />

      {/* Smooth Gamified Registration Modal */}
      <RegistrationModal
        isOpen={registrationModalOpen}
        selectedGame={selectedGame}
        onSelectGame={setSelectedGame}
        cms={cms}
        publicSettings={publicSettings}
        currentUser={user}
        registrations={registrations}
        showcaseStandings={showcase.standings}
        onSubmitRegistration={handleSubmitRegistration}
        onClose={() => setRegistrationModalOpen(false)}
        onOpenRulesModal={() => setRulesModalOpen(true)}
        onNavigate={navigate}
      />

      <ConfirmationModal
        registration={confirmedReg}
        games={cms.games}
        onClose={() => setConfirmedReg(null)}
        onViewCalendar={() => navigate('calendario')}
      />

      <RulesModal
        isOpen={rulesModalOpen}
        rulesSections={cms.rulesSections}
        onClose={() => setRulesModalOpen(false)}
        onOpenFullRules={() => {
          setRegistrationModalOpen(false);
          navigate('regulamento');
        }}
      />
    </div>
  );
}

export default App;

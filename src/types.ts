export type GameId = 'matraquilhos' | 'xadrez' | 'damas' | 'tenis-de-mesa';

export type NavTab =
  | 'inicio'
  | 'competicoes'
  | 'classificacao'
  | 'regulamento'
  | 'sobre'
  | 'calendario'
  | 'inscricao'
  | 'entrar'
  | 'registar'
  | 'painel'
  | 'admin';

export type ParticipationType = 'dupla' | 'individual';
export type ExperienceLevel = 'Iniciante' | 'Intermédio' | 'Avançado';
export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'blocked';
export type MatchOutcome = 'vitoria' | 'empate' | 'derrota';

export interface User {
  id: string;
  fullName: string;
  email: string;
  company: string;
  department: string;
  role: UserRole;
  status: UserStatus;
  phone: string;
  bio: string;
  avatarUrl: string | null;
  favoriteGame: GameId;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface AdminUserListItem extends User {
  registrationsCount: number;
  matchesCount: number;
  totalPoints: number;
}

export interface GameInfo {
  id: GameId;
  name: string;
  cardDescription: string;
  shortSubtitle: string;
  badgeLabel: string;
  mode: 'doubles' | 'individual';
  image: string;
  maxSlots: number;
  slotUnit: string;
  venue: string;
  duration: string;
  formatDescription: string;
  prize: string;
  highlights: string[];
}

export interface Colleague {
  id: string;
  name: string;
  department: string;
  email: string;
  avatarUrl?: string;
  initials: string;
  avatarBg: string;
}

export interface Registration {
  id: string;
  code: string;
  userId?: string;
  fullName: string;
  department: string;
  gameId: GameId;
  participationType: ParticipationType;
  partnerName?: string;
  partnerAvatarUrl?: string;
  experienceLevel?: ExperienceLevel;
  preferredSlot?: string;
  createdAt: string;
  status: 'Confirmada' | 'A aguardar dupla';
}

export interface CalendarEvent {
  id: string;
  dateLabel: string;
  dayNumber: string;
  month: string;
  time: string;
  title: string;
  description: string;
  location: string;
  gameId: GameId | 'todos';
  phase: 'Inscrições' | 'Sorteio' | 'Fase de Grupos' | 'Eliminatórias' | 'Final';
}

export interface RuleSection {
  id: string;
  title: string;
  items: string[];
}

export interface FaqItem {
  id?: string;
  q: string;
  a: string;
}

export interface ValueItem {
  id: string;
  icon: 'handshake' | 'target' | 'sparkles' | 'trophy' | 'users' | 'shield';
  title: string;
  description: string;
}

export interface CommitteeItem {
  id: string;
  role: string;
  team: string;
  location: string;
  description: string;
}

export interface CustomSection {
  id: string;
  page: 'inicio' | 'competicoes' | 'classificacao' | 'calendario' | 'regulamento' | 'sobre';
  title: string;
  subtitle: string;
  content: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaTarget?: NavTab;
  visible: boolean;
  order: number;
}

export interface NavItemConfig {
  id: string;
  label: string;
  target: NavTab;
  visibleInHeader: boolean;
  visibleInFooter: boolean;
  order: number;
}

export interface RulePillarItem {
  id: string;
  icon: 'users' | 'clock' | 'shield' | 'trophy';
  title: string;
  desc: string;
}

export interface CmsConfig {
  brand: {
    siteName: string;
    tagline: string;
    logoUrl: string;
    trophyImageUrl?: string;
    heroAccentImageUrl?: string;
    heroImageUrl: string;
    footerCopyright: string;
    institutionalEmail: string;
    institutionalPhone: string;
    headquarters: string;
    socialLinks: {
      linkedin: string;
      instagram: string;
      youtube: string;
    };
  };
  ui?: {
    statsButtonLabel: string;
    loginButtonLabel: string;
    accountButtonLabel: string;
  };
  home: {
    heroBadge: string;
    heroTitleLine1: string;
    heroTitlePrefix: string;
    heroTitleHighlight: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    statsDatesLabel: string;
    statsDatesValue: string;
    statsParticipantsLabel: string;
    statsFinalsLabel: string;
    statsFinalsValue: string;
    modalitiesHeading: string;
    ctaTitleLine1: string;
    ctaTitleLine2: string;
    ctaDescription: string;
    ctaButtonLabel: string;
  };
  pages: {
    competicoes: { badge: string; title: string; subtitle: string };
    classificacao: { badge: string; title: string; subtitle: string };
    calendario: { badge: string; title: string; subtitle: string; programHeading?: string };
    regulamento: {
      badge: string;
      title: string;
      subtitle: string;
      rulesHeading?: string;
      ctaTitle?: string;
      ctaSubtitle?: string;
    };
    sobre: {
      badge: string;
      title: string;
      subtitle: string;
      missionBadge: string;
      missionTitle: string;
      missionText: string;
      missionCtaPrimary?: string;
      missionCtaSecondary?: string;
      committeeHeading?: string;
      faqHeading?: string;
      contactHeading?: string;
    };
    inscricao: { badge: string; title: string; subtitle: string };
    auth?: {
      loginTitle: string;
      loginSubtitle: string;
      registerTitle: string;
      registerSubtitle: string;
    };
  };
  rulesPillars?: RulePillarItem[];
  values: ValueItem[];
  committee: CommitteeItem[];
  games: GameInfo[];
  calendarEvents: CalendarEvent[];
  rulesSections: RuleSection[];
  faqItems: FaqItem[];
  customSections: CustomSection[];
  navItems: NavItemConfig[];
}

export interface PublicSettings {
  registrationsOpen: boolean;
  registrationDeadline?: string;
  allowUserSignup: boolean;
  pointsWin: number;
  pointsDraw: number;
  pointsLoss: number;
  maintenanceNotice: string;
}

export interface SystemSettings extends PublicSettings {
  rolePermissions: {
    user: string[];
    admin: string[];
  };
}

export interface MatchResult {
  id: string;
  userId: string;
  userName?: string;
  userDepartment?: string;
  gameId: GameId;
  stage: string;
  opponentName: string;
  scoreFor: number;
  scoreAgainst: number;
  scoreLabel: string;
  outcome: MatchOutcome;
  points: number;
  playedAt: string;
  notes: string;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RankingEntry {
  rank: number;
  userId: string;
  fullName: string;
  company?: string;
  department: string;
  avatarUrl: string | null;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  matchPoints: number;
  bonusPoints: number;
  bonusReason?: string;
  points: number;
  winRate: number;
  bestGame: GameId;
  streak: number;
  recentForm: MatchOutcome[];
}

export interface ShowcaseProfile {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface PublicShowcaseData {
  isDemoMode: boolean;
  profiles: ShowcaseProfile[];
  standings: RankingEntry[];
}

export interface UserDashboardData {
  user: User;
  summary: {
    rank: number;
    totalRanked: number;
    points: number;
    bonusPoints: number;
    played: number;
    wins: number;
    draws: number;
    losses: number;
    winRate: number;
    streak: number;
    recentForm: MatchOutcome[];
    pointsToLeader: number;
    activeRegistrations: number;
  };
  progression: {
    index: number;
    date: string;
    label: string;
    gameId: GameId;
    points: number;
    cumulativePoints: number;
    outcome: MatchOutcome;
  }[];
  byModality: {
    gameId: GameId;
    played: number;
    wins: number;
    draws: number;
    losses: number;
    points: number;
    winRate: number;
    rank: number | null;
  }[];
  results: MatchResult[];
  registrations: Registration[];
  leaderboard: RankingEntry[];
}

export interface AuditLogEntry {
  id: string;
  adminId: string | null;
  adminName: string;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  createdAt: string;
}

export interface AdminOverviewData {
  kpis: {
    totalUsers: number;
    activeUsers: number;
    blockedUsers: number;
    totalRegistrations: number;
    totalResults: number;
    unreadMessages: number;
  };
  byDepartment: { department: string; count: number }[];
  byModality: {
    gameId: GameId;
    name: string;
    registrations: number;
    maxSlots: number;
    matches: number;
  }[];
  recentLogs: AuditLogEntry[];
  topRankings: RankingEntry[];
}

export interface ContactPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactRecord extends ContactPayload {
  id: string;
  isRead?: boolean;
  createdAt: string;
}

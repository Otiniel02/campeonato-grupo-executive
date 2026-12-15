import {
  AdminOverviewData,
  AdminUserListItem,
  AuditLogEntry,
  CmsConfig,
  ContactPayload,
  ContactRecord,
  GameId,
  MatchResult,
  PublicSettings,
  RankingEntry,
  Registration,
  SystemSettings,
  User,
  UserDashboardData,
} from '../types';

export interface HealthInfo {
  status: string;
  engine: string;
  databasePath: string;
  registrationsCount: number;
  messagesCount: number;
  usersCount: number;
  resultsCount: number;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Ocorreu um erro ao comunicar com o servidor.');
  }
  return data as T;
}

// ==================== PUBLIC ====================
export async function fetchHealthApi(): Promise<HealthInfo> {
  return apiRequest<HealthInfo>('/api/health');
}

export async function fetchSiteConfigApi(): Promise<{
  cms: CmsConfig;
  publicSettings: PublicSettings;
}> {
  return apiRequest('/api/site-config');
}

export async function fetchRankingsApi(
  game: GameId | 'todos' = 'todos'
): Promise<RankingEntry[]> {
  const data = await apiRequest<{ rankings: RankingEntry[] }>(
    `/api/rankings?game=${encodeURIComponent(game)}`
  );
  return data.rankings || [];
}

export async function fetchRegistrations(): Promise<Registration[]> {
  const data = await apiRequest<{ registrations: Registration[] }>('/api/registrations');
  return Array.isArray(data.registrations) ? data.registrations : [];
}

export async function createRegistrationApi(
  payload: Omit<Registration, 'id' | 'code' | 'createdAt'>
): Promise<Registration> {
  const data = await apiRequest<{ registration: Registration }>('/api/registrations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.registration;
}

export async function deleteRegistrationApi(id: string): Promise<void> {
  await apiRequest(`/api/registrations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function submitContactApi(payload: ContactPayload): Promise<ContactRecord> {
  const data = await apiRequest<{ contact: ContactRecord }>('/api/contacts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.contact;
}

// ==================== AUTH ====================
export async function fetchCurrentUserApi(): Promise<User | null> {
  const data = await apiRequest<{ user: User | null }>('/api/auth/me');
  return data.user ?? null;
}

export async function registerUserApi(payload: {
  fullName: string;
  email: string;
  password: string;
  department: string;
  favoriteGame: GameId;
}): Promise<User> {
  const data = await apiRequest<{ user: User }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function loginUserApi(payload: {
  email: string;
  password: string;
}): Promise<User> {
  const data = await apiRequest<{ user: User }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function logoutUserApi(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' });
}

export async function forgotPasswordApi(email: string): Promise<{
  ok: boolean;
  message: string;
  verificationPreviewCode?: string;
}> {
  return apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPasswordApi(payload: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  return apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==================== USER DASHBOARD & PROFILE ====================
export async function fetchUserDashboardApi(): Promise<UserDashboardData> {
  return apiRequest<UserDashboardData>('/api/dashboard/me');
}

export async function updateProfileApi(payload: {
  fullName?: string;
  department?: string;
  phone?: string;
  bio?: string;
  favoriteGame?: GameId;
  avatarDataUrl?: string;
  avatarUrl?: string | null;
}): Promise<User> {
  const data = await apiRequest<{ user: User }>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function changePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  return apiRequest('/api/profile/password', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

// ==================== ADMIN ====================
export async function fetchAdminOverviewApi(): Promise<AdminOverviewData> {
  return apiRequest<AdminOverviewData>('/api/admin/overview');
}

export async function fetchAdminUsersApi(): Promise<AdminUserListItem[]> {
  const data = await apiRequest<{ users: AdminUserListItem[] }>('/api/admin/users');
  return data.users || [];
}

export async function fetchAdminUserDetailApi(id: string): Promise<{
  user: User;
  results: MatchResult[];
  registrations: Registration[];
  rankEntry: RankingEntry | null;
}> {
  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}`);
}

export async function createAdminUserApi(payload: {
  fullName: string;
  email: string;
  password: string;
  department: string;
  role: 'user' | 'admin';
  status?: 'active' | 'blocked';
  phone?: string;
  bio?: string;
}): Promise<User> {
  const data = await apiRequest<{ user: User }>('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function updateAdminUserApi(
  id: string,
  payload: Partial<{
    fullName: string;
    email: string;
    department: string;
    role: 'user' | 'admin';
    status: 'active' | 'blocked';
    phone: string;
    bio: string;
    password: string;
  }>
): Promise<User> {
  const data = await apiRequest<{ user: User }>(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function deleteAdminUserApi(id: string): Promise<void> {
  await apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function fetchAdminResultsApi(
  game: GameId | 'todos' = 'todos'
): Promise<MatchResult[]> {
  const data = await apiRequest<{ results: MatchResult[] }>(
    `/api/admin/results?game=${encodeURIComponent(game)}`
  );
  return data.results || [];
}

export async function createAdminResultApi(payload: {
  userId: string;
  gameId: GameId;
  stage: string;
  opponentName: string;
  scoreFor: number;
  scoreAgainst: number;
  scoreLabel: string;
  outcome: 'vitoria' | 'empate' | 'derrota';
  points?: number;
  playedAt: string;
  notes?: string;
}): Promise<MatchResult> {
  const data = await apiRequest<{ result: MatchResult }>('/api/admin/results', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.result;
}

export async function updateAdminResultApi(
  id: string,
  payload: Partial<MatchResult>
): Promise<MatchResult> {
  const data = await apiRequest<{ result: MatchResult }>(
    `/api/admin/results/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
  return data.result;
}

export async function deleteAdminResultApi(id: string): Promise<void> {
  await apiRequest(`/api/admin/results/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function updateRankingAdjustmentApi(
  userId: string,
  bonusPoints: number,
  reason: string
): Promise<RankingEntry[]> {
  const data = await apiRequest<{ rankings: RankingEntry[] }>(
    `/api/admin/rankings/${encodeURIComponent(userId)}/adjustment`,
    {
      method: 'PATCH',
      body: JSON.stringify({ bonusPoints, reason }),
    }
  );
  return data.rankings || [];
}

export async function updateAdminRegistrationApi(
  id: string,
  payload: { status?: string; partnerName?: string; department?: string }
): Promise<Registration> {
  const data = await apiRequest<{ registration: Registration }>(
    `/api/admin/registrations/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
  return data.registration;
}

export async function saveAdminCmsApi(
  cms: Partial<CmsConfig>,
  sectionLabel?: string
): Promise<CmsConfig> {
  const data = await apiRequest<{ cms: CmsConfig }>('/api/admin/cms', {
    method: 'PUT',
    body: JSON.stringify({ cms, sectionLabel }),
  });
  return data.cms;
}

export async function uploadAdminMediaApi(dataUrl: string, prefix = 'media'): Promise<string> {
  const data = await apiRequest<{ url: string }>('/api/admin/upload', {
    method: 'POST',
    body: JSON.stringify({ dataUrl, prefix }),
  });
  return data.url;
}

export async function fetchAdminSettingsApi(): Promise<SystemSettings> {
  const data = await apiRequest<{ settings: SystemSettings }>('/api/admin/settings');
  return data.settings;
}

export async function saveAdminSettingsApi(
  settings: Partial<SystemSettings>
): Promise<SystemSettings> {
  const data = await apiRequest<{ settings: SystemSettings }>('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify({ settings }),
  });
  return data.settings;
}

export async function fetchAdminAuditLogsApi(limit = 100): Promise<AuditLogEntry[]> {
  const data = await apiRequest<{ logs: AuditLogEntry[] }>(
    `/api/admin/audit-logs?limit=${limit}`
  );
  return data.logs || [];
}

export async function fetchAdminContactsApi(): Promise<ContactRecord[]> {
  const data = await apiRequest<{ messages: ContactRecord[] }>('/api/admin/contacts');
  return data.messages || [];
}

export async function toggleAdminContactReadApi(id: string, isRead: boolean): Promise<void> {
  await apiRequest(`/api/admin/contacts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ isRead }),
  });
}

export async function deleteAdminContactApi(id: string): Promise<void> {
  await apiRequest(`/api/admin/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function resetAdminDatabaseApi(): Promise<HealthInfo> {
  const data = await apiRequest<{ ok: boolean; health: HealthInfo }>('/api/admin/reset-database', {
    method: 'POST',
  });
  return data.health;
}

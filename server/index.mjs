import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import './env.mjs';
import { ROOT_DIR } from './env.mjs';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  isSecureRequest,
  parseCookies,
  SESSION_COOKIE_NAME,
  validateEmail,
  validatePasswordStrength,
  verifyPassword,
} from './auth.mjs';
import { closeAdapter, getDatabaseDescriptor, getDriverName } from './dbAdapter.mjs';
import {
  computeRankings,
  countAdmins,
  createContactMessage,
  createMatchResult,
  createRegistration,
  createSession,
  createUser,
  deleteContactMessage,
  deleteMatchResult,
  deleteRegistration,
  deleteUserRecord,
  findDuplicateRegistration,
  findUserByEmail,
  findUserById,
  getAdminOverview,
  getCmsConfig,
  getHealthStats,
  getPublicShowcaseData,
  getRegistrationById,
  getSystemSettings,
  getUserBySessionToken,
  getUserDashboardData,
  initDatabase,
  listAllUsersWithStats,
  listAuditLogs,
  listContactMessages,
  listMatchResults,
  listRegistrations,
  listUserRegistrations,
  logAdminAction,
  mapUserPublic,
  resetDatabaseKeepAdmins,
  revokeAllUserSessions,
  revokeSession,
  saveCmsConfig,
  saveSystemSettings,
  setRankingAdjustment,
  updateContactRead,
  updateMatchResult,
  updateRegistration,
  updateUserRecord,
  uploadsDir,
} from './db.mjs';

import { COMPANIES } from './fictitiousProfiles.mjs';

const PORT = process.env.PORT || 3001;
const VALID_COMPANIES = new Set(COMPANIES);
const IS_PASSENGER = typeof PhusionPassenger !== 'undefined' || Boolean(process.env.PASSENGER_APP_ENV);
const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' || IS_PASSENGER ? undefined : '127.0.0.1');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const VALID_GAMES = new Set(['matraquilhos', 'xadrez', 'damas', 'tenis-de-mesa']);

const MIME_BY_EXT = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const EXT_BY_MIME = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'image/gif': '.gif',
};

function sendJson(res, statusCode, data, extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  };
  res.writeHead(statusCode, headers);
  res.end(JSON.stringify(data));
}

function serveStaticFile(res, filePath, cacheControl = 'public, max-age=3600') {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
  const content = fs.readFileSync(filePath);
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(content);
}

function tryServeFrontend(req, res, pathname) {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !fs.existsSync(DIST_DIR)) {
    return false;
  }

  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(DIST_DIR, `.${safePath}`);

  if (resolved.startsWith(DIST_DIR) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    const isHtml = path.extname(resolved).toLowerCase() === '.html';
    const isImmutable = pathname.startsWith('/assets/');
    const cacheHeader = isHtml
      ? 'no-cache, no-store, must-revalidate'
      : isImmutable
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600';
    serveStaticFile(res, resolved, cacheHeader);
    return true;
  }

  // SPA fallback para rotas de cliente sem extensão
  const indexFile = path.join(DIST_DIR, 'index.html');
  if (!path.extname(pathname) && fs.existsSync(indexFile)) {
    serveStaticFile(res, indexFile, 'no-cache, no-store, must-revalidate');
    return true;
  }

  return false;
}

function readJsonBody(req, maxBytes = 6_500_000) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('O ficheiro ou pedido excede o tamanho máximo permitido.'));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Formato JSON inválido.'));
      }
    });
    req.on('error', reject);
  });
}

function getSessionToken(req) {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[SESSION_COOKIE_NAME]) return cookies[SESSION_COOKIE_NAME];
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function getCurrentUser(req) {
  const token = getSessionToken(req);
  if (!token) return null;
  return getUserBySessionToken(token);
}

async function requireAuth(req, res) {
  const user = await getCurrentUser(req);
  if (!user) {
    sendJson(res, 401, { error: 'Sessão expirada ou inexistente. Por favor, inicia sessão.' });
    return null;
  }
  return user;
}

async function requireAdmin(req, res) {
  const user = await requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') {
    sendJson(res, 403, { error: 'Acesso reservado a administradores.' });
    return null;
  }
  return user;
}

function saveBase64Image(dataUrl, prefix = 'img') {
  const str = String(dataUrl || '');
  const match = str.match(/^data:(image\/(?:png|jpeg|webp|svg\+xml|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Formato de imagem inválido. Utiliza PNG, JPG, WEBP, GIF ou SVG.');
  }
  const mime = match[1];
  const ext = EXT_BY_MIME[mime];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 4 * 1024 * 1024) {
    throw new Error('A imagem não pode ultrapassar os 4 MB.');
  }
  const safePrefix = String(prefix).replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'img';
  const filename = `${safePrefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
  const fullPath = path.join(uploadsDir, filename);
  fs.writeFileSync(fullPath, buffer);
  return `/api/uploads/${filename}`;
}

export const server = http.createServer(async (req, res) => {
  if (!req.url) {
    return sendJson(res, 400, { error: 'Endereço inválido.' });
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || `127.0.0.1:${PORT}`}`);
  const pathname = url.pathname;
  const secureCookie = isSecureRequest(req);

  try {
    if (pathname.startsWith('/api/')) {
      await ensureDbReady();
    }
    // ==================== STATIC UPLOADS ====================
    if (req.method === 'GET' && pathname.startsWith('/api/uploads/')) {
      const filename = path.basename(decodeURIComponent(pathname.replace('/api/uploads/', '')));
      const filePath = path.join(uploadsDir, filename);
      if (!filePath.startsWith(uploadsDir) || !fs.existsSync(filePath)) {
        return sendJson(res, 404, { error: 'Ficheiro não encontrado.' });
      }
      return serveStaticFile(res, filePath, 'public, max-age=31536000, immutable');
    }

    // ==================== PUBLIC: HEALTH & SITE CONFIG ====================
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, await getHealthStats());
    }

    if (req.method === 'GET' && pathname === '/api/site-config') {
      const [cms, sys] = await Promise.all([getCmsConfig(), getSystemSettings()]);
      const deadline = sys.registrationDeadline || '2027-02-01';
      const todayIso = new Date().toISOString().slice(0, 10);
      const effectiveOpen = Boolean(sys.registrationsOpen) && todayIso < deadline;
      return sendJson(res, 200, {
        cms,
        publicSettings: {
          registrationsOpen: effectiveOpen,
          registrationDeadline: deadline,
          allowUserSignup: Boolean(sys.allowUserSignup),
          pointsWin: Number(sys.pointsWin ?? 3),
          pointsDraw: Number(sys.pointsDraw ?? 1),
          pointsLoss: Number(sys.pointsLoss ?? 0),
          maintenanceNotice: sys.maintenanceNotice || '',
        },
      });
    }

    if (req.method === 'GET' && pathname === '/api/public/showcase') {
      return sendJson(res, 200, await getPublicShowcaseData());
    }

    if (req.method === 'GET' && pathname === '/api/rankings') {
      const user = await requireAuth(req, res);
      if (!user) return;
      const game = url.searchParams.get('game') || 'todos';
      const rankings = await computeRankings(game, { includeFictitious: true });
      return sendJson(res, 200, { game, rankings });
    }

    // ==================== AUTHENTICATION ====================
    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const user = await getCurrentUser(req);
      return sendJson(res, 200, { user });
    }

    if (req.method === 'POST' && pathname === '/api/auth/register') {
      const sys = await getSystemSettings();
      if (!sys.allowUserSignup) {
        return sendJson(res, 403, {
          error: 'O registo de novas contas encontra-se temporariamente encerrado pela administração.',
        });
      }

      const body = await readJsonBody(req);
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const company = String(body.company || '').trim();
      const department = String(body.department || '').trim();
      const favoriteGame = VALID_GAMES.has(body.favoriteGame) ? body.favoriteGame : 'matraquilhos';
      const avatarDataUrl = String(body.avatarDataUrl || '').trim();

      if (!avatarDataUrl) {
        return sendJson(res, 400, {
          error: 'É obrigatório inserir uma fotografia de perfil para concluir o registo.',
        });
      }
      if (fullName.length < 3) {
        return sendJson(res, 400, { error: 'Indica o teu nome completo (mínimo 3 caracteres).' });
      }
      if (!validateEmail(email)) {
        return sendJson(res, 400, { error: 'Indica um endereço de e-mail válido.' });
      }
      if (!VALID_COMPANIES.has(company)) {
        return sendJson(res, 400, {
          error: 'Seleciona a empresa onde trabalhas (Bee Executive, Blend ou Edicenter).',
        });
      }
      if (!department) {
        return sendJson(res, 400, { error: 'Seleciona o teu departamento.' });
      }
      const pwdErr = validatePasswordStrength(password);
      if (pwdErr) {
        return sendJson(res, 400, { error: pwdErr });
      }
      if (await findUserByEmail(email)) {
        return sendJson(res, 409, { error: 'Já existe uma conta registada com este endereço de e-mail.' });
      }

      let avatarUrl;
      try {
        avatarUrl = saveBase64Image(avatarDataUrl, 'avatar');
      } catch (imgErr) {
        return sendJson(res, 400, {
          error: imgErr instanceof Error ? imgErr.message : 'Fotografia de perfil inválida.',
        });
      }

      const user = await createUser({
        fullName,
        email,
        password,
        company,
        department,
        role: 'user',
        status: 'active',
        favoriteGame,
        avatarUrl,
      });

      const session = await createSession(user.id, req.headers['user-agent']);
      return sendJson(
        res,
        201,
        { user },
        { 'Set-Cookie': buildSessionCookie(session.token, undefined, secureCookie) }
      );
    }

    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!email || !password) {
        return sendJson(res, 400, { error: 'Preenche o e-mail e a palavra-passe.' });
      }

      const row = await findUserByEmail(email);
      if (!row || !verifyPassword(password, row.password_hash)) {
        return sendJson(res, 401, { error: 'Credenciais inválidas. Verifica o e-mail e a palavra-passe.' });
      }

      if (row.status !== 'active') {
        return sendJson(res, 403, {
          error: 'Esta conta encontra-se bloqueada. Contacta a administração.',
        });
      }

      const session = await createSession(row.id, req.headers['user-agent']);
      const user = mapUserPublic(await findUserById(row.id));
      return sendJson(
        res,
        200,
        { user },
        { 'Set-Cookie': buildSessionCookie(session.token, undefined, secureCookie) }
      );
    }

    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      const token = getSessionToken(req);
      await revokeSession(token);
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': buildClearSessionCookie(secureCookie) }
      );
    }

    if (
      req.method === 'POST' &&
      (pathname === '/api/auth/forgot-password' || pathname === '/api/auth/reset-password')
    ) {
      return sendJson(res, 403, {
        error:
          'A recuperação automática de palavra-passe está desactivada. Contacta um administrador para definir uma nova palavra-passe.',
      });
    }

    // ==================== USER PRIVATE DASHBOARD & PROFILE ====================
    if (req.method === 'GET' && pathname === '/api/dashboard/me') {
      const user = await requireAuth(req, res);
      if (!user) return;
      return sendJson(res, 200, await getUserDashboardData(user));
    }

    if (req.method === 'PATCH' && pathname === '/api/profile') {
      const user = await requireAuth(req, res);
      if (!user) return;
      const body = await readJsonBody(req);

      const fullName = body.fullName !== undefined ? String(body.fullName).trim() : user.fullName;
      const company =
        body.company !== undefined && VALID_COMPANIES.has(String(body.company).trim())
          ? String(body.company).trim()
          : user.company || 'Bee Executive';
      const department = body.department !== undefined ? String(body.department).trim() : user.department;
      const phone = body.phone !== undefined ? String(body.phone).trim() : user.phone;
      const bio = body.bio !== undefined ? String(body.bio).trim() : user.bio;
      const favoriteGame = VALID_GAMES.has(body.favoriteGame) ? body.favoriteGame : user.favoriteGame;

      if (fullName.length < 3) {
        return sendJson(res, 400, { error: 'O nome completo deve ter pelo menos 3 caracteres.' });
      }
      if (!department) {
        return sendJson(res, 400, { error: 'O departamento é obrigatório.' });
      }

      let avatarUrl = user.avatarUrl;
      if (body.avatarDataUrl) {
        avatarUrl = saveBase64Image(body.avatarDataUrl, `avatar-${user.id}`);
      } else if (body.avatarUrl === null) {
        avatarUrl = null;
      }

      const updated = await updateUserRecord(user.id, {
        fullName,
        company,
        department,
        phone,
        bio,
        favoriteGame,
        avatarUrl,
      });
      return sendJson(res, 200, { user: updated });
    }

    if (req.method === 'PATCH' && pathname === '/api/profile/password') {
      const user = await requireAuth(req, res);
      if (!user) return;
      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');

      const fullRow = await findUserById(user.id);
      if (!verifyPassword(currentPassword, fullRow.password_hash)) {
        return sendJson(res, 400, { error: 'A palavra-passe actual está incorrecta.' });
      }
      const pwdErr = validatePasswordStrength(newPassword);
      if (pwdErr) {
        return sendJson(res, 400, { error: pwdErr });
      }

      await updateUserRecord(user.id, { password: newPassword });
      await revokeAllUserSessions(user.id);
      const session = await createSession(user.id, req.headers['user-agent']);
      return sendJson(
        res,
        200,
        { ok: true, message: 'Palavra-passe alterada com sucesso.' },
        { 'Set-Cookie': buildSessionCookie(session.token, undefined, secureCookie) }
      );
    }

    // ==================== REGISTRATIONS ====================
    if (req.method === 'GET' && pathname === '/api/registrations') {
      return sendJson(res, 200, { registrations: await listRegistrations() });
    }

    if (req.method === 'POST' && pathname === '/api/registrations') {
      const [sys, currentUser] = await Promise.all([getSystemSettings(), getCurrentUser(req)]);
      const deadline = sys.registrationDeadline || '2027-02-01';
      const isPastDeadline = new Date().toISOString().slice(0, 10) >= deadline;
      if ((!sys.registrationsOpen || isPastDeadline) && currentUser?.role !== 'admin') {
        return sendJson(res, 403, {
          error:
            'As inscrições encerraram a 1 de Fevereiro. O calendário oficial de jogos será publicado brevemente.',
        });
      }

      const body = await readJsonBody(req);
      const fullName = String(body.fullName || currentUser?.fullName || '').trim();
      const department = String(body.department || currentUser?.department || '').trim();
      const gameId = String(body.gameId || '').trim();
      const participationType = body.participationType === 'dupla' ? 'dupla' : 'individual';
      const partnerName = body.partnerName ? String(body.partnerName).trim() : undefined;

      if (fullName.length < 3) {
        return sendJson(res, 400, { error: 'Indica o teu nome completo.' });
      }
      if (!department) {
        return sendJson(res, 400, { error: 'Seleciona o teu departamento.' });
      }
      if (!VALID_GAMES.has(gameId)) {
        return sendJson(res, 400, { error: 'Modalidade inválida.' });
      }
      if (gameId === 'matraquilhos' && participationType === 'dupla' && !partnerName) {
        return sendJson(res, 400, { error: 'Indica o nome do teu parceiro de dupla.' });
      }
      if (await findDuplicateRegistration(fullName, gameId)) {
        return sendJson(res, 409, {
          error: `${fullName} já possui uma inscrição activa nesta modalidade.`,
        });
      }

      const status =
        gameId === 'matraquilhos' && participationType === 'individual'
          ? 'A aguardar dupla'
          : 'Confirmada';

      const created = await createRegistration({
        userId: currentUser?.id ?? null,
        fullName,
        department,
        gameId,
        participationType,
        partnerName:
          gameId === 'matraquilhos' && participationType === 'dupla' ? partnerName : undefined,
        partnerAvatarUrl: body.partnerAvatarUrl ? String(body.partnerAvatarUrl) : undefined,
        experienceLevel: body.experienceLevel ? String(body.experienceLevel) : undefined,
        preferredSlot: body.preferredSlot ? String(body.preferredSlot) : undefined,
        status,
      });

      return sendJson(res, 201, { registration: created });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/registrations/')) {
      const user = await requireAuth(req, res);
      if (!user) return;
      const id = decodeURIComponent(pathname.replace('/api/registrations/', ''));
      const existing = await getRegistrationById(id);
      if (!existing) {
        return sendJson(res, 404, { error: 'Inscrição não encontrada.' });
      }
      const isOwner =
        existing.userId === user.id ||
        existing.fullName.toLowerCase() === user.fullName.toLowerCase();
      if (user.role !== 'admin' && !isOwner) {
        return sendJson(res, 403, { error: 'Apenas podes cancelar as tuas próprias inscrições.' });
      }
      await deleteRegistration(id);
      if (user.role === 'admin') {
        await logAdminAction(
          user,
          'INSCRICAO_ELIMINADA',
          'inscricao',
          id,
          `Eliminada a inscrição ${existing.code} de ${existing.fullName}.`
        );
      }
      return sendJson(res, 200, { deleted: true, id });
    }

    // ==================== CONTACTS ====================
    if (req.method === 'POST' && pathname === '/api/contacts') {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim();
      const subject = String(body.subject || 'Contacto Geral').trim();
      const message = String(body.message || '').trim();

      if (name.length < 2 || !validateEmail(email) || message.length < 5) {
        return sendJson(res, 400, {
          error: 'Preenche o teu nome, endereço de e-mail válido e mensagem.',
        });
      }

      const saved = await createContactMessage({ name, email, subject, message });
      return sendJson(res, 201, { contact: saved });
    }

    // ==================== ADMIN ENDPOINTS (RBAC STRICT) ====================
    if (req.method === 'GET' && pathname === '/api/admin/overview') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      return sendJson(res, 200, await getAdminOverview());
    }

    if (req.method === 'GET' && pathname === '/api/admin/users') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      return sendJson(res, 200, { users: await listAllUsersWithStats() });
    }

    if (req.method === 'POST' && pathname === '/api/admin/users') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const department = String(body.department || '').trim();
      const rawCompany = String(body.company || '').trim();
      const company = VALID_COMPANIES.has(rawCompany) ? rawCompany : 'Bee Executive';
      const role = body.role === 'admin' ? 'admin' : 'user';
      const status = body.status === 'blocked' ? 'blocked' : 'active';

      if (fullName.length < 3 || !validateEmail(email) || !department) {
        return sendJson(res, 400, { error: 'Nome, e-mail válido e departamento são obrigatórios.' });
      }
      const pwdErr = validatePasswordStrength(password);
      if (pwdErr) return sendJson(res, 400, { error: pwdErr });
      if (await findUserByEmail(email)) {
        return sendJson(res, 409, { error: 'Já existe uma conta com este e-mail.' });
      }

      const created = await createUser({
        fullName,
        email,
        password,
        company,
        department,
        role,
        status,
        phone: body.phone || '',
        bio: body.bio || '',
        favoriteGame: body.favoriteGame || 'matraquilhos',
      });

      await logAdminAction(
        admin,
        'UTILIZADOR_CRIADO',
        'utilizador',
        created.id,
        `Criada conta para ${created.fullName} (${created.role === 'admin' ? 'Administrador' : 'Utilizador'}).`
      );
      return sendJson(res, 201, { user: created });
    }

    if (req.method === 'GET' && /^\/api\/admin\/users\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/users/', ''));
      const row = await findUserById(id);
      if (!row) return sendJson(res, 404, { error: 'Utilizador não encontrado.' });
      const user = mapUserPublic(row);
      const [results, registrations, rankings] = await Promise.all([
        listMatchResults({ userId: id }),
        listUserRegistrations(id, user.fullName),
        computeRankings('todos'),
      ]);
      const rankEntry = rankings.find((r) => r.userId === id) || null;
      return sendJson(res, 200, { user, results, registrations, rankEntry });
    }

    if (req.method === 'PATCH' && /^\/api\/admin\/users\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/users/', ''));
      const target = await findUserById(id);
      if (!target) return sendJson(res, 404, { error: 'Utilizador não encontrado.' });

      const body = await readJsonBody(req);
      if (id === admin.id && (body.status === 'blocked' || body.role === 'user')) {
        return sendJson(res, 400, {
          error: 'Não podes bloquear nem remover as tuas próprias permissões de administrador.',
        });
      }
      if (
        target.role === 'admin' &&
        (body.role === 'user' || body.status === 'blocked') &&
        (await countAdmins()) <= 1
      ) {
        return sendJson(res, 400, {
          error: 'Deve existir pelo menos um administrador activo na plataforma.',
        });
      }

      if (body.email && body.email.toLowerCase() !== target.email) {
        if (!validateEmail(body.email)) {
          return sendJson(res, 400, { error: 'Endereço de e-mail inválido.' });
        }
        if (await findUserByEmail(body.email)) {
          return sendJson(res, 409, { error: 'Já existe outro utilizador com esse e-mail.' });
        }
      }
      if (body.company && !VALID_COMPANIES.has(String(body.company).trim())) {
        return sendJson(res, 400, { error: 'Selecciona uma empresa válida (Bee Executive, Blend ou Edicenter).' });
      }
      if (body.password) {
        const pwdErr = validatePasswordStrength(body.password);
        if (pwdErr) return sendJson(res, 400, { error: pwdErr });
      }

      const updated = await updateUserRecord(id, body);
      const passwordChanged = Boolean(body.password);
      if (passwordChanged && id !== admin.id) {
        await revokeAllUserSessions(id);
      }

      const summaryParts = [];
      if (body.status && body.status !== target.status) {
        summaryParts.push(body.status === 'blocked' ? 'conta bloqueada' : 'conta reactivada');
      }
      if (body.role && body.role !== target.role) {
        summaryParts.push(
          `perfil alterado para ${body.role === 'admin' ? 'Administrador' : 'Utilizador'}`
        );
      }
      if (passwordChanged) {
        summaryParts.push('nova palavra-passe definida pelo administrador');
      }

      const isPasswordOnlyReset =
        passwordChanged &&
        Object.keys(body).every((k) => k === 'password');

      const actionType = isPasswordOnlyReset ? 'PALAVRA_PASSE_REDEFINIDA' : 'UTILIZADOR_ACTUALIZADO';
      const actionLabel = isPasswordOnlyReset
        ? `Redefinida a palavra-passe de ${updated.fullName} (${updated.email}).`
        : summaryParts.length > 0
          ? `Actualizado utilizador ${updated.fullName} (${summaryParts.join(', ')}).`
          : `Editados os dados de ${updated.fullName}.`;

      await logAdminAction(admin, actionType, 'utilizador', id, actionLabel);
      return sendJson(res, 200, { user: updated });
    }

    if (req.method === 'DELETE' && /^\/api\/admin\/users\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/users/', ''));
      if (id === admin.id) {
        return sendJson(res, 400, { error: 'Não podes eliminar a tua própria conta.' });
      }
      const target = await findUserById(id);
      if (!target) return sendJson(res, 404, { error: 'Utilizador não encontrado.' });
      if (target.role === 'admin' && (await countAdmins()) <= 1) {
        return sendJson(res, 400, {
          error: 'Não é possível eliminar o único administrador activo.',
        });
      }
      await deleteUserRecord(id);
      await logAdminAction(
        admin,
        'UTILIZADOR_ELIMINADO',
        'utilizador',
        id,
        `Eliminada a conta de ${target.full_name} (${target.email}).`
      );
      return sendJson(res, 200, { deleted: true, id });
    }

    if (req.method === 'GET' && pathname === '/api/admin/results') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const gameId = url.searchParams.get('game') || 'todos';
      const userId = url.searchParams.get('userId') || undefined;
      return sendJson(res, 200, { results: await listMatchResults({ gameId, userId }) });
    }

    if (req.method === 'POST' && pathname === '/api/admin/results') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      if (!body.userId || !(await findUserById(body.userId))) {
        return sendJson(res, 400, { error: 'Seleciona um participante válido.' });
      }
      if (!VALID_GAMES.has(body.gameId)) {
        return sendJson(res, 400, { error: 'Modalidade inválida.' });
      }
      if (!String(body.opponentName || '').trim()) {
        return sendJson(res, 400, { error: 'Indica o nome do adversário.' });
      }

      const created = await createMatchResult(body, admin.id);
      await logAdminAction(
        admin,
        'RESULTADO_CRIADO',
        'resultado',
        created.id,
        `Registado resultado de ${created.userName} (${created.scoreLabel} vs ${created.opponentName}).`
      );
      return sendJson(res, 201, { result: created });
    }

    if (req.method === 'PATCH' && /^\/api\/admin\/results\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/results/', ''));
      const body = await readJsonBody(req);
      const updated = await updateMatchResult(id, body);
      if (!updated) return sendJson(res, 404, { error: 'Resultado não encontrado.' });
      await logAdminAction(
        admin,
        'RESULTADO_ACTUALIZADO',
        'resultado',
        id,
        `Actualizado resultado de ${updated.userName} (${updated.scoreLabel} vs ${updated.opponentName}).`
      );
      return sendJson(res, 200, { result: updated });
    }

    if (req.method === 'DELETE' && /^\/api\/admin\/results\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/results/', ''));
      const deleted = await deleteMatchResult(id);
      if (!deleted) return sendJson(res, 404, { error: 'Resultado não encontrado.' });
      await logAdminAction(
        admin,
        'RESULTADO_ELIMINADO',
        'resultado',
        id,
        `Eliminado registo de resultado (${id}).`
      );
      return sendJson(res, 200, { deleted: true, id });
    }

    if (req.method === 'PATCH' && /^\/api\/admin\/rankings\/[^/]+\/adjustment$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const userId = decodeURIComponent(
        pathname.replace('/api/admin/rankings/', '').replace('/adjustment', '')
      );
      const target = await findUserById(userId);
      if (!target) return sendJson(res, 404, { error: 'Participante não encontrado.' });
      const body = await readJsonBody(req);
      const bonusPoints = Number(body.bonusPoints ?? 0);
      const reason = String(body.reason || '').trim();
      await setRankingAdjustment(userId, bonusPoints, reason);
      await logAdminAction(
        admin,
        'CLASSIFICACAO_AJUSTADA',
        'classificacao',
        userId,
        `Ajustados ${bonusPoints >= 0 ? `+${bonusPoints}` : bonusPoints} pts na classificação de ${target.full_name}.`
      );
      return sendJson(res, 200, { ok: true, rankings: await computeRankings('todos') });
    }

    if (req.method === 'PATCH' && /^\/api\/admin\/registrations\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/registrations/', ''));
      const body = await readJsonBody(req);
      const updated = await updateRegistration(id, body);
      if (!updated) return sendJson(res, 404, { error: 'Inscrição não encontrada.' });
      await logAdminAction(
        admin,
        'INSCRICAO_ACTUALIZADA',
        'inscricao',
        id,
        `Actualizada a inscrição ${updated.code} (${updated.status}).`
      );
      return sendJson(res, 200, { registration: updated });
    }

    if (req.method === 'GET' && pathname === '/api/admin/cms') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      return sendJson(res, 200, { cms: await getCmsConfig() });
    }

    if (req.method === 'PUT' && pathname === '/api/admin/cms') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      const saved = await saveCmsConfig(body.cms || body);
      const sectionName = body.sectionLabel || 'conteúdos do website';
      await logAdminAction(
        admin,
        'CMS_ACTUALIZADO',
        'cms',
        'cms',
        `Actualizados os ${sectionName}.`
      );
      return sendJson(res, 200, { cms: saved });
    }

    if (req.method === 'POST' && pathname === '/api/admin/upload') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      const urlPath = saveBase64Image(body.dataUrl, body.prefix || 'media');
      await logAdminAction(
        admin,
        'MEDIA_CARREGADA',
        'media',
        urlPath,
        `Carregado novo elemento visual (${urlPath}).`
      );
      return sendJson(res, 201, { url: urlPath });
    }

    if (req.method === 'GET' && pathname === '/api/admin/settings') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      return sendJson(res, 200, { settings: await getSystemSettings() });
    }

    if (req.method === 'PUT' && pathname === '/api/admin/settings') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      const saved = await saveSystemSettings(body.settings || body);
      await logAdminAction(
        admin,
        'CONFIGURACAO_ACTUALIZADA',
        'sistema',
        'system',
        'Actualizadas as configurações gerais do sistema.'
      );
      return sendJson(res, 200, { settings: saved });
    }

    if (req.method === 'GET' && pathname === '/api/admin/audit-logs') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const limit = Math.min(250, Math.max(10, Number(url.searchParams.get('limit') || 100)));
      return sendJson(res, 200, { logs: await listAuditLogs(limit) });
    }

    if (req.method === 'GET' && pathname === '/api/admin/contacts') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      return sendJson(res, 200, { messages: await listContactMessages() });
    }

    if (req.method === 'PATCH' && /^\/api\/admin\/contacts\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/contacts/', ''));
      const body = await readJsonBody(req);
      await updateContactRead(id, Boolean(body.isRead));
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'DELETE' && /^\/api\/admin\/contacts\/[^/]+$/.test(pathname)) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(pathname.replace('/api/admin/contacts/', ''));
      await deleteContactMessage(id);
      await logAdminAction(admin, 'MENSAGEM_ELIMINADA', 'contacto', id, 'Eliminada mensagem de contacto.');
      return sendJson(res, 200, { deleted: true });
    }

    if (req.method === 'POST' && pathname === '/api/admin/reset-database') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const health = await resetDatabaseKeepAdmins(admin);
      return sendJson(res, 200, { ok: true, health });
    }

    // ==================== PRODUCTION FRONTEND (dist/) ====================
    if (!pathname.startsWith('/api/') && tryServeFrontend(req, res, pathname)) {
      return;
    }

    return sendJson(res, 404, { error: 'Recurso não encontrado.' });
  } catch (err) {
    console.error('[API Error]', err);
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Erro interno do servidor.',
    });
  }
});

let dbInitPromise = null;
function ensureDbReady() {
  if (!dbInitPromise) {
    dbInitPromise = initDatabase().catch((err) => {
      dbInitPromise = null;
      throw err;
    });
  }
  return dbInitPromise;
}

// Inicia ligação à BD em paralelo e abre o servidor imediatamente (compatível com cPanel Passenger)
ensureDbReady()
  .then(() => {
    console.log(`Base de dados pronta (${getDriverName()}: ${getDatabaseDescriptor()})`);
  })
  .catch((err) => {
    console.error('[DB Init Error]', err);
  });

const onListen = () => {
  console.log(`API Grupo Executive operacional na porta ${PORT}`);
};

if (HOST) {
  server.listen(PORT, HOST, onListen);
} else {
  server.listen(PORT, onListen);
}

async function shutdown() {
  server.close(async () => {
    await closeAdapter();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

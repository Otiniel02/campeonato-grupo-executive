import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  generateResetCode,
  generateSessionToken,
  hashPassword,
  hashToken,
  RESET_CODE_TTL_MS,
  SESSION_TTL_MS,
} from './auth.mjs';
import {
  execStatements,
  execute,
  getDatabaseDescriptor,
  getDriverName,
  initAdapter,
  isMysql,
  queryAll,
  queryOne,
} from './dbAdapter.mjs';
import { DEFAULT_CMS, DEFAULT_SYSTEM_SETTINGS } from './defaultCms.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

// ==================== SCHEMA DEFINITIONS ====================
const SQLITE_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    department TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    status TEXT NOT NULL DEFAULT 'active',
    phone TEXT,
    bio TEXT,
    avatar_url TEXT,
    favorite_game TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_login_at TEXT
  );`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    user_agent TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    code TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    user_id TEXT,
    full_name TEXT NOT NULL,
    department TEXT NOT NULL,
    game_id TEXT NOT NULL,
    participation_type TEXT NOT NULL,
    partner_name TEXT,
    partner_avatar_url TEXT,
    experience_level TEXT,
    preferred_slot TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS match_results (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    game_id TEXT NOT NULL,
    stage TEXT NOT NULL,
    opponent_name TEXT NOT NULL,
    score_for INTEGER NOT NULL DEFAULT 0,
    score_against INTEGER NOT NULL DEFAULT 0,
    score_label TEXT NOT NULL,
    outcome TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    played_at TEXT NOT NULL,
    notes TEXT,
    created_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS ranking_adjustments (
    user_id TEXT PRIMARY KEY,
    bonus_points INTEGER NOT NULL DEFAULT 0,
    reason TEXT,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    admin_id TEXT,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    summary TEXT NOT NULL,
    created_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT 'Contacto Geral',
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );`,
];

const MYSQL_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(191) NOT NULL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    department VARCHAR(191) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'user',
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    phone VARCHAR(64) NULL,
    bio TEXT NULL,
    avatar_url TEXT NULL,
    favorite_game VARCHAR(64) NULL,
    created_at VARCHAR(64) NOT NULL,
    updated_at VARCHAR(64) NOT NULL,
    last_login_at VARCHAR(64) NULL,
    INDEX idx_users_role_status (role, status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash VARCHAR(191) NOT NULL PRIMARY KEY,
    user_id VARCHAR(191) NOT NULL,
    expires_at VARCHAR(64) NOT NULL,
    created_at VARCHAR(64) NOT NULL,
    user_agent VARCHAR(255) NULL,
    INDEX idx_sessions_user (user_id),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS password_resets (
    id VARCHAR(191) NOT NULL PRIMARY KEY,
    user_id VARCHAR(191) NOT NULL,
    code VARCHAR(32) NOT NULL,
    expires_at VARCHAR(64) NOT NULL,
    used TINYINT(1) NOT NULL DEFAULT 0,
    created_at VARCHAR(64) NOT NULL,
    INDEX idx_resets_user (user_id),
    CONSTRAINT fk_resets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS registrations (
    id VARCHAR(191) NOT NULL PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    user_id VARCHAR(191) NULL,
    full_name VARCHAR(255) NOT NULL,
    department VARCHAR(191) NOT NULL,
    game_id VARCHAR(64) NOT NULL,
    participation_type VARCHAR(32) NOT NULL,
    partner_name VARCHAR(255) NULL,
    partner_avatar_url TEXT NULL,
    experience_level VARCHAR(64) NULL,
    preferred_slot VARCHAR(128) NULL,
    status VARCHAR(64) NOT NULL,
    created_at VARCHAR(64) NOT NULL,
    INDEX idx_reg_game (game_id),
    INDEX idx_reg_user (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS match_results (
    id VARCHAR(191) NOT NULL PRIMARY KEY,
    user_id VARCHAR(191) NOT NULL,
    game_id VARCHAR(64) NOT NULL,
    stage VARCHAR(191) NOT NULL,
    opponent_name VARCHAR(255) NOT NULL,
    score_for INT NOT NULL DEFAULT 0,
    score_against INT NOT NULL DEFAULT 0,
    score_label VARCHAR(64) NOT NULL,
    outcome VARCHAR(32) NOT NULL,
    points INT NOT NULL DEFAULT 0,
    played_at VARCHAR(32) NOT NULL,
    notes TEXT NULL,
    created_by VARCHAR(191) NULL,
    created_at VARCHAR(64) NOT NULL,
    updated_at VARCHAR(64) NOT NULL,
    INDEX idx_results_user (user_id),
    INDEX idx_results_game (game_id),
    CONSTRAINT fk_results_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS ranking_adjustments (
    user_id VARCHAR(191) NOT NULL PRIMARY KEY,
    bonus_points INT NOT NULL DEFAULT 0,
    reason TEXT NULL,
    updated_at VARCHAR(64) NOT NULL,
    CONSTRAINT fk_adj_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    setting_key VARCHAR(191) NOT NULL PRIMARY KEY,
    value_json LONGTEXT NOT NULL,
    updated_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(191) NOT NULL PRIMARY KEY,
    admin_id VARCHAR(191) NULL,
    admin_name VARCHAR(255) NOT NULL,
    action VARCHAR(128) NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id VARCHAR(191) NULL,
    summary TEXT NOT NULL,
    created_at VARCHAR(64) NOT NULL,
    INDEX idx_logs_created (created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id VARCHAR(191) NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(191) NOT NULL,
    subject VARCHAR(255) NOT NULL DEFAULT 'Contacto Geral',
    message TEXT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
];

// ==================== INITIAL SEED DATA ====================
const SEED_USERS = [
  {
    id: 'usr-admin-1',
    fullName: 'Ana Magalhães',
    email: 'admin@grupoexecutive.pt',
    password: 'Executive2026!',
    department: 'Direção & Estratégia',
    role: 'admin',
    status: 'active',
    phone: '+351 912 300 100',
    bio: 'Coordenação geral dos Campeonatos Internos do Grupo Executive.',
    favoriteGame: 'xadrez',
    avatarUrl: null,
  },
  {
    id: 'usr-1',
    fullName: 'Otiniel Sousa',
    email: 'otiniel.sousa@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Tecnologia (TI)',
    role: 'user',
    status: 'active',
    phone: '+351 914 220 811',
    bio: 'Entusiasta de matraquilhos e ténis de mesa.',
    favoriteGame: 'matraquilhos',
    avatarUrl: null,
  },
  {
    id: 'usr-2',
    fullName: 'Mariana Costa',
    email: 'mariana.costa@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Design & Produto',
    role: 'user',
    status: 'active',
    phone: '+351 918 441 205',
    bio: 'Dupla imbatível em matraquilhos e apaixonada por xadrez rápido.',
    favoriteGame: 'matraquilhos',
    avatarUrl: null,
  },
  {
    id: 'usr-3',
    fullName: 'Rui Almeida',
    email: 'rui.almeida@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Operações & Logística',
    role: 'user',
    status: 'active',
    phone: '+351 916 102 334',
    bio: 'Jogador habitual de xadrez em ritmo rápido.',
    favoriteGame: 'xadrez',
    avatarUrl: null,
  },
  {
    id: 'usr-4',
    fullName: 'Inês Oliveira',
    email: 'ines.oliveira@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Marketing & Comunicação',
    role: 'user',
    status: 'active',
    phone: '+351 919 885 112',
    bio: 'Focada no torneio de damas e no espírito de equipa.',
    favoriteGame: 'damas',
    avatarUrl: null,
  },
  {
    id: 'usr-5',
    fullName: 'João Pereira',
    email: 'joao.pereira@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Comercial & Vendas',
    role: 'user',
    status: 'active',
    phone: '+351 913 774 609',
    bio: 'Competidor de ténis de mesa e defensor do desportivismo.',
    favoriteGame: 'tenis-de-mesa',
    avatarUrl: null,
  },
  {
    id: 'usr-6',
    fullName: 'Beatriz Santos',
    email: 'beatriz.santos@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Recursos Humanos',
    role: 'user',
    status: 'active',
    phone: '+351 915 620 410',
    bio: 'A representar Recursos Humanos em ténis de mesa e damas.',
    favoriteGame: 'tenis-de-mesa',
    avatarUrl: null,
  },
  {
    id: 'usr-7',
    fullName: 'Tiago Martins',
    email: 'tiago.martins@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Tecnologia (TI)',
    role: 'user',
    status: 'active',
    phone: '+351 917 509 988',
    bio: 'Ataque nos matraquilhos e estratégia no tabuleiro.',
    favoriteGame: 'matraquilhos',
    avatarUrl: '/images/avatar-tiago.png',
  },
  {
    id: 'usr-8',
    fullName: 'Diogo Ferreira',
    email: 'diogo.ferreira@grupoexecutive.pt',
    password: 'Participante2026!',
    department: 'Tecnologia (TI)',
    role: 'user',
    status: 'active',
    phone: '+351 911 234 567',
    bio: 'Defesa sólido em matraquilhos.',
    favoriteGame: 'matraquilhos',
    avatarUrl: null,
  },
];

const SEED_REGISTRATIONS = [
  {
    id: 'seed-1',
    code: 'EXC-2026-101',
    userId: 'usr-2',
    fullName: 'Mariana Costa',
    department: 'Design & Produto',
    gameId: 'matraquilhos',
    participationType: 'dupla',
    partnerName: 'Diogo Ferreira',
    partnerAvatarUrl: null,
    experienceLevel: null,
    preferredSlot: null,
    status: 'Confirmada',
    createdAt: '2026-12-05T10:15:00.000Z',
  },
  {
    id: 'seed-2',
    code: 'EXC-2026-102',
    userId: 'usr-3',
    fullName: 'Rui Almeida',
    department: 'Operações & Logística',
    gameId: 'xadrez',
    participationType: 'individual',
    partnerName: null,
    partnerAvatarUrl: null,
    experienceLevel: 'Avançado',
    preferredSlot: 'Almoço (12h30 - 14h00)',
    status: 'Confirmada',
    createdAt: '2026-12-05T14:30:00.000Z',
  },
  {
    id: 'seed-3',
    code: 'EXC-2026-103',
    userId: 'usr-4',
    fullName: 'Inês Oliveira',
    department: 'Marketing & Comunicação',
    gameId: 'damas',
    participationType: 'individual',
    partnerName: null,
    partnerAvatarUrl: null,
    experienceLevel: 'Intermédio',
    preferredSlot: 'Final do dia (17h30 - 19h00)',
    status: 'Confirmada',
    createdAt: '2026-12-06T09:45:00.000Z',
  },
  {
    id: 'seed-4',
    code: 'EXC-2026-104',
    userId: 'usr-5',
    fullName: 'João Pereira',
    department: 'Comercial & Vendas',
    gameId: 'tenis-de-mesa',
    participationType: 'individual',
    partnerName: null,
    partnerAvatarUrl: null,
    experienceLevel: 'Avançado',
    preferredSlot: 'Almoço (12h30 - 14h00)',
    status: 'Confirmada',
    createdAt: '2026-12-06T16:10:00.000Z',
  },
  {
    id: 'seed-5',
    code: 'EXC-2026-105',
    userId: 'usr-6',
    fullName: 'Beatriz Santos',
    department: 'Recursos Humanos',
    gameId: 'tenis-de-mesa',
    participationType: 'individual',
    partnerName: null,
    partnerAvatarUrl: null,
    experienceLevel: 'Intermédio',
    preferredSlot: 'Qualquer horário',
    status: 'Confirmada',
    createdAt: '2026-12-07T09:00:00.000Z',
  },
  {
    id: 'seed-6',
    code: 'EXC-2026-106',
    userId: 'usr-1',
    fullName: 'Otiniel Sousa',
    department: 'Tecnologia (TI)',
    gameId: 'matraquilhos',
    participationType: 'dupla',
    partnerName: 'Tiago Martins',
    partnerAvatarUrl: '/images/avatar-tiago.png',
    experienceLevel: null,
    preferredSlot: null,
    status: 'Confirmada',
    createdAt: '2026-12-07T11:20:00.000Z',
  },
];

const SEED_RESULTS = [
  { id: 'res-1', userId: 'usr-1', gameId: 'matraquilhos', stage: 'Fase de Grupos · J1', opponentName: 'Mariana Costa & Diogo', scoreFor: 2, scoreAgainst: 1, scoreLabel: '2 - 1', outcome: 'vitoria', points: 3, playedAt: '2026-12-03', notes: 'Partida decisiva no 3.º set (7-5).' },
  { id: 'res-2', userId: 'usr-1', gameId: 'tenis-de-mesa', stage: 'Fase de Grupos · J1', opponentName: 'Beatriz Santos', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-05', notes: 'Sets de 11-7 e 11-8.' },
  { id: 'res-3', userId: 'usr-1', gameId: 'xadrez', stage: 'Ronda 1', opponentName: 'Rui Almeida', scoreFor: 0, scoreAgainst: 1, scoreLabel: '0 - 1', outcome: 'derrota', points: 0, playedAt: '2026-12-07', notes: 'Final equilibrado de torres.' },
  { id: 'res-4', userId: 'usr-1', gameId: 'matraquilhos', stage: 'Fase de Grupos · J2', opponentName: 'João Pereira & Inês', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-09', notes: 'Excelente consistência defensiva.' },
  { id: 'res-5', userId: 'usr-1', gameId: 'tenis-de-mesa', stage: 'Fase de Grupos · J2', opponentName: 'João Pereira', scoreFor: 1, scoreAgainst: 2, scoreLabel: '1 - 2', outcome: 'derrota', points: 0, playedAt: '2026-12-11', notes: 'Decidido nas vantagens (10-12).' },
  { id: 'res-6', userId: 'usr-1', gameId: 'matraquilhos', stage: 'Quartos de Final', opponentName: 'Rui Almeida & Sofia', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-13', notes: 'Apuramento directo para as meias-finais.' },
  { id: 'res-7', userId: 'usr-2', gameId: 'matraquilhos', stage: 'Fase de Grupos · J1', opponentName: 'Otiniel Sousa & Tiago', scoreFor: 1, scoreAgainst: 2, scoreLabel: '1 - 2', outcome: 'derrota', points: 0, playedAt: '2026-12-03', notes: 'Duelo muito renhido.' },
  { id: 'res-8', userId: 'usr-2', gameId: 'matraquilhos', stage: 'Fase de Grupos · J2', opponentName: 'Inês Oliveira & Beatriz', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-06', notes: 'Vitória sólida.' },
  { id: 'res-9', userId: 'usr-2', gameId: 'xadrez', stage: 'Ronda 1', opponentName: 'Inês Oliveira', scoreFor: 1, scoreAgainst: 0, scoreLabel: '1 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-08', notes: 'Xeque-mate em 28 lances.' },
  { id: 'res-10', userId: 'usr-2', gameId: 'xadrez', stage: 'Ronda 2', opponentName: 'Tiago Martins', scoreFor: 1, scoreAgainst: 0, scoreLabel: '1 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-10', notes: 'Controlo total do centro.' },
  { id: 'res-11', userId: 'usr-2', gameId: 'matraquilhos', stage: 'Quartos de Final', opponentName: 'Diogo Ferreira & João', scoreFor: 2, scoreAgainst: 1, scoreLabel: '2 - 1', outcome: 'vitoria', points: 3, playedAt: '2026-12-12', notes: 'Reviravolta no último set.' },
  { id: 'res-12', userId: 'usr-2', gameId: 'xadrez', stage: 'Ronda 3', opponentName: 'Rui Almeida', scoreFor: 1, scoreAgainst: 1, scoreLabel: '½ - ½', outcome: 'empate', points: 1, playedAt: '2026-12-14', notes: 'Empate por repetição.' },
  { id: 'res-13', userId: 'usr-3', gameId: 'xadrez', stage: 'Ronda 1', opponentName: 'Otiniel Sousa', scoreFor: 1, scoreAgainst: 0, scoreLabel: '1 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-07', notes: 'Abertura segura.' },
  { id: 'res-14', userId: 'usr-3', gameId: 'xadrez', stage: 'Ronda 2', opponentName: 'João Pereira', scoreFor: 1, scoreAgainst: 0, scoreLabel: '1 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-09', notes: 'Vantagem posicional.' },
  { id: 'res-15', userId: 'usr-3', gameId: 'damas', stage: 'Fase de Grupos · J1', opponentName: 'Tiago Martins', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-11', notes: 'Dupla captura decisiva.' },
  { id: 'res-16', userId: 'usr-3', gameId: 'xadrez', stage: 'Ronda 3', opponentName: 'Mariana Costa', scoreFor: 1, scoreAgainst: 1, scoreLabel: '½ - ½', outcome: 'empate', points: 1, playedAt: '2026-12-14', notes: 'Partida técnica.' },
  { id: 'res-17', userId: 'usr-4', gameId: 'damas', stage: 'Fase de Grupos · J1', opponentName: 'Beatriz Santos', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-04', notes: 'Controlo das diagonais.' },
  { id: 'res-18', userId: 'usr-4', gameId: 'damas', stage: 'Fase de Grupos · J2', opponentName: 'Diogo Ferreira', scoreFor: 2, scoreAgainst: 1, scoreLabel: '2 - 1', outcome: 'vitoria', points: 3, playedAt: '2026-12-08', notes: 'Vitória no desempate.' },
  { id: 'res-19', userId: 'usr-4', gameId: 'xadrez', stage: 'Ronda 1', opponentName: 'Mariana Costa', scoreFor: 0, scoreAgainst: 1, scoreLabel: '0 - 1', outcome: 'derrota', points: 0, playedAt: '2026-12-08', notes: 'Boa defesa inicial.' },
  { id: 'res-20', userId: 'usr-4', gameId: 'damas', stage: 'Quartos de Final', opponentName: 'Rui Almeida', scoreFor: 2, scoreAgainst: 1, scoreLabel: '2 - 1', outcome: 'vitoria', points: 3, playedAt: '2026-12-13', notes: 'Passagem às meias-finais.' },
  { id: 'res-21', userId: 'usr-5', gameId: 'tenis-de-mesa', stage: 'Fase de Grupos · J1', opponentName: 'Tiago Martins', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-04', notes: 'Serviço muito eficaz.' },
  { id: 'res-22', userId: 'usr-5', gameId: 'tenis-de-mesa', stage: 'Fase de Grupos · J2', opponentName: 'Otiniel Sousa', scoreFor: 2, scoreAgainst: 1, scoreLabel: '2 - 1', outcome: 'vitoria', points: 3, playedAt: '2026-12-11', notes: 'Vitória suada.' },
  { id: 'res-23', userId: 'usr-5', gameId: 'tenis-de-mesa', stage: 'Quartos de Final', opponentName: 'Beatriz Santos', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-13', notes: 'Ritmo elevado.' },
  { id: 'res-24', userId: 'usr-6', gameId: 'tenis-de-mesa', stage: 'Fase de Grupos · J1', opponentName: 'Otiniel Sousa', scoreFor: 0, scoreAgainst: 2, scoreLabel: '0 - 2', outcome: 'derrota', points: 0, playedAt: '2026-12-05', notes: 'Bons pontos em rede.' },
  { id: 'res-25', userId: 'usr-6', gameId: 'tenis-de-mesa', stage: 'Fase de Grupos · J2', opponentName: 'Diogo Ferreira', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-09', notes: 'Vitória clara.' },
  { id: 'res-26', userId: 'usr-6', gameId: 'damas', stage: 'Fase de Grupos · J2', opponentName: 'Tiago Martins', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-12', notes: 'Final limpo.' },
  { id: 'res-27', userId: 'usr-7', gameId: 'matraquilhos', stage: 'Fase de Grupos · J1', opponentName: 'Mariana Costa & Diogo', scoreFor: 2, scoreAgainst: 1, scoreLabel: '2 - 1', outcome: 'vitoria', points: 3, playedAt: '2026-12-03', notes: 'Dupla com Otiniel Sousa.' },
  { id: 'res-28', userId: 'usr-7', gameId: 'matraquilhos', stage: 'Fase de Grupos · J2', opponentName: 'João Pereira & Inês', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-09', notes: 'Remates precisos.' },
  { id: 'res-29', userId: 'usr-7', gameId: 'xadrez', stage: 'Ronda 2', opponentName: 'Mariana Costa', scoreFor: 0, scoreAgainst: 1, scoreLabel: '0 - 1', outcome: 'derrota', points: 0, playedAt: '2026-12-10', notes: 'Jogo dinâmico.' },
  { id: 'res-30', userId: 'usr-8', gameId: 'matraquilhos', stage: 'Fase de Grupos · J2', opponentName: 'Inês Oliveira & Beatriz', scoreFor: 2, scoreAgainst: 0, scoreLabel: '2 - 0', outcome: 'vitoria', points: 3, playedAt: '2026-12-06', notes: 'Dupla com Mariana Costa.' },
  { id: 'res-31', userId: 'usr-8', gameId: 'damas', stage: 'Fase de Grupos · J2', opponentName: 'Inês Oliveira', scoreFor: 1, scoreAgainst: 2, scoreLabel: '1 - 2', outcome: 'derrota', points: 0, playedAt: '2026-12-08', notes: 'Partida equilibrada.' },
];

// Coluna chave de site_settings: `setting_key` em MySQL (evita palavra reservada `key`), `key` em SQLite legado
function settingsKeyCol() {
  return isMysql() ? 'setting_key' : 'key';
}

async function ensureSqliteColumn(table, column, definition) {
  const cols = await queryAll(`PRAGMA table_info(${table})`);
  if (!cols.some((c) => c.name === column)) {
    await execStatements([`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`]);
  }
}

async function ensureSetting(key, defaultValue, nowIso) {
  const col = settingsKeyCol();
  const row = await queryOne(`SELECT ${col} FROM site_settings WHERE ${col} = ?`, [key]);
  if (!row) {
    await execute(
      `INSERT INTO site_settings (${col}, value_json, updated_at) VALUES (?, ?, ?)`,
      [key, JSON.stringify(defaultValue), nowIso]
    );
  }
}

export async function initDatabase() {
  await initAdapter();

  if (isMysql()) {
    await execStatements(MYSQL_SCHEMA);
  } else {
    await execStatements(SQLITE_SCHEMA);
    await ensureSqliteColumn('registrations', 'user_id', 'TEXT');
    await ensureSqliteColumn('contact_messages', 'is_read', 'INTEGER NOT NULL DEFAULT 0');
  }

  const nowIso = new Date().toISOString();

  // Seed users if empty
  const usersCount = Number((await queryOne('SELECT COUNT(*) as total FROM users'))?.total ?? 0);
  if (usersCount === 0) {
    for (const u of SEED_USERS) {
      await execute(
        `INSERT INTO users (
          id, full_name, email, password_hash, department, role, status,
          phone, bio, avatar_url, favorite_game, created_at, updated_at, last_login_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          u.id,
          u.fullName,
          u.email.toLowerCase(),
          hashPassword(u.password),
          u.department,
          u.role,
          u.status,
          u.phone,
          u.bio,
          u.avatarUrl,
          u.favoriteGame,
          '2026-12-01T09:00:00.000Z',
          '2026-12-01T09:00:00.000Z',
          null,
        ]
      );
    }
  }

  // Seed registrations if empty
  const regCount = Number((await queryOne('SELECT COUNT(*) as total FROM registrations'))?.total ?? 0);
  if (regCount === 0) {
    for (const r of SEED_REGISTRATIONS) {
      await execute(
        `INSERT INTO registrations (
          id, code, user_id, full_name, department, game_id, participation_type,
          partner_name, partner_avatar_url, experience_level, preferred_slot, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.code,
          r.userId,
          r.fullName,
          r.department,
          r.gameId,
          r.participationType,
          r.partnerName,
          r.partnerAvatarUrl,
          r.experienceLevel,
          r.preferredSlot,
          r.status,
          r.createdAt,
        ]
      );
    }
  } else {
    await execute(`
      UPDATE registrations
      SET user_id = (
        SELECT u.id FROM users u WHERE LOWER(TRIM(u.full_name)) = LOWER(TRIM(registrations.full_name)) LIMIT 1
      )
      WHERE user_id IS NULL
    `);
  }

  // Seed match results if empty
  const resultsCount = Number(
    (await queryOne('SELECT COUNT(*) as total FROM match_results'))?.total ?? 0
  );
  if (resultsCount === 0) {
    for (const m of SEED_RESULTS) {
      await execute(
        `INSERT INTO match_results (
          id, user_id, game_id, stage, opponent_name, score_for, score_against,
          score_label, outcome, points, played_at, notes, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          m.id,
          m.userId,
          m.gameId,
          m.stage,
          m.opponentName,
          m.scoreFor,
          m.scoreAgainst,
          m.scoreLabel,
          m.outcome,
          m.points,
          m.playedAt,
          m.notes,
          'usr-admin-1',
          nowIso,
          nowIso,
        ]
      );
    }
  }

  await ensureSetting('cms', DEFAULT_CMS, nowIso);
  await ensureSetting('system', DEFAULT_SYSTEM_SETTINGS, nowIso);

  // Seed initial audit logs if empty
  const logsCount = Number((await queryOne('SELECT COUNT(*) as total FROM audit_logs'))?.total ?? 0);
  if (logsCount === 0) {
    await execute(
      `INSERT INTO audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, summary, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'log-seed-1',
        'usr-admin-1',
        'Ana Magalhães',
        'CONFIGURACAO',
        'sistema',
        'system',
        'Plataforma dos Campeonatos Internos 2026 inicializada com sucesso.',
        '2026-12-01T09:15:00.000Z',
      ]
    );
    await execute(
      `INSERT INTO audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, summary, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'log-seed-2',
        'usr-admin-1',
        'Ana Magalhães',
        'RESULTADO_CRIADO',
        'resultado',
        'res-12',
        'Validados os resultados das primeiras jornadas da Fase de Grupos.',
        '2026-12-14T18:30:00.000Z',
      ]
    );
  }
}

// ==================== MAPPERS ====================
export function mapUserPublic(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    department: row.department,
    role: row.role,
    status: row.status,
    phone: row.phone || '',
    bio: row.bio || '',
    avatarUrl: row.avatar_url || null,
    favoriteGame: row.favorite_game || 'matraquilhos',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at || null,
  };
}

function mapRegistrationRow(row) {
  return {
    id: row.id,
    code: row.code,
    userId: row.user_id || undefined,
    fullName: row.full_name,
    department: row.department,
    gameId: row.game_id,
    participationType: row.participation_type,
    partnerName: row.partner_name || undefined,
    partnerAvatarUrl: row.partner_avatar_url || undefined,
    experienceLevel: row.experience_level || undefined,
    preferredSlot: row.preferred_slot || undefined,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapResultRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name || undefined,
    userDepartment: row.user_department || undefined,
    gameId: row.game_id,
    stage: row.stage,
    opponentName: row.opponent_name,
    scoreFor: Number(row.score_for ?? 0),
    scoreAgainst: Number(row.score_against ?? 0),
    scoreLabel: row.score_label,
    outcome: row.outcome,
    points: Number(row.points ?? 0),
    playedAt: row.played_at,
    notes: row.notes || '',
    createdBy: row.created_by || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ==================== AUDIT LOGS ====================
export async function logAdminAction(admin, action, entityType, entityId, summary) {
  const id = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  await execute(
    `INSERT INTO audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, summary, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      admin?.id || null,
      admin?.fullName || 'Sistema',
      action,
      entityType,
      entityId || null,
      summary,
      new Date().toISOString(),
    ]
  );
}

export async function listAuditLogs(limit = 100) {
  const safeLimit = Math.min(250, Math.max(1, Math.trunc(Number(limit) || 100)));
  return queryAll(
    `SELECT id, admin_id as adminId, admin_name as adminName, action, entity_type as entityType,
            entity_id as entityId, summary, created_at as createdAt
     FROM audit_logs ORDER BY created_at DESC LIMIT ${safeLimit}`
  );
}

// ==================== SETTINGS & CMS ====================
export async function getCmsConfig() {
  const col = settingsKeyCol();
  const row = await queryOne(`SELECT value_json FROM site_settings WHERE ${col} = ?`, ['cms']);
  if (!row) return DEFAULT_CMS;
  try {
    const parsed = JSON.parse(row.value_json);
    return {
      ...DEFAULT_CMS,
      ...parsed,
      brand: { ...DEFAULT_CMS.brand, ...(parsed.brand || {}) },
      home: { ...DEFAULT_CMS.home, ...(parsed.home || {}) },
      pages: { ...DEFAULT_CMS.pages, ...(parsed.pages || {}) },
    };
  } catch {
    return DEFAULT_CMS;
  }
}

export async function saveCmsConfig(cms) {
  const current = await getCmsConfig();
  const merged = { ...current, ...cms };
  const col = settingsKeyCol();
  const jsonStr = JSON.stringify(merged);
  const ts = new Date().toISOString();

  if (isMysql()) {
    await execute(
      `INSERT INTO site_settings (${col}, value_json, updated_at)
       VALUES ('cms', ?, ?)
       ON DUPLICATE KEY UPDATE value_json = VALUES(value_json), updated_at = VALUES(updated_at)`,
      [jsonStr, ts]
    );
  } else {
    await execute(
      `INSERT INTO site_settings (${col}, value_json, updated_at)
       VALUES ('cms', ?, ?)
       ON CONFLICT(${col}) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      [jsonStr, ts]
    );
  }
  return merged;
}

export async function getSystemSettings() {
  const col = settingsKeyCol();
  const row = await queryOne(`SELECT value_json FROM site_settings WHERE ${col} = ?`, ['system']);
  if (!row) return DEFAULT_SYSTEM_SETTINGS;
  try {
    return { ...DEFAULT_SYSTEM_SETTINGS, ...JSON.parse(row.value_json) };
  } catch {
    return DEFAULT_SYSTEM_SETTINGS;
  }
}

export async function saveSystemSettings(partial) {
  const current = await getSystemSettings();
  const merged = { ...current, ...partial };
  const col = settingsKeyCol();
  const jsonStr = JSON.stringify(merged);
  const ts = new Date().toISOString();

  if (isMysql()) {
    await execute(
      `INSERT INTO site_settings (${col}, value_json, updated_at)
       VALUES ('system', ?, ?)
       ON DUPLICATE KEY UPDATE value_json = VALUES(value_json), updated_at = VALUES(updated_at)`,
      [jsonStr, ts]
    );
  } else {
    await execute(
      `INSERT INTO site_settings (${col}, value_json, updated_at)
       VALUES ('system', ?, ?)
       ON CONFLICT(${col}) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      [jsonStr, ts]
    );
  }
  return merged;
}

// ==================== USERS & SESSIONS ====================
export async function findUserByEmail(email) {
  return queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1', [
    String(email || '').trim(),
  ]);
}

export async function findUserById(id) {
  return queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
}

export async function createUser({
  fullName,
  email,
  password,
  department,
  role = 'user',
  status = 'active',
  phone = '',
  bio = '',
  favoriteGame = 'matraquilhos',
  avatarUrl = null,
}) {
  const id = `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const ts = new Date().toISOString();
  await execute(
    `INSERT INTO users (
      id, full_name, email, password_hash, department, role, status,
      phone, bio, avatar_url, favorite_game, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      fullName.trim(),
      email.trim().toLowerCase(),
      hashPassword(password),
      department.trim(),
      role === 'admin' ? 'admin' : 'user',
      status === 'blocked' ? 'blocked' : 'active',
      phone ? String(phone).trim() : null,
      bio ? String(bio).trim() : null,
      avatarUrl || null,
      favoriteGame || 'matraquilhos',
      ts,
      ts,
    ]
  );
  return mapUserPublic(await findUserById(id));
}

export async function updateUserRecord(id, fields) {
  const existing = await findUserById(id);
  if (!existing) return null;
  const ts = new Date().toISOString();

  const fullName = fields.fullName !== undefined ? String(fields.fullName).trim() : existing.full_name;
  const email = fields.email !== undefined ? String(fields.email).trim().toLowerCase() : existing.email;
  const department = fields.department !== undefined ? String(fields.department).trim() : existing.department;
  const role = fields.role !== undefined ? (fields.role === 'admin' ? 'admin' : 'user') : existing.role;
  const status = fields.status !== undefined ? (fields.status === 'blocked' ? 'blocked' : 'active') : existing.status;
  const phone = fields.phone !== undefined ? String(fields.phone).trim() : existing.phone;
  const bio = fields.bio !== undefined ? String(fields.bio).trim() : existing.bio;
  const avatarUrl = fields.avatarUrl !== undefined ? fields.avatarUrl : existing.avatar_url;
  const favoriteGame = fields.favoriteGame !== undefined ? fields.favoriteGame : existing.favorite_game;
  const passwordHash = fields.password ? hashPassword(fields.password) : existing.password_hash;

  await execute(
    `UPDATE users
     SET full_name = ?, email = ?, password_hash = ?, department = ?, role = ?, status = ?,
         phone = ?, bio = ?, avatar_url = ?, favorite_game = ?, updated_at = ?
     WHERE id = ?`,
    [
      fullName,
      email,
      passwordHash,
      department,
      role,
      status,
      phone,
      bio,
      avatarUrl,
      favoriteGame,
      ts,
      id,
    ]
  );

  if (status === 'blocked') {
    await execute('DELETE FROM sessions WHERE user_id = ?', [id]);
  }

  return mapUserPublic(await findUserById(id));
}

export async function deleteUserRecord(id) {
  const res = await execute('DELETE FROM users WHERE id = ?', [id]);
  return res.changes > 0;
}

export async function countAdmins() {
  const row = await queryOne(
    "SELECT COUNT(*) as total FROM users WHERE role = 'admin' AND status = 'active'"
  );
  return Number(row?.total ?? 0);
}

export async function listAllUsersWithStats() {
  const rows = await queryAll(`
    SELECT u.*,
      (SELECT COUNT(*) FROM registrations r WHERE r.user_id = u.id) as registrations_count,
      (SELECT COUNT(*) FROM match_results m WHERE m.user_id = u.id) as matches_count,
      (SELECT COALESCE(SUM(m.points), 0) FROM match_results m WHERE m.user_id = u.id) as total_points
    FROM users u
    ORDER BY u.created_at DESC
  `);
  return rows.map((row) => ({
    ...mapUserPublic(row),
    registrationsCount: Number(row.registrations_count ?? 0),
    matchesCount: Number(row.matches_count ?? 0),
    totalPoints: Number(row.total_points ?? 0),
  }));
}

export async function createSession(userId, userAgent = '') {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();

  await execute(
    `INSERT INTO sessions (token_hash, user_id, expires_at, created_at, user_agent)
     VALUES (?, ?, ?, ?, ?)`,
    [tokenHash, userId, expiresAt, now.toISOString(), String(userAgent || '').slice(0, 200)]
  );

  await execute('UPDATE users SET last_login_at = ? WHERE id = ?', [now.toISOString(), userId]);
  return { token, expiresAt };
}

export async function getUserBySessionToken(token) {
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = await queryOne(
    `SELECT u.*, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?
     LIMIT 1`,
    [tokenHash]
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now() || row.status !== 'active') {
    await execute('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
    return null;
  }
  return mapUserPublic(row);
}

export async function revokeSession(token) {
  if (!token) return;
  await execute('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)]);
}

export async function revokeAllUserSessions(userId) {
  await execute('DELETE FROM sessions WHERE user_id = ?', [userId]);
}

export async function createPasswordReset(userId) {
  const id = `rst-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const code = generateResetCode();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_CODE_TTL_MS).toISOString();
  await execute('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0', [userId]);
  await execute(
    `INSERT INTO password_resets (id, user_id, code, expires_at, used, created_at)
     VALUES (?, ?, ?, ?, 0, ?)`,
    [id, userId, code, expiresAt, now.toISOString()]
  );
  return { id, code, expiresAt };
}

export async function consumePasswordReset(email, code, newPassword) {
  const user = await findUserByEmail(email);
  if (!user) return { ok: false, error: 'Código inválido ou expirado.' };

  const reset = await queryOne(
    `SELECT * FROM password_resets
     WHERE user_id = ? AND code = ? AND used = 0
     ORDER BY created_at DESC LIMIT 1`,
    [user.id, String(code || '').trim()]
  );

  if (!reset || new Date(reset.expires_at).getTime() < Date.now()) {
    return { ok: false, error: 'Código de recuperação inválido ou expirado.' };
  }

  await execute('UPDATE password_resets SET used = 1 WHERE id = ?', [reset.id]);
  await execute('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [
    hashPassword(newPassword),
    new Date().toISOString(),
    user.id,
  ]);
  await revokeAllUserSessions(user.id);
  return { ok: true };
}

// ==================== REGISTRATIONS ====================
export async function listRegistrations() {
  const rows = await queryAll('SELECT * FROM registrations ORDER BY created_at DESC');
  return rows.map(mapRegistrationRow);
}

export async function listUserRegistrations(userId, fullName) {
  const rows = await queryAll(
    `SELECT * FROM registrations
     WHERE user_id = ? OR LOWER(TRIM(full_name)) = LOWER(TRIM(?))
     ORDER BY created_at DESC`,
    [userId, fullName || '']
  );
  return rows.map(mapRegistrationRow);
}

export async function getRegistrationById(id) {
  const row = await queryOne('SELECT * FROM registrations WHERE id = ? LIMIT 1', [id]);
  return row ? mapRegistrationRow(row) : null;
}

export async function findDuplicateRegistration(fullName, gameId) {
  const row = await queryOne(
    'SELECT id FROM registrations WHERE LOWER(TRIM(full_name)) = LOWER(TRIM(?)) AND game_id = ? LIMIT 1',
    [fullName, gameId]
  );
  return Boolean(row);
}

export async function createRegistration(payload) {
  const existingCodes = await queryAll(
    "SELECT code FROM registrations WHERE code LIKE 'EXC-2026-%'"
  );
  let maxNum = 100;
  for (const row of existingCodes) {
    const num = parseInt(String(row.code).replace('EXC-2026-', ''), 10);
    if (!Number.isNaN(num) && num > maxNum) maxNum = num;
  }

  const id = `reg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const code = `EXC-2026-${maxNum + 1}`;
  const createdAt = new Date().toISOString();

  await execute(
    `INSERT INTO registrations (
      id, code, user_id, full_name, department, game_id, participation_type,
      partner_name, partner_avatar_url, experience_level, preferred_slot, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      code,
      payload.userId ?? null,
      payload.fullName,
      payload.department,
      payload.gameId,
      payload.participationType,
      payload.partnerName ?? null,
      payload.partnerAvatarUrl ?? null,
      payload.experienceLevel ?? null,
      payload.preferredSlot ?? null,
      payload.status,
      createdAt,
    ]
  );

  const inserted = await queryOne('SELECT * FROM registrations WHERE id = ?', [id]);
  return mapRegistrationRow(inserted);
}

export async function updateRegistration(id, fields) {
  const existing = await queryOne('SELECT * FROM registrations WHERE id = ?', [id]);
  if (!existing) return null;
  const status = fields.status ?? existing.status;
  const partnerName =
    fields.partnerName !== undefined ? fields.partnerName || null : existing.partner_name;
  const department = fields.department ?? existing.department;
  await execute('UPDATE registrations SET status = ?, partner_name = ?, department = ? WHERE id = ?', [
    status,
    partnerName,
    department,
    id,
  ]);
  return mapRegistrationRow(await queryOne('SELECT * FROM registrations WHERE id = ?', [id]));
}

export async function deleteRegistration(id) {
  const result = await execute('DELETE FROM registrations WHERE id = ?', [id]);
  return result.changes > 0;
}

// ==================== RESULTS & RANKINGS ====================
export async function listMatchResults(filters = {}) {
  const conditions = [];
  const params = [];
  if (filters.userId) {
    conditions.push('m.user_id = ?');
    params.push(filters.userId);
  }
  if (filters.gameId && filters.gameId !== 'todos') {
    conditions.push('m.game_id = ?');
    params.push(filters.gameId);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await queryAll(
    `SELECT m.*, u.full_name as user_name, u.department as user_department
     FROM match_results m
     JOIN users u ON u.id = m.user_id
     ${where}
     ORDER BY m.played_at DESC, m.created_at DESC`,
    params
  );
  return rows.map(mapResultRow);
}

export async function createMatchResult(payload, adminId) {
  const id = `res-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const ts = new Date().toISOString();
  const settings = await getSystemSettings();
  const outcome = ['vitoria', 'empate', 'derrota'].includes(payload.outcome)
    ? payload.outcome
    : 'vitoria';
  const defaultPoints =
    outcome === 'vitoria'
      ? Number(settings.pointsWin ?? 3)
      : outcome === 'empate'
        ? Number(settings.pointsDraw ?? 1)
        : Number(settings.pointsLoss ?? 0);
  const points =
    payload.points !== undefined && payload.points !== null && payload.points !== ''
      ? Number(payload.points)
      : defaultPoints;

  const scoreFor = Number(payload.scoreFor ?? 0);
  const scoreAgainst = Number(payload.scoreAgainst ?? 0);
  const scoreLabel = String(payload.scoreLabel || `${scoreFor} - ${scoreAgainst}`).trim();

  await execute(
    `INSERT INTO match_results (
      id, user_id, game_id, stage, opponent_name, score_for, score_against,
      score_label, outcome, points, played_at, notes, created_by, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      payload.userId,
      payload.gameId,
      String(payload.stage || 'Fase de Grupos').trim(),
      String(payload.opponentName || '').trim(),
      scoreFor,
      scoreAgainst,
      scoreLabel,
      outcome,
      points,
      String(payload.playedAt || ts.slice(0, 10)).trim(),
      payload.notes ? String(payload.notes).trim() : '',
      adminId || null,
      ts,
      ts,
    ]
  );

  const row = await queryOne(
    `SELECT m.*, u.full_name as user_name, u.department as user_department
     FROM match_results m JOIN users u ON u.id = m.user_id WHERE m.id = ?`,
    [id]
  );
  return mapResultRow(row);
}

export async function updateMatchResult(id, payload) {
  const existing = await queryOne('SELECT * FROM match_results WHERE id = ?', [id]);
  if (!existing) return null;
  const ts = new Date().toISOString();
  const userId = payload.userId ?? existing.user_id;
  const gameId = payload.gameId ?? existing.game_id;
  const stage = payload.stage !== undefined ? String(payload.stage).trim() : existing.stage;
  const opponentName =
    payload.opponentName !== undefined ? String(payload.opponentName).trim() : existing.opponent_name;
  const scoreFor = payload.scoreFor !== undefined ? Number(payload.scoreFor) : existing.score_for;
  const scoreAgainst =
    payload.scoreAgainst !== undefined ? Number(payload.scoreAgainst) : existing.score_against;
  const scoreLabel =
    payload.scoreLabel !== undefined ? String(payload.scoreLabel).trim() : existing.score_label;
  const outcome = ['vitoria', 'empate', 'derrota'].includes(payload.outcome)
    ? payload.outcome
    : existing.outcome;
  const points = payload.points !== undefined ? Number(payload.points) : existing.points;
  const playedAt = payload.playedAt !== undefined ? String(payload.playedAt).trim() : existing.played_at;
  const notes = payload.notes !== undefined ? String(payload.notes).trim() : existing.notes;

  await execute(
    `UPDATE match_results
     SET user_id = ?, game_id = ?, stage = ?, opponent_name = ?, score_for = ?, score_against = ?,
         score_label = ?, outcome = ?, points = ?, played_at = ?, notes = ?, updated_at = ?
     WHERE id = ?`,
    [
      userId,
      gameId,
      stage,
      opponentName,
      scoreFor,
      scoreAgainst,
      scoreLabel,
      outcome,
      points,
      playedAt,
      notes,
      ts,
      id,
    ]
  );

  const row = await queryOne(
    `SELECT m.*, u.full_name as user_name, u.department as user_department
     FROM match_results m JOIN users u ON u.id = m.user_id WHERE m.id = ?`,
    [id]
  );
  return mapResultRow(row);
}

export async function deleteMatchResult(id) {
  const res = await execute('DELETE FROM match_results WHERE id = ?', [id]);
  return res.changes > 0;
}

export async function setRankingAdjustment(userId, bonusPoints, reason = '') {
  const ts = new Date().toISOString();
  if (isMysql()) {
    await execute(
      `INSERT INTO ranking_adjustments (user_id, bonus_points, reason, updated_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         bonus_points = VALUES(bonus_points),
         reason = VALUES(reason),
         updated_at = VALUES(updated_at)`,
      [userId, Number(bonusPoints || 0), String(reason || '').trim(), ts]
    );
  } else {
    await execute(
      `INSERT INTO ranking_adjustments (user_id, bonus_points, reason, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         bonus_points = excluded.bonus_points,
         reason = excluded.reason,
         updated_at = excluded.updated_at`,
      [userId, Number(bonusPoints || 0), String(reason || '').trim(), ts]
    );
  }
}

export async function computeRankings(gameId = 'todos') {
  const users = await queryAll(
    "SELECT id, full_name, department, avatar_url, favorite_game FROM users WHERE status = 'active' AND role != 'admin'"
  );

  const matches =
    gameId && gameId !== 'todos'
      ? await queryAll(
          'SELECT * FROM match_results WHERE game_id = ? ORDER BY played_at ASC, created_at ASC',
          [gameId]
        )
      : await queryAll('SELECT * FROM match_results ORDER BY played_at ASC, created_at ASC');

  const adjustments = await queryAll(
    'SELECT user_id, bonus_points, reason FROM ranking_adjustments'
  );
  const adjMap = new Map(adjustments.map((a) => [a.user_id, a]));

  const byUser = new Map();
  for (const m of matches) {
    if (!byUser.has(m.user_id)) byUser.set(m.user_id, []);
    byUser.get(m.user_id).push(m);
  }

  const rows = [];
  for (const u of users) {
    const userMatches = byUser.get(u.id) || [];
    if (gameId !== 'todos' && userMatches.length === 0) continue;

    let wins = 0;
    let draws = 0;
    let losses = 0;
    let matchPoints = 0;
    const gamePoints = {};

    for (const m of userMatches) {
      if (m.outcome === 'vitoria') wins += 1;
      else if (m.outcome === 'empate') draws += 1;
      else losses += 1;
      const pts = Number(m.points ?? 0);
      matchPoints += pts;
      gamePoints[m.game_id] = (gamePoints[m.game_id] || 0) + pts;
    }

    const adj = gameId === 'todos' ? adjMap.get(u.id) : null;
    const bonusPoints = Number(adj?.bonus_points ?? 0);
    const totalPoints = matchPoints + bonusPoints;
    const played = userMatches.length;
    const winRate = played > 0 ? Math.round((wins / played) * 100) : 0;

    let bestGame = u.favorite_game || 'matraquilhos';
    let bestPts = -1;
    for (const [gId, pts] of Object.entries(gamePoints)) {
      if (pts > bestPts) {
        bestPts = pts;
        bestGame = gId;
      }
    }

    let streak = 0;
    for (let i = userMatches.length - 1; i >= 0; i -= 1) {
      if (userMatches[i].outcome === 'vitoria') streak += 1;
      else break;
    }

    const recentForm = userMatches.slice(-5).map((m) => m.outcome);

    rows.push({
      rank: 0,
      userId: u.id,
      fullName: u.full_name,
      department: u.department,
      avatarUrl: u.avatar_url || null,
      played,
      wins,
      draws,
      losses,
      matchPoints,
      bonusPoints,
      bonusReason: adj?.reason || '',
      points: totalPoints,
      winRate,
      bestGame,
      streak,
      recentForm,
    });
  }

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.winRate !== a.winRate) return b.winRate - a.winRate;
    return a.fullName.localeCompare(b.fullName, 'pt');
  });

  rows.forEach((row, index) => {
    row.rank = index + 1;
  });

  return rows;
}

export async function getUserDashboardData(user) {
  const [results, registrations, overallRankings] = await Promise.all([
    listMatchResults({ userId: user.id }),
    listUserRegistrations(user.id, user.fullName),
    computeRankings('todos'),
  ]);

  const myRankEntry = overallRankings.find((r) => r.userId === user.id) || {
    rank: overallRankings.length + 1,
    userId: user.id,
    fullName: user.fullName,
    department: user.department,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    points: 0,
    bonusPoints: 0,
    winRate: 0,
    bestGame: user.favoriteGame || 'matraquilhos',
    streak: 0,
    recentForm: [],
  };

  const chronological = [...results].sort((a, b) => a.playedAt.localeCompare(b.playedAt));
  let cumulative = 0;
  const progression = chronological.map((r, idx) => {
    cumulative += r.points;
    return {
      index: idx + 1,
      date: r.playedAt,
      label: r.playedAt.slice(5).split('-').reverse().join('/'),
      gameId: r.gameId,
      points: r.points,
      cumulativePoints: cumulative,
      outcome: r.outcome,
    };
  });

  const gameIds = ['matraquilhos', 'xadrez', 'damas', 'tenis-de-mesa'];
  const byModality = await Promise.all(
    gameIds.map(async (gId) => {
      const gMatches = results.filter((r) => r.gameId === gId);
      const wins = gMatches.filter((r) => r.outcome === 'vitoria').length;
      const draws = gMatches.filter((r) => r.outcome === 'empate').length;
      const losses = gMatches.filter((r) => r.outcome === 'derrota').length;
      const points = gMatches.reduce((acc, m) => acc + m.points, 0);
      const modRankings = await computeRankings(gId);
      const modRank = modRankings.find((r) => r.userId === user.id)?.rank || null;
      return {
        gameId: gId,
        played: gMatches.length,
        wins,
        draws,
        losses,
        points,
        winRate: gMatches.length > 0 ? Math.round((wins / gMatches.length) * 100) : 0,
        rank: modRank,
      };
    })
  );

  const leaderPoints = overallRankings[0]?.points ?? 0;
  const pointsToLeader = Math.max(0, leaderPoints - myRankEntry.points);

  return {
    user,
    summary: {
      rank: myRankEntry.rank,
      totalRanked: overallRankings.length,
      points: myRankEntry.points,
      bonusPoints: myRankEntry.bonusPoints,
      played: myRankEntry.played,
      wins: myRankEntry.wins,
      draws: myRankEntry.draws,
      losses: myRankEntry.losses,
      winRate: myRankEntry.winRate,
      streak: myRankEntry.streak,
      recentForm: myRankEntry.recentForm,
      pointsToLeader,
      activeRegistrations: registrations.length,
    },
    progression,
    byModality,
    results,
    registrations,
    leaderboard: overallRankings,
  };
}

// ==================== CONTACTS & OVERVIEW ====================
export async function createContactMessage({ name, email, subject = 'Contacto Geral', message }) {
  const id = `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const createdAt = new Date().toISOString();

  await execute(
    `INSERT INTO contact_messages (id, name, email, subject, message, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`,
    [id, name, email, subject, message, createdAt]
  );

  return { id, name, email, subject, message, isRead: false, createdAt };
}

export async function listContactMessages() {
  const rows = await queryAll(
    `SELECT id, name, email, subject, message, is_read as isRead, created_at as createdAt
     FROM contact_messages ORDER BY created_at DESC`
  );
  return rows.map((m) => ({ ...m, isRead: Boolean(m.isRead) }));
}

export async function updateContactRead(id, isRead) {
  const res = await execute('UPDATE contact_messages SET is_read = ? WHERE id = ?', [
    isRead ? 1 : 0,
    id,
  ]);
  return res.changes > 0;
}

export async function deleteContactMessage(id) {
  const res = await execute('DELETE FROM contact_messages WHERE id = ?', [id]);
  return res.changes > 0;
}

export async function getAdminOverview() {
  const [
    totalUsersRow,
    activeUsersRow,
    blockedUsersRow,
    totalRegsRow,
    totalResultsRow,
    unreadRow,
    deptRows,
    cms,
    recentLogs,
    topRankingsAll,
  ] = await Promise.all([
    queryOne('SELECT COUNT(*) as c FROM users'),
    queryOne("SELECT COUNT(*) as c FROM users WHERE status = 'active'"),
    queryOne("SELECT COUNT(*) as c FROM users WHERE status = 'blocked'"),
    queryOne('SELECT COUNT(*) as c FROM registrations'),
    queryOne('SELECT COUNT(*) as c FROM match_results'),
    queryOne('SELECT COUNT(*) as c FROM contact_messages WHERE is_read = 0'),
    queryAll('SELECT department, COUNT(*) as count FROM users GROUP BY department ORDER BY count DESC'),
    getCmsConfig(),
    listAuditLogs(8),
    computeRankings('todos'),
  ]);

  const byModality = await Promise.all(
    cms.games.map(async (g) => {
      const regs = Number(
        (await queryOne('SELECT COUNT(*) as c FROM registrations WHERE game_id = ?', [g.id]))?.c ?? 0
      );
      const matches = Number(
        (await queryOne('SELECT COUNT(*) as c FROM match_results WHERE game_id = ?', [g.id]))?.c ?? 0
      );
      return {
        gameId: g.id,
        name: g.name,
        registrations: regs,
        maxSlots: g.maxSlots,
        matches,
      };
    })
  );

  return {
    kpis: {
      totalUsers: Number(totalUsersRow?.c ?? 0),
      activeUsers: Number(activeUsersRow?.c ?? 0),
      blockedUsers: Number(blockedUsersRow?.c ?? 0),
      totalRegistrations: Number(totalRegsRow?.c ?? 0),
      totalResults: Number(totalResultsRow?.c ?? 0),
      unreadMessages: Number(unreadRow?.c ?? 0),
    },
    byDepartment: deptRows.map((r) => ({ department: r.department, count: Number(r.count) })),
    byModality,
    recentLogs,
    topRankings: topRankingsAll.slice(0, 5),
  };
}

export async function getHealthStats() {
  const [regs, msgs, users, results] = await Promise.all([
    queryOne('SELECT COUNT(*) as total FROM registrations'),
    queryOne('SELECT COUNT(*) as total FROM contact_messages'),
    queryOne('SELECT COUNT(*) as total FROM users'),
    queryOne('SELECT COUNT(*) as total FROM match_results'),
  ]);

  return {
    status: 'ok',
    engine: getDriverName(),
    databasePath: getDatabaseDescriptor(),
    registrationsCount: Number(regs?.total ?? 0),
    messagesCount: Number(msgs?.total ?? 0),
    usersCount: Number(users?.total ?? 0),
    resultsCount: Number(results?.total ?? 0),
  };
}

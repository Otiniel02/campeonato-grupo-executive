-- =====================================================================
-- Schema MySQL / MariaDB — Campeonatos Internos Grupo Executive
-- Compatível com WebTuga cPanel (MySQL 8+ / MariaDB 10.4+)
-- Nota: O servidor Node.js também cria estas tabelas e os dados iniciais
--       automaticamente no primeiro arranque.
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS users (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash VARCHAR(191) NOT NULL PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL,
  expires_at VARCHAR(64) NOT NULL,
  created_at VARCHAR(64) NOT NULL,
  user_agent VARCHAR(255) NULL,
  INDEX idx_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS password_resets (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  user_id VARCHAR(191) NOT NULL,
  code VARCHAR(32) NOT NULL,
  expires_at VARCHAR(64) NOT NULL,
  used TINYINT(1) NOT NULL DEFAULT 0,
  created_at VARCHAR(64) NOT NULL,
  INDEX idx_resets_user (user_id),
  CONSTRAINT fk_resets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registrations (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS match_results (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ranking_adjustments (
  user_id VARCHAR(191) NOT NULL PRIMARY KEY,
  bonus_points INT NOT NULL DEFAULT 0,
  reason TEXT NULL,
  updated_at VARCHAR(64) NOT NULL,
  CONSTRAINT fk_adj_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(191) NOT NULL PRIMARY KEY,
  value_json LONGTEXT NOT NULL,
  updated_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  admin_id VARCHAR(191) NULL,
  admin_name VARCHAR(255) NOT NULL,
  action VARCHAR(128) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(191) NULL,
  summary TEXT NOT NULL,
  created_at VARCHAR(64) NOT NULL,
  INDEX idx_logs_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(191) NOT NULL,
  subject VARCHAR(255) NOT NULL DEFAULT 'Contacto Geral',
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

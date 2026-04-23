-- ============================================================
-- MIGRACIÓN: Agregar campo is_founder a users
-- ============================================================

-- Agregar columna is_founder para identificar socios fundadores
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_founder BOOLEAN DEFAULT FALSE;

-- Índice para consultas eficientes de conteo de fundadores
CREATE INDEX IF NOT EXISTS idx_users_is_founder ON users(is_founder) WHERE is_founder = TRUE;

-- Comentario descriptivo
COMMENT ON COLUMN users.is_founder IS 'Indica si el usuario es socio fundador (primeros 100 miembros)';

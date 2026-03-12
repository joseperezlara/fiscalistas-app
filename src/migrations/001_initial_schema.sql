-- ============================================================
-- FISCALISTAS.AI DATABASE SCHEMA
-- Target: Supabase PostgreSQL
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLA: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(50) DEFAULT 'Fiscalista',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================================
-- TABLA: user_settings
-- ============================================================
CREATE TABLE IF NOT EXISTS user_settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  push_enabled BOOLEAN DEFAULT TRUE,
  email_reminders BOOLEAN DEFAULT FALSE,
  dark_mode BOOLEAN DEFAULT FALSE,
  advance_days INTEGER DEFAULT 7,
  plan_type VARCHAR(20) DEFAULT 'basic', -- 'basic' or 'professional'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLA: tax_obligations
-- Catálogo de obligaciones fiscales del SAT
-- ============================================================
CREATE TABLE IF NOT EXISTS tax_obligations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  type VARCHAR(20) NOT NULL, -- ISR, IVA, IEPS, INFORMATIVA
  applies_to VARCHAR(10) NOT NULL, -- PF, PM, AMBOS
  legal_basis VARCHAR(200),
  recurrence VARCHAR(20) NOT NULL, -- monthly, quarterly, annual
  due_day INTEGER, -- Día del mes para obligaciones mensuales (ej: 17)
  due_date DATE, -- Fecha fija para obligaciones anuales (ej: 2026-03-31)
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para tax_obligations
CREATE INDEX IF NOT EXISTS idx_tax_obligations_type ON tax_obligations(type);
CREATE INDEX IF NOT EXISTS idx_tax_obligations_applies_to ON tax_obligations(applies_to);

-- ============================================================
-- TABLA: alerts
-- ============================================================
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  type VARCHAR(20) NOT NULL, -- urgent, info, success
  obligation_id UUID REFERENCES tax_obligations(id),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para alerts
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_is_read ON alerts(is_read);
CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(type);

-- ============================================================
-- TABLA: chat_conversations
-- Historial de conversaciones con IA
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para chat_conversations
CREATE INDEX IF NOT EXISTS idx_chat_conversations_user_id ON chat_conversations(user_id);

-- ============================================================
-- TABLA: chat_messages
-- Mensajes individuales en conversaciones
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL, -- 'user' or 'assistant'
  content TEXT NOT NULL,
  tokens_used INTEGER, -- Para tracking de costo de OpenAI
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para chat_messages
CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation_id ON chat_messages(conversation_id);

-- ============================================================
-- TABLA: reminders
-- Recordatorios programados por el usuario
-- ============================================================
CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  obligation_id UUID NOT NULL REFERENCES tax_obligations(id),
  remind_at TIMESTAMPTZ NOT NULL,
  is_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para reminders
CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_remind_at ON reminders(remind_at);
CREATE INDEX IF NOT EXISTS idx_reminders_is_sent ON reminders(is_sent);

-- ============================================================
-- TABLA: subscriptions
-- Registro de suscripciones y planes
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(20) NOT NULL, -- 'basic' or 'professional'
  status VARCHAR(20) NOT NULL, -- 'active', 'expired', 'cancelled'
  price DECIMAL(10, 2),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

-- ============================================================
-- TABLA: user_devices
-- Registro de dispositivos FCM para push notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS user_devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fcm_token VARCHAR(255) NOT NULL,
  platform VARCHAR(20) NOT NULL, -- 'ios' or 'android'
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para user_devices
CREATE INDEX IF NOT EXISTS idx_user_devices_user_id ON user_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_user_devices_fcm_token ON user_devices(fcm_token);

-- ============================================================
-- TABLA: audit_log
-- Registro de auditoría para cambios importantes
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID,
  changes JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para audit_log
CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity_id ON audit_log(entity_id);

-- ============================================================
-- TABLA: isr_calculations
-- Historial de cálculos ISR realizados
-- ============================================================
CREATE TABLE IF NOT EXISTS isr_calculations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ingreso_mensual DECIMAL(12, 2) NOT NULL,
  isr_neto DECIMAL(12, 2) NOT NULL,
  tasa_efectiva DECIMAL(5, 2),
  calculation_data JSONB, -- Almacena el desglose completo
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para isr_calculations
CREATE INDEX IF NOT EXISTS idx_isr_calculations_user_id ON isr_calculations(user_id);

-- ============================================================
-- TRIGGERS para actualizar updated_at automáticamente
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a todas las tablas que tienen updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_settings_updated_at BEFORE UPDATE ON user_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_alerts_updated_at BEFORE UPDATE ON alerts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reminders_updated_at BEFORE UPDATE ON reminders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_devices_updated_at BEFORE UPDATE ON user_devices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_conversations_updated_at BEFORE UPDATE ON chat_conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tax_obligations_updated_at BEFORE UPDATE ON tax_obligations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- DATOS INICIALES: Tax Obligations 2026
-- ============================================================
INSERT INTO tax_obligations (name, description, type, applies_to, legal_basis, recurrence, due_day)
VALUES
  (
    'Declaración mensual ISR - Personas Físicas',
    'Declaración y pago de ISR para personas físicas con actividad empresarial o profesional',
    'ISR',
    'PF',
    'Art. 81 LISR, Art. 32 CFF',
    'monthly',
    17
  ),
  (
    'Declaración mensual IVA',
    'Pago provisional del IVA correspondiente al mes anterior',
    'IVA',
    'AMBOS',
    'Art. 28 LIVA, Art. 32 CFF',
    'monthly',
    17
  ),
  (
    'Informativa de Pagos e ISR Retenido',
    'Envío de información de pagos realizados e ISR retenido a terceros',
    'INFORMATIVA',
    'AMBOS',
    'Art. 86 LISR',
    'monthly',
    17
  )
ON CONFLICT DO NOTHING;

-- ============================================================
-- COMENTARIOS (Para documentación en Supabase)
-- ============================================================
COMMENT ON TABLE users IS 'Almacena información de usuarios registrados en la plataforma';
COMMENT ON TABLE user_settings IS 'Configuración personalizada de preferencias de cada usuario';
COMMENT ON TABLE tax_obligations IS 'Catálogo de obligaciones fiscales del SAT 2026';
COMMENT ON TABLE alerts IS 'Alertas generadas por el sistema para vencimientos y cambios legislativos';
COMMENT ON TABLE chat_conversations IS 'Historial de conversaciones del usuario con el asistente fiscal IA';
COMMENT ON TABLE chat_messages IS 'Mensajes individuales dentro de conversaciones';
COMMENT ON TABLE reminders IS 'Recordatorios programados por el usuario para obligaciones específicas';
COMMENT ON TABLE subscriptions IS 'Información de suscripción y plan del usuario (basic/professional)';
COMMENT ON TABLE user_devices IS 'Tokens FCM de dispositivos para envío de push notifications';
COMMENT ON TABLE audit_log IS 'Registro de auditoría de cambios importantes en el sistema';
COMMENT ON TABLE isr_calculations IS 'Historial de cálculos ISR realizados por los usuarios';

# Fiscalistas.ai Backend

Backend NestJS + Supabase PostgreSQL para la aplicación móvil Fiscalistas.ai - Asistente Fiscal Inteligente con IA.

## 🚀 Setup Rápido

### Prerequisitos
- Node.js 18+
- npm o yarn
- Cuenta en Supabase (https://supabase.com)

### 1. Clonar y instalar

```bash
git clone https://github.com/joseperezlara/fiscalistas-backend.git
cd fiscalistas-backend
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` con tus credenciales:

```env
# Backend
NODE_ENV=development
PORT=3000

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRATION=7d

# OpenAI
OPENAI_API_KEY=sk-your-key
```

### 3. Setup de Base de Datos

#### Opción A: Supabase (Recomendado)

1. Crear proyecto en https://supabase.com
2. En el dashboard, ir a SQL Editor
3. Copiar contenido de `src/migrations/001_initial_schema.sql`
4. Ejecutar en Supabase

#### Opción B: PostgreSQL Local

```bash
psql -U postgres -d fiscalistas_db < src/migrations/001_initial_schema.sql
```

### 4. Ejecutar

**Desarrollo (con hot reload):**
```bash
npm run dev
```

**Producción:**
```bash
npm run build
npm start
```

Servidor corriendo en `http://localhost:3000`

## 📡 Endpoints

### Auth
- `POST /auth/register` - Registrar nuevo usuario
- `POST /auth/login` - Iniciar sesión
- `POST /auth/forgot-password` - Recuperar contraseña

### Chat
- `POST /chat/message` - Enviar mensaje a IA
- `GET /chat/history` - Obtener historial

### Calendar
- `GET /calendar/:year/:month` - Obligaciones del mes
- `POST /calendar/reminder` - Programar recordatorio

### Alerts
- `GET /alerts?type=urgent|info|all` - Obtener alertas
- `PATCH /alerts/:id/read` - Marcar como leída

### Users
- `GET /users/profile` - Perfil del usuario
- `PATCH /users/settings` - Actualizar configuración

## 🏗️ Estructura del Proyecto

```
src/
├── modules/
│   ├── auth/          # Autenticación (JWT + Supabase Auth)
│   ├── chat/          # Asistente fiscal IA (OpenAI)
│   ├── calendar/      # Calendario fiscal
│   ├── alerts/        # Sistema de alertas
│   └── users/         # Perfil y configuración
├── config/            # Configuración (Supabase, JWT, OpenAI)
├── common/
│   ├── constants/     # Constantes fiscales 2026
│   └── utils/         # Utilidades (cálculo ISR, etc)
├── migrations/        # Migraciones SQL
├── main.ts            # Punto de entrada
└── app.module.ts      # Módulo principal
```

## 🛠️ Stack Tecnológico

- **Framework:** NestJS 11
- **Base de Datos:** PostgreSQL (Supabase)
- **Auth:** JWT + Passport
- **IA:** OpenAI API (GPT-4)
- **Validación:** class-validator
- **Seguridad:** bcrypt, dotenv
- **Cliente HTTP:** Axios

## 🔐 Seguridad

- Contraseñas hasheadas con bcrypt
- JWT para autenticación stateless
- CORS configurado
- Validación de entrada con class-validator
- Variables sensibles en `.env` (nunca en el repo)

## 📝 Base de Datos

### Tablas principales
- `users` - Usuarios registrados
- `user_settings` - Preferencias
- `tax_obligations` - Catálogo de obligaciones del SAT
- `alerts` - Notificaciones del sistema
- `chat_conversations` - Historial de chat con IA
- `chat_messages` - Mensajes individuales
- `reminders` - Recordatorios programados
- `subscriptions` - Planes y suscripciones
- `user_devices` - Tokens FCM para push notifications

Ver `src/migrations/001_initial_schema.sql` para el schema completo.

## 🚀 Deployment

### Railway (Recomendado)

```bash
npm install -g railway
railway login
railway link
railway up
```

### Hostinger VPS

```bash
# SSH al servidor
ssh user@your-ip

# Clonar repo
git clone https://github.com/joseperezlara/fiscalistas-backend.git
cd fiscalistas-backend

# Instalar dependencias
npm install

# Build
npm run build

# Usar PM2 para persistencia
npm install -g pm2
pm2 start "npm start" --name fiscalistas-backend
pm2 save
```

## 🧪 Testing

```bash
npm test              # Tests unitarios
npm run test:watch    # Watch mode
```

## 📚 API Documentation

Swagger docs disponibles en `/api/docs` (próximamente)

## 📞 Support

Para preguntas o issues, contactar a: jose.perez@consultax.mx

## 📄 Licencia

MIT © 2026 Fiscalistas.ai

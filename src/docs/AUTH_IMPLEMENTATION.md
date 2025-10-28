# Implementación de Autenticación

## Estado Actual: MOCK (Estático)

### Usuarios de Prueba

| Email | Password | Rol | Descripción |
|-------|----------|-----|-------------|
| admin@centro.com | admin123 | ADMIN | Administrador del sistema |
| doctor@centro.com | doctor123 | DOCTOR | Doctor |
| enfermero@centro.com | enfermero123 | ENFERMERO | Enfermero/a |

### Flujo Actual (Mock)

1. Usuario ingresa credenciales en `/login`
2. `authService.login()` valida contra array estático de usuarios
3. Genera tokens mock y guarda en localStorage
4. AuthContext actualiza estado global
5. Usuario es redirigido al dashboard

### Tokens Generados
```typescript
accessToken: "mock-access-token-{userId}-{timestamp}"
refreshToken: "mock-refresh-token-{userId}-{timestamp}"
```

## Migración a Backend Real

### Paso 1: Backend - Crear módulo de Users
```bash
cd backend-hospital-buffoni
nest g module modules/users
nest g service modules/users
nest g controller modules/users
```

### Paso 2: Backend - Crear módulo de Auth
```bash
nest g module modules/auth
nest g service modules/auth
nest g controller modules/auth
```

### Paso 3: Backend - Instalar dependencias
```bash
npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
npm install -D @types/passport-jwt @types/bcrypt
```

### Paso 4: Backend - Configurar Prisma Schema

Añadir a `prisma/schema.prisma`:
```prisma
enum Role {
  ADMIN
  DOCTOR
  ENFERMERO
  RECEPCIONISTA
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  nombres   String
  apellidos String
  role      Role     @default(DOCTOR)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  refreshTokens RefreshToken[]
  
  @@map("users")
}

model RefreshToken {
  id        String   @id @default(uuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  expiresAt DateTime
  createdAt DateTime @default(now())
  
  @@map("refresh_tokens")
}
```

### Paso 5: Frontend - Descomentar código real

En `authService.ts`, descomentar el método real de login:
```typescript
async login(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
  const { accessToken, refreshToken, user } = response.data;
  
  this.setTokens(accessToken, refreshToken);
  this.setUser(user);
  
  return response.data;
}
```

Y comentar/eliminar el método mock.

### Endpoints a Implementar
```
POST   /api/auth/register          - Registrar nuevo usuario
POST   /api/auth/login            - Login
POST   /api/auth/refresh          - Renovar access token
POST   /api/auth/logout           - Logout (invalidar refresh token)
GET    /api/auth/me               - Obtener usuario actual
POST   /api/auth/change-password  - Cambiar contraseña
POST   /api/auth/forgot-password  - Recuperar contraseña
POST   /api/auth/reset-password   - Resetear contraseña
```

## Roles y Permisos (Futuro)

### Roles Planificados

- **ADMIN**: Acceso total
- **DOCTOR**: Gestión completa de pacientes
- **ENFERMERO**: Lectura y actualización de datos clínicos
- **RECEPCIONISTA**: Registro de pacientes y citas

### Guards a Implementar
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'DOCTOR')
@Get('pacientes')
async findAll() { ... }
```

## Seguridad

### Almacenamiento de Passwords

- ✅ Usar bcrypt con salt rounds >= 10
- ✅ Nunca guardar passwords en texto plano
- ✅ Validar complejidad de contraseñas

### Tokens JWT

- ✅ Access Token: 15 minutos
- ✅ Refresh Token: 7 días
- ✅ Firmar con secret fuerte (variable de entorno)
- ✅ Incluir claims mínimos necesarios

### Protección XSS

- ✅ Sanitizar todos los inputs
- ✅ Usar Content Security Policy
- ✅ httpOnly cookies para refresh tokens (alternativa)

## Checklist de Migración

### Backend
- [ ] Crear modelo de User en Prisma
- [ ] Crear modelo de RefreshToken en Prisma
- [ ] Ejecutar migración de BD
- [ ] Implementar AuthService
- [ ] Implementar JWT Strategy
- [ ] Crear Guards (JwtAuthGuard, RolesGuard)
- [ ] Crear endpoints de auth
- [ ] Hashear passwords con bcrypt
- [ ] Implementar refresh token logic
- [ ] Proteger endpoints existentes con guards
- [ ] Crear usuarios de prueba (seed)
- [ ] Documentar endpoints en Swagger

### Frontend
- [ ] Descomentar código real en authService
- [ ] Comentar/eliminar código mock
- [ ] Actualizar axios interceptors si es necesario
- [ ] Probar flujo completo de login
- [ ] Probar flujo de refresh token
- [ ] Probar logout
- [ ] Implementar recuperación de contraseña
- [ ] Añadir página de cambio de contraseña
- [ ] Probar roles y permisos

## Notas

- Los tokens mock son solo para desarrollo
- NO usar en producción
- Cambiar JWT_SECRET en producción
- Implementar rate limiting en endpoints de auth
- Considerar 2FA para administradores
```

---

## 🎉 RESUMEN FINAL

### ✅ LO QUE HEMOS IMPLEMENTADO

**Autenticación Estática (Mock):**
- ✅ Sistema de login funcional
- ✅ 3 usuarios de prueba (Admin, Doctor, Enfermero)
- ✅ AuthContext con React Context API
- ✅ ProtectedRoute para rutas privadas
- ✅ PublicRoute para rutas públicas (login)
- ✅ Tokens mock en localStorage
- ✅ Axios interceptors para JWT (preparados)
- ✅ UI de login profesional
- ✅ Logout funcional
- ✅ Información de usuario en header/sidebar
- ✅ Redirección inteligente después del login

**Bases para JWT Real:**
- ✅ Estructura de carpetas correcta
- ✅ authService con métodos comentados para backend real
- ✅ Interceptors configurados para refresh tokens
- ✅ Tipos TypeScript para auth
- ✅ Documentación de migración

### 📊 FLUJO COMPLETO ACTUAL
```
1. Usuario va a cualquier ruta → Redirige a /login
2. Usuario ingresa credenciales → Valida contra mock
3. Si es correcto → Genera tokens y guarda en localStorage
4. AuthContext actualiza estado → isAuthenticated = true
5. Usuario redirigido al dashboard o ruta original
6. Cada petición incluye token en header (preparado para backend)
7. Usuario hace logout → Limpia localStorage y redirige a login
```

### 🔄 PRÓXIMOS PASOS (Cuando implementes backend real)

1. Crear modelo de User en Prisma
2. Crear módulo de Auth en NestJS
3. Descomentar código real en `authService.ts`
4. Probar integración
5. Implementar refresh tokens
6. Añadir roles y permisos

---

## 🧪 PRUEBA FINAL

**Realiza estas pruebas:**

1. ✅ Ir a `http://localhost:5173` → Te redirige a login
2. ✅ Intentar ir a `/pacientes` sin login → Redirige a login
3. ✅ Hacer login con `admin@centro.com` / `admin123`
4. ✅ Ver toast de bienvenida
5. ✅ Ver nombre y rol en header
6. ✅ Navegar a pacientes y ver la tabla
7. ✅ Crear un paciente nuevo
8. ✅ Cerrar sesión
9. ✅ Intentar volver a `/pacientes` → Redirige a login
10. ✅ Hacer login de nuevo y volver a donde estabas

---

## 📝 CREDENCIALES DE PRUEBA
```
Admin:
📧 admin@centro.com
🔑 admin123

Doctor:
📧 doctor@centro.com
🔑 doctor123

Enfermero:
📧 enfermero@centro.com
🔑 enfermero123
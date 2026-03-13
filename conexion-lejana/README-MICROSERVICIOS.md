# NoiTa - Arquitectura de Microservicios

## Estructura

```
conexion-lejana/
├── client/                 # Frontend React (sin cambios)
├── api-gateway/            # Gateway que enruta a los servicios
├── services/
│   ├── auth-service/       # Puerto 4001 - Usuarios, JWT, login, register
│   ├── couple-service/     # Puerto 4002 - Parejas, tareas, metas, sorpresas, insignias
│   ├── social-service/     # Puerto 4003 - Posts, feed, likes, comentarios
│   ├── chat-service/       # Puerto 4004 - WebSocket chat en tiempo real
│   └── notification-service/ # Puerto 4005 - Notificaciones, Redis Pub/Sub
├── docker-compose.yml
└── README-MICROSERVICIOS.md
```

## Ejecución local (sin Docker)

### 1. MongoDB
Necesitas MongoDB corriendo. Cada servicio usa una base distinta:
- auth-db (puerto 27017)
- couple-db, social-db, chat-db, notification-db

Para desarrollo rápido, puedes usar una sola instancia de MongoDB con múltiples bases:
- auth-db, couple-db, social-db, chat-db, notification-db

### 2. Redis (opcional para notificaciones)
```bash
# Si tienes Redis instalado
redis-server
```

### 3. Instalar dependencias
```bash
cd services/auth-service && npm install
cd ../couple-service && npm install
cd ../social-service && npm install
cd ../chat-service && npm install
cd ../notification-service && npm install
cd ../../api-gateway && npm install
```

### 4. Iniciar servicios (en terminales separadas)
```bash
# Terminal 1
cd services/auth-service && npm run dev

# Terminal 2
cd services/couple-service && npm run dev

# Terminal 3
cd services/social-service && npm run dev

# Terminal 4
cd services/chat-service && npm run dev

# Terminal 5
cd services/notification-service && npm run dev

# Terminal 6
cd api-gateway && npm run dev
```

### 5. Frontend
```bash
cd client && npm run dev
```

El frontend usa proxy a localhost:5000 (API Gateway).

### 6. Seed inicial
```bash
# Crear usuarios y badges
node scripts/seed-microservices.js
```

## Ejecución con Docker

```bash
docker-compose up --build
```

- API Gateway: http://localhost:5000
- Frontend: cd client && npm run dev (puerto 3000)

## Endpoints por servicio

| Servicio | Puerto | Rutas |
|----------|--------|-------|
| Auth | 4001 | /auth/register, /auth/login, /auth/profile |
| Couple | 4002 | /couples/*, /tasks/*, /goals/*, /surprises/*, /statistics, /badges, /users/search |
| Social | 4003 | /posts/public, /posts/* |
| Chat | 4004 | WebSocket |
| Notification | 4005 | /notifications/* |

El API Gateway en 5000 expone todo bajo /api/*

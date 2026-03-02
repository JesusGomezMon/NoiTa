# Conexión Lejana

Aplicación para parejas en relaciones a distancia. Gestión de tareas, metas, mensajes sorpresa, feed y estadísticas.

## Stack Tecnológico

- **Frontend**: React (Vite), React Router, Axios, Context API, Recharts
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, Bcrypt

## Estructura

```
conexion-lejana/
├── client/     # Frontend React
├── server/     # Backend Express
└── README.md
```

## Instalación

### Backend
```bash
cd server
npm install
# Crear .env con MONGODB_URI, JWT_SECRET
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

## Variables de entorno (server/.env)

```
MONGODB_URI=mongodb://localhost:27017/conexion-lejana
JWT_SECRET=tu-clave-secreta-jwt
```

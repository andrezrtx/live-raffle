# Live Raffle

Sorteo en vivo en tiempo real. Los participantes entran a la página y se unen automáticamente; tú, como admin, inicias, pausas, sorteas y reinicias desde `/admin`. Todos ven la animación del ganador al mismo tiempo (WebSocket).

- **Público:** `/` — se unen solos mientras el sorteo está "En vivo".
- **Admin:** `/admin` — protegido con contraseña (`ADMIN_PASSWORD`).

Stack: React + Vite + Tailwind, Express 5, WebSocket (`ws`), PostgreSQL (Drizzle ORM).

## Correr en local

```bash
cp .env.example .env      # y edita DATABASE_URL y ADMIN_PASSWORD
npm install
npm run db:push           # crea las tablas
export $(grep -v '^#' .env | xargs) && npm run dev
```

## Publicarlo (Render, gratis)

GitHub solo guarda el código; para que la gente entre necesitas un servidor. Este repo incluye `render.yaml`:

1. En [render.com](https://render.com) → **New → Blueprint** y elige este repositorio.
2. Cuando lo pida, escribe tu `ADMIN_PASSWORD`.
3. Al terminar el deploy tendrás una URL tipo `https://live-raffle.onrender.com`. Comparte la raíz con la gente y entra tú a `/admin`.

Notas del plan gratis: el servicio se duerme tras un rato sin visitas (abre la página unos minutos antes del sorteo) y la base de datos gratuita de Render caduca a los 30 días.

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión a Postgres |
| `ADMIN_PASSWORD` | Contraseña del panel `/admin`. Sin ella, las acciones de admin responden 503 |
| `PORT` | Puerto (por defecto 5000) |

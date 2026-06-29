#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# 1. Libera le porte se già occupate
for port in 3333 4200; do
  pids=$(lsof -ti:$port 2>/dev/null) || true
  if [ -n "$pids" ]; then
    echo "▶ Porto $port occupato (PID $pids), lo libero..."
    echo "$pids" | xargs kill -9 2>/dev/null || true
  fi
done

# 2. Docker attivo?
if ! docker info >/dev/null 2>&1; then
  echo "❌ Docker non è in esecuzione. Avvia Docker Desktop e riprova." >&2
  exit 1
fi

# 3. PostgreSQL: avvia e attendi che sia 'healthy'
echo "▶ Avvio PostgreSQL (Docker)..."
docker compose up -d --wait db

# 4. Dipendenze: reinstallazione pulita
echo "▶ Reinstallo le dipendenze (npm ci)..."
npm ci || { echo "⚠ npm ci fallito, provo con npm install..."; npm install; }

# 5. Reset daemon Nx (evita blocchi da sessioni precedenti)
echo "▶ Reset Nx..."
npx nx reset

# 6. Seed utenti iniziali (idempotente: salta se già esistono)
echo "▶ Seed utenti iniziali..."
node << 'EOF'
require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcrypt');

const client = new Client({
  host:     process.env.PG_HOST     || 'localhost',
  port:     parseInt(process.env.PG_PORT || '5432'),
  user:     process.env.PG_USER     || 'postgres',
  password: process.env.PG_PASSWORD || 'postgres',
  database: process.env.PG_DATABASE || 'app',
});

const USERS = [
  { name: 'User',  email: 'user@test.com',  role: 'USER' },
  { name: 'Admin', email: 'admin@test.com', role: 'ADMIN' },
];

async function seed() {
  await client.connect();

  // Crea enum e tabella se non esistono ancora (TypeORM le sincronizzerà all'avvio dell'API)
  await client.query(`
    DO $$ BEGIN
      CREATE TYPE users_role_enum AS ENUM ('USER', 'ADMIN');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      name          VARCHAR(255) NOT NULL,
      email         VARCHAR(320) NOT NULL UNIQUE,
      "passwordHash" VARCHAR      NOT NULL,
      role          users_role_enum NOT NULL DEFAULT 'USER'
    );
  `);

  for (const u of USERS) {
    const exists = await client.query('SELECT id FROM users WHERE email = $1', [u.email]);
    if (exists.rows.length > 0) {
      console.log('⏭  ' + u.email + ' già presente, salto');
      continue;
    }
    const hash = await bcrypt.hash(u.email, 10);
    await client.query(
      'INSERT INTO users (name, email, "passwordHash", role) VALUES ($1, $2, $3, $4)',
      [u.name, u.email, hash, u.role]
    );
    console.log('✅ Creato ' + u.role + ': ' + u.email + '  (password = "' + u.email + '")');
  }

  await client.end();
}

seed().catch(err => { console.error('❌ Seed fallito:', err.message); process.exit(1); });
EOF

# 7. API (3333) + UI (4200) in parallelo, in foreground
echo "▶ Avvio API e UI (Ctrl+C per fermare tutto)..."
npx nx run-many -t serve -p api ui

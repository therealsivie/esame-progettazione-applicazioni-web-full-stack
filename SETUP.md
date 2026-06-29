# Setup del progetto

Monorepo **Nx 22.5** con backend NestJS 11 e frontend React 19 + Vite.  
Il database PostgreSQL viene gestito tramite Docker.

## Prerequisiti

- **Node.js** 20+
- **npm** 10+
- **Docker Desktop** installato e **in esecuzione**

## Avvio rapido

```bash
./start.sh
```

oppure, equivalente:

```bash
npm run setup
```

Lo script esegue in ordine:

1. Libera le porte 3333 e 4200 se già occupate
2. Verifica che Docker Desktop sia attivo
3. Avvia il container PostgreSQL e aspetta che sia pronto ad accettare connessioni
4. Reinstalla le dipendenze da zero (`npm ci`)
5. Resetta il daemon Nx (`nx reset`) per evitare blocchi da sessioni precedenti
6. Esegue il seed degli utenti iniziali
7. Avvia API e UI in parallelo

**Fermarlo:** `Ctrl+C` ferma API e UI. Il container DB resta in esecuzione in background.

---

## URL disponibili a runtime

| Servizio | URL |
|---|---|
| API (NestJS) | http://localhost:3333/api |
| Swagger UI | http://localhost:3333/api/docs |
| Frontend (React) | http://localhost:4200 |
| PostgreSQL | localhost:5432 |

---

## Comandi disponibili

### Avvio

| Comando | Descrizione |
|---|---|
| `npm run setup` | Setup completo: DB + install + API + UI |
| `npm run dev` | Avvia solo API + UI (senza reinstallare dipendenze e senza gestire Docker) |
| `npm run start:api` | Avvia solo l'API NestJS |
| `npm run start:ui` | Avvia solo il frontend React |

### Database

| Comando | Descrizione |
|---|---|
| `npm run db:up` | Avvia il container PostgreSQL (attende healthcheck) |
| `npm run db:down` | Ferma il container (i dati nel volume sono preservati) |
| `npm run db:reset` | Distrugge il volume e riparte con DB vuoto |

---

## Configurazione

Tutte le variabili d'ambiente sono nel file `.env` alla radice.

```
PORT=3333                          # porta dell'API
PG_HOST=127.0.0.1
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=...
PG_DATABASE=db-esame-progettazione-applicazioni-web-full-stack
SECRET_KEY=...                     # chiave JWT
```

Il `docker-compose.yml` legge automaticamente questo file: non c'è bisogno di duplicare le credenziali.

---

## Schema del database

Lo schema viene creato **automaticamente** da TypeORM all'avvio dell'API (`synchronize: true`).  
Non esistono migration: le tabelle vengono generate dalle entità NestJS al primo avvio.

Tabelle create:

- `users` — utenti con ruolo (USER / ADMIN)
- `books` — libri (ManyToMany con authors, ManyToOne con categories)
- `authors` — autori (OneToOne con addresses)
- `categories` — categorie dei libri
- `addresses` — indirizzi degli autori

### Utenti seed

Lo script di avvio crea automaticamente due utenti. La password di ciascuno è uguale alla propria email.

| Ruolo | Email | Password |
|---|---|---|
| USER | `user@test.com` | `user@test.com` |
| ADMIN | `admin@test.com` | `admin@test.com` |

Il seed è **idempotente**: se gli utenti esistono già vengono saltati, non duplicati.

---

## Gestione dei dati

I dati nel DB sono **persistenti** tra i riavvii grazie al volume Docker `pgdata`.

Per azzerare completamente il database:

```bash
npm run db:reset
```

Per ispezionare il DB via psql:

```bash
docker compose exec db psql -U postgres -d db-esame-progettazione-applicazioni-web-full-stack
```

---

## Struttura del progetto

```
apps/
  api/          # backend NestJS (porta 3333)
  ui/           # frontend React + Vite (porta 4200)
libs/
  database/     # DatabaseModule TypeORM (config connessione)
  server/
    auth/       # autenticazione JWT + Passport
    books/      # entità e logica Books, Authors, Categories
    security/   # guard e decoratori JWT
    users/      # entità e servizio Users
```

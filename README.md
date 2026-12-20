# Esame – Progettazione di Applicazioni Web Full Stack

---

## Documentazione (`docs/`)

La cartella `docs/img/` contiene i diagrammi **WebML** realizzati con draw.io:

- **`webml-utenti.drawio`** – sorgente editabile del diagramma (formato XML draw.io)
- **`webml-utenti.drawio.svg`** – esportazione SVG del diagramma, leggibile direttamente nel browser

---

## Avvio (`start.sh`)

Ho creato lo script `start.sh` per automatizzare l'avvio dell'ambiente di sviluppo ed evitare di eseguire manualmente ogni passo. Basta un unico comando:

```bash
./start.sh
```

Lo script esegue in sequenza:

1. **Libera le porte 3333 e 4200** se già occupate da processi precedenti
2. **Verifica che Docker sia in esecuzione**, altrimenti esce con errore
3. **Avvia il container PostgreSQL** e attende che sia pronto (`healthy`)
4. **Installa le dipendenze npm** (`npm ci`)
5. **Resetta la cache di Nx** per evitare blocchi da sessioni precedenti
6. **Esegue il seed del database** – crea la tabella `users` e inserisce due utenti di test se non esistono già:

   | Email          | Ruolo | Password       |
   | -------------- | ----- | -------------- |
   | user@test.com  | USER  | user@test.com  |
   | admin@test.com | ADMIN | admin@test.com |

7. **Avvia API e UI in parallelo** – NestJS su `localhost:3333` e Angular su `localhost:4200`; `Ctrl+C` li ferma entrambi

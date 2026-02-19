# Deutscher News-Aggregator (Next.js 16)

Moderne, unabhängige News-Aggregator-Website mit **Next.js 16 App Router**, **TypeScript**, **Tailwind**, **shadcn/ui**, **Prisma** und **SQLite**.

## Features

- Aggregation deutschsprachiger News aus seriösen RSS/Atom-Quellen
- Zusätzliche internationale Seite (`/international`) mit englischsprachigen Quellen
- Speicherung von **Metadaten** statt Volltexten
- Optionale Kommentar-Links pro Artikel (Feed-`comments` oder Template-Ableitung)
- Robuste URL-Normalisierung (Tracking-Parameter entfernen, kanonisieren)
- Dedupe über `url` + `guidOrHash`
- Kategorie-Heuristik (Politik, Wirtschaft, Sport, Tech, Entertainment, Regional)
- Startseite mit Top Stories + Latest, Suche, Filter, Pagination
- Internationale News-Seite mit eigener Filterung nach englischen Quellen
- Quellen-Seite + Kategorien-Seiten
- Dark Mode, responsive UI, Skeleton Loading
- Admin-Bereich (ENV-geschützt) zum Verwalten der Sources
- Ingestion lokal (`npm run ingest`) und per geschütztem API-Endpoint (`POST /api/ingest`)
- Vitest-Tests für Normalisierung, Dedupe und Kategorie-Mapping

## Rechtlicher Hinweis

- Kein Scraping kompletter Artikeltexte
- Keine Umgehung von Paywalls
- Datenbasis: RSS/Atom bzw. offizielle Feed-Metadaten
- Gespeichert werden nur Metadaten + Links zur Originalquelle
- Fulltext wird nicht angezeigt

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Prisma + SQLite
- Zod (ENV-Validierung)
- Vitest

## Setup

1. Dependencies installieren:

```bash
npm install
```

2. ENV-Datei anlegen:

```bash
cp .env.example .env
```

3. Prisma Migration ausführen:

```bash
npx prisma migrate dev --name init
```

4. Seed starten:

```bash
npm run seed
```

5. Lokale Ingestion ausführen:

```bash
npm run ingest
```

6. Dev-Server starten:

```bash
npm run dev
```

## ENV Variablen

Siehe `.env.example`.

- `DATABASE_URL`: SQLite-URL, z. B. `file:./dev.db`
- `INGEST_TOKEN`: Token für `POST /api/ingest`
- `ADMIN_PASSWORD`: Passwort für `/admin`
- `INGEST_USER_AGENT`: User-Agent für Feed-Abrufe
- `NEXT_PUBLIC_APP_NAME`: Anzeigename der App

## Wichtige Commands

- `npm run dev` - Development
- `npm run build` - Production build
- `npm run lint` - ESLint
- `npm run test` - Vitest
- `npm run seed` - Seed der Quellen
- `npm run ingest` - Ingest aller aktivierten Quellen

## Cron / Scheduling

### API Endpoint

- `POST /api/ingest`
- Auth: `Authorization: Bearer <INGEST_TOKEN>`
- Optionales JSON-Body:

```json
{
  "force": false,
  "sourceId": "optional-source-id"
}
```

### Vercel Cron (Beispiel)

`vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/ingest",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

Wichtig: Bei externem Trigger den Bearer-Token mitsenden.

### Server Cron (Beispiel)

```bash
*/15 * * * * curl -X POST https://your-domain.tld/api/ingest -H "Authorization: Bearer $INGEST_TOKEN"
```

## Projektstruktur

```text
src/
  app/
  components/
  lib/
  server/
prisma/
scripts/
tests/
```

## Seed-Quellen

Der Seed enthält über 20 seriöse Quellen:

- Deutschsprachig: u. a. Tagesschau, ZDF, SPIEGEL, ZEIT, SZ, FAZ, Handelsblatt, heise, t3n, Golem, MDR, Tagesspiegel, n-tv, ORF, NZZ, stern, kicker
- Englisch/international: BBC World, NYT, The Guardian World, DW English, Al Jazeera English, Sky News World, NPR News

## Hinweise zur Datenhaltung

SQLite unterstützt keine nativen String-Arrays. Deshalb werden `categories` und `tags` als JSON-Arrays gespeichert.

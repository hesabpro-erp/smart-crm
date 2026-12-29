# Smart CRM

Sales pipeline platform for a company's own sales team: companies, contacts, deals,
tasks, leads and reports, in Arabic and English. Server-rendered Node (no build step)
on a SQLite database.

## Run

```bash
npm start          # http://localhost:3000, seeds the demo database on first boot
PORT=8080 npm start
```

Node 22+ (uses `node:sqlite`). `CRM_DB` overrides the database path.

## Roles and demo accounts

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| Administrator | admin@smartcrm.app | admin1234 | `/app` |
| Sales rep | staff@smartcrm.app | staff1234 | `/m/sales` |
| Sales manager | merchant@smartcrm.app | merchant1234 | `/app` |

Admins created from **Team & access** can sign in immediately with the password set there.

## What is inside

- **Landing** (`/`): hero, pipeline stages with live counts and values, how it works,
  company list, contact CTA. No pricing or plan pages anywhere.
- **Dashboard** (`/app`): pipeline value, won this month, open deals, today's tasks,
  monthly target with progress, 14-day new-deal chart, stage mix, latest deals, upcoming tasks.
- **Companies CRUD** (`/app/companies`): create from a real form (name ar/en, industry, city,
  size, owner, phone, website), open the company file, delete from a confirmation page.
  Deleting a company cascades to its deals and contacts.
- **Leads** (`/app/leads`): inbound leads with source and a convert action.
- **Pipeline** (`/app/pipeline`): six-stage board with per-stage value and deal count.
- **Tasks** (`/app/tasks`): calls, meetings, follow-ups and quotes with a done action.
- **Reports** (`/app/reports`): win rate, won value, lost count, average deal size, by stage,
  by owner.
- **Team & access** (`/app/team`): list admins, managers and reps, add with email, password
  and role, delete with confirmation. You cannot delete the account you are signed in with,
  and the last admin cannot be deleted.
- **Phone app**: `/m/sales`, 390-wide, the rep's pipeline, won this month, today's tasks and deals.
- **Bilingual**: one dictionary module (`src/i18n.js` + `src/dict-app.js`) behind `t()`,
  resolved from `?lang=` then a cookie. Arabic is RTL, English is LTR, layout mirrors through
  CSS logical properties. Every seeded row carries an `_en` twin.
- **Logo**: one mark (`public/logo.svg`, same geometry as `public/favicon.svg`) rendered as a
  lockup on the landing header, login page, dashboard sidebar and the phone app.

## Layout

```
server.js              routes, session, CRUD handlers
src/db.js              schema (bilingual columns) and query helpers
src/seed.js            demo data, Arabic + English
src/queries.js         read models
src/i18n.js            language resolution, t(), pick()
src/dict-app.js        dashboard + phone dictionary
src/ui.js              shell, components, icons, logo
src/views/*.js         landing, login, dashboard pages, phone app
public/styles.css      one stylesheet, logical properties, 375/768/1280/1920
public/ui.js           mobile drawer only
scripts/shots.sh       docs screenshots with headless Chrome
docs/screenshots/      current screenshots
```

Demo data: names, figures and prices are fictional.

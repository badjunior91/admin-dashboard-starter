# Kill The Mouse Auth Skeleton

Full-stack skeleton με TypeScript, Node/Express, MySQL, Prisma, React, Tailwind και JWT auth.

## Starter template

Αυτό το repo έχει σωθεί και σαν reusable admin starter με login, dashboard layout, responsive sidebar/topbar, theme switch, language switch και account menu.

Για να ξεκινήσεις νέο project από αυτό το σημείο, χρησιμοποίησε το tag:

```bash
git checkout starter-dashboard-base
```

Πιο αναλυτικές οδηγίες υπάρχουν στο [`TEMPLATE_USAGE.md`](./TEMPLATE_USAGE.md).

## Setup

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Αν η MySQL δεν είναι προσωρινά διαθέσιμη από το Docker container, μπορείς να τρέξεις το ίδιο API με local SQLite dev database:

```bash
npm run dev:sqlite
```

Για επιστροφή σε MySQL:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Demo user:

- Email: `admin@example.com`
- Phone: `+306912345678`
- Password: `Password123!`

Routes:

- `/login`
- `/forgot-password`
- `/reset-password?token=...`
- `/`

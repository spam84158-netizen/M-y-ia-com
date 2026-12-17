# CHANGELOG — ALDETIC IA

## Lot 0 — Fondations (2026-12-17)

### Ajouté
- Monorepo pnpm + Turborepo (`apps/web`, `apps/worker`, `packages/ui`, `packages/config`, `packages/ai`, `packages/db`, `packages/billing`).
- `AGENTS.md` (règles d'exécution) et `docs/LIVRE.md` (spécification maître v2.0).
- `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `docs/FEATURES.md`.
- Design tokens (`packages/ui/src/tokens.css`) : palette sombre/clair, typo, rayons, motion, focus.
- Composants UI de base : Button, Input, Textarea, Badge, StatusBadge, Skeleton, EmptyState, ErrorState.
- Registre de statuts de fonctionnalités (`packages/config/src/features.ts`) — source unique.
- App Next.js 15 (App Router) : shell responsive (sidebar desktop, nav mobile), palette de commandes (Ctrl+K), thème sombre/clair.
- Pages : Accueil (Intelligence Core), `/dev/components`, `/settings`, `/settings/status`, page d'état honnête par module (`[...module]`), 404.
- Worker Node (squelette BullMQ) : démarre en mode inerte si `REDIS_URL` absent (statut BLOQUÉ explicite).
- `.env.example`, `.gitignore`, Prettier, configs TS/ESLint/Vitest.
- CI GitHub Actions (typecheck, lint, test, build).

### Vérifications exécutées (réelles)
- `pnpm install` (concurrence 1) : **ÉCHEC (bloquant environnement)** — `ERR_PNPM_ENOSPC` (no space left on device) sur Termux Android. Disque plein (`/data` 52G utilisé, 9.1M dispo). `pnpm-lock.yaml` non généré, `node_modules` partiel (235M).
- `pnpm typecheck` : **NON EXÉCUTÉ** — bloqué car installation incomplète + espace disque insuffisant. À exécuter en CI / machine avec espace libre.
- `pnpm lint` : **NON EXÉCUTÉ** — bloqué car installation incomplète + espace disque insuffisant. À exécuter en CI / machine avec espace libre.
- `pnpm test` : **NON EXÉCUTÉ** (hors périmètre demandé sur ce téléphone).
- `pnpm build` : **NON EXÉCUTÉ** (hors périmètre demandé sur ce téléphone; CI GitHub Actions).
- Playwright/e2e : **NON EXÉCUTÉ** (hors périmètre demandé sur ce téléphone; navigateurs/CI Linux).

### Blocages / limites connues
- **Environnement Termux (Android) saturé** : disque `/data` plein (100%, ~9.1M libres). `pnpm install` échoue (`ERR_PNPM_ENOSPC`), donc typecheck/lint ne peuvent pas être exécutés localement. Action requise : libérer de l'espace ou exécuter install+typecheck+lint+build en CI (workflow fourni).
- Supabase non configuré : auth/DB/RLS/storage non branchés (Lot 1) — BLOQUÉ.
- Aucun fournisseur IA configuré : gateway/chat non opérationnels (Lot 2) — BLOQUÉ.
- Redis absent : jobs worker inertes — BLOQUÉ.
- Stripe/Mobile Money absents : facturation non branchée (Lot 3) — BLOQUÉ.
- Playwright navigateurs non installés sur Termux Android : e2e non exécutés localement (fournis pour CI).
- `next/font/google` requiert réseau au build pour télécharger Geist/Instrument Serif ; en environnement hors-ligne le build peut échouer au chargement des polices (à valider en CI).

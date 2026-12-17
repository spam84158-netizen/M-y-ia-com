# AGENTS.md — ALDETIC IA

> Lire `docs/LIVRE.md` intégralement avant toute modification. Ce fichier est la source de vérité des règles d'exécution.

## Règles impératives (résumé du Livre 0.2)

1. Lire tout le livre avant d'écrire du code. Maintenir `docs/ARCHITECTURE.md` et `docs/PLAN.md`.
2. Travailler par lots (Partie 10). Un lot = commit propre + tests verts + captures des écrans modifiés. Ne pas passer au lot suivant si les critères d'acceptation ne sont pas validés.
3. Zéro fonctionnalité factice : aucun bouton sans action, aucune donnée inventée, aucun badge mensonger. Utiliser le système de statuts (`packages/config/src/features.ts` + `<StatusBadge />`).
4. Aucun secret dans le frontend, Git ou logs. Tout via variables d'environnement. `.env.example` fourni.
5. TypeScript strict. Toute entrée validée avec Zod. Pas de `any` sans commentaire justifié.
6. Design strictement selon Partie 4. Aucune valeur Tailwind/shadcn par défaut non passée par les tokens.
7. Préserver le code existant ; rien supprimé sans justification dans le commit.
8. Info manquante (clé, compte, autorisation) : ne rien inventer, préparer l'intégration, marquer BLOQUÉ avec raison, continuer.
9. Après chaque lot, exécuter réellement `pnpm typecheck && pnpm lint && pnpm test && pnpm build` et consigner le résultat dans `docs/CHANGELOG.md`. Ne jamais prétendre avoir exécuté ce qui ne l'a pas été.
10. Commits conventionnels (`feat:`, `fix:`, `chore:`, `docs:`). Déploiement uniquement par `git push`.

## Commandes

```bash
pnpm install          # installer les dépendances
pnpm dev              # lancer le web (Next.js) en dev
pnpm dev:worker       # lancer le worker
pnpm typecheck        # vérification TypeScript (tous les packages)
pnpm lint             # ESLint
pnpm test             # tests unitaires (Vitest)
pnpm test:e2e         # tests e2e (Playwright)
pnpm build            # build de production
pnpm format           # Prettier
```

## Structure du dépôt

```
aldetic/
├─ apps/
│  ├─ web/        Next.js 15 (App Router) : interface + API routes
│  └─ worker/     Worker Node (BullMQ) : tâches longues
├─ packages/
│  ├─ ui/         Design system : tokens + composants
│  ├─ ai/         Gateway IA, adapters, router, modération
│  ├─ db/         Migrations SQL, types, tests RLS
│  ├─ billing/    Crédits, plans, paiements
│  └─ config/     Configs partagées (eslint, tsconfig, features.ts)
├─ docs/          LIVRE.md, ARCHITECTURE.md, PLAN.md, CHANGELOG.md, FEATURES.md, screens/
├─ AGENTS.md
└─ .env.example
```

## Notes d'environnement

- Environnement cible de dev actuel : Termux (Android). Docker/Redis/Playwright navigateurs peuvent être indisponibles : marquer les fonctionnalités dépendantes BLOQUÉ avec raison, fournir la config pour un environnement standard.
- Stack : pnpm + Turborepo, Next.js 15, React 19, TS strict, Tailwind v4, Radix/shadcn réhabillés, Framer Motion, TanStack Query, Zustand, cmdk, CodeMirror 6 / Monaco, Supabase (pgvector), Vercel AI SDK, Stripe + Mobile Money, BullMQ/Redis, Vitest/Testing Library/Playwright/axe-core, Sentry/pino.
- Polices auto-hébergées via `next/font` : Geist Sans, Geist Mono, Instrument Serif.

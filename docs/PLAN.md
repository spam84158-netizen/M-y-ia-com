# PLAN — ALDETIC IA

> Plan d'exécution par lots. Mis à jour au fil de l'implémentation.

## Contexte d'exécution

- Environnement : Termux Android (Node v24, pnpm 9). Pas de Docker, pas de Redis local, pas de navigateurs Playwright installés, pas de clés API fournisseurs/Supabase/Stripe.
- Conséquence : on livre le code + config + tests exécutables localement (typecheck/lint/unit/build). Les intégrations externes sont implémentées de façon sûre et marquées **BLOQUÉ** tant que les secrets/infra manquent. Les e2e Playwright sont écrits mais l'exécution navigateur est BLOQUÉE sur cet environnement (voir CHANGELOG).

## Lot 0 — Fondations (cible de cette session)

- [x] Lire le livre, créer `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/PLAN.md`.
- [ ] Monorepo pnpm + Turborepo (`apps/web`, `apps/worker`, `packages/*`).
- [ ] Design tokens (`packages/ui/tokens.css`) + mapping Tailwind v4.
- [ ] Composants UI de base (Button, Input, Badge, StatusBadge, Card-like surfaces, Skeleton, EmptyState, etc.) + page `/dev/components`.
- [ ] App Next.js 15 (App Router) avec shell responsive (sidebar desktop, rail tablette, nav basse mobile), palette de commandes, thème sombre/clair.
- [ ] Pages : Home (Intelligence Core), placeholders de statut honnêtes pour les 27 modules, `/settings/status`.
- [ ] Registre de features `packages/config/src/features.ts`.
- [ ] CI GitHub Actions. `.env.example`. docs CHANGELOG/FEATURES.
- [ ] Exécuter typecheck/lint/test/build ; consigner résultats.

## Lot 1 — Identité, orgs, navigation
- Auth Supabase (email+mdp, Google, GitHub), profils, orgs/rôles, RLS, sessions.
- BLOQUÉ ici sans projet Supabase/cles ; schéma SQL + code prêts.

## Lot 2 — Intelligence
- Gateway IA (`packages/ai`), adapters, router, streaming chat, Model Center, credit ledger.
- BLOQUÉ sans clés fournisseurs ; mode démo local déterministe interdit (pas de faux). On fournit adapter + tests avec mocks.

## Lot 3 — Monétisation et modes
- Stripe + Mobile Money, plans, quotas, mode Standard/Libre, modération hard-block.
- BLOQUÉ sans clés Stripe/Mobile Money.

## Lot 4 — Développement
- Workspace, AI Code, Builder, sandbox, GitHub, snapshots.
- BLOQUÉ sans fournisseur sandbox/GitHub OAuth.

## Lot 5 — Agents, recherche, connaissances
- Agent Studio, orchestrateur, Deep Research, Knowledge/RAG pgvector.

## Lot 6 — Médias
- Studios image/audio/voix/documents/vidéo/musique. BLOQUÉ sans fournisseurs médias.

## Lot 7 — Plateforme et production
- API Center, workflows, analytics, admin, durcissement, docs finales.

## Stratégie de vérité

- Toute fonctionnalité non câblée à un service réel reste `PLANIFIÉ` ou `BLOQUÉ` (avec raison). Aucune fausse donnée.
- Les tests unitaires valident la logique pure (router, modération hard-block, credit ledger, feature registry). Les tests e2e sont fournis.

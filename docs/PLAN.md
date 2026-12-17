# PLAN — ALDETIC IA

> Plan d'exécution par lots. Mis à jour au fil de l'implémentation.

## Contexte d'exécution

- Environnement : Termux Android (Node v24, pnpm 9). Pas de Docker, pas de Redis local, pas de navigateurs Playwright installés, pas de clés API fournisseurs/Supabase/Stripe.
- Conséquence : on livre le code + config + tests exécutables localement (typecheck/lint). Les intégrations externes sont implémentées de façon sûre et marquées **BLOQUÉ** tant que les secrets/infra manquent. Les e2e Playwright sont écrits mais l'exécution navigateur est BLOQUÉE localement (voir CHANGELOG).
- Vérification locale autorisée par l'utilisateur : `pnpm typecheck` et `pnpm lint` uniquement. `pnpm test`, `pnpm build` et Playwright sont exécutés en CI GitHub Actions.

## Lot 0 — Fondations

- [x] Lire le livre, créer `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/PLAN.md`.
- [x] Monorepo pnpm + Turborepo (`apps/web`, `apps/worker`, `packages/*`).
- [x] Design tokens (`packages/ui/tokens.css`) + mapping Tailwind v4.
- [x] Composants UI de base + page `/dev/components`.
- [x] App Next.js 15 (App Router) avec shell responsive et palette de commandes.
- [x] Pages Home, placeholders honnêtes, `/settings/status`.
- [x] Registre de features `packages/config/src/features.ts`.
- [x] CI GitHub Actions, `.env.example`, docs CHANGELOG/FEATURES.
- [x] Install + typecheck + lint locaux réels (consignés dans CHANGELOG).
- [ ] Build/test/e2e : délégués à CI (non exécutés localement sur instruction utilisateur).

## Lot 1 — Identité, orgs, navigation

- [x] Routes Supabase Auth réelles (email+mdp, Google, GitHub, callback, config) + middleware.
- [x] Page `/login` avec état honnête quand Supabase n'est pas configuré.
- [x] Documentation de configuration `docs/AUTH.md`.
- [ ] Projet Supabase, providers OAuth et variables d'environnement fournis par une action humaine autorisée → BLOQUÉ.
- [ ] Profils/organisations/RLS à brancher après le projet Supabase → BLOQUÉ.

## Lot 2 — Intelligence

- [x] Gateway IA `packages/ai` : types, registre, providers/env, router, adapters OpenAI-compatible + Anthropic.
- [x] API `/api/models`, `/api/health`, `/api/chat` (SSE), validation Zod.
- [x] Pages `/chat` et `/models` avec statuts réels (aucune réponse simulée).
- [x] Documentation `docs/PROVIDERS.md`.
- [ ] Clés fournisseurs → BLOQUÉ ; aucun modèle marqué OPÉRATIONNEL sans clé et tests d'acceptation.
- [x] Modération hard-block entrée/sortie (`packages/ai/src/moderation.ts`) + test unitaire (`moderation.test.ts`).
- [x] Comparateur 2 modèles (`POST /api/compare`) avec appels réels en parallèle, sans vote simulé.
- [ ] Crédits/quotas, reprise SSE, pièces jointes, vote arène persisté → à faire/BLOQUÉ sans base.

## Lot 3 — Monétisation et modes

- [x] Plans publics (Free/Starter/Pro/Ultra), périodes 1/3/12, logique ledger pure et tests unitaires (`packages/billing`).
- [x] Modération hard-block entrée/sortie (lot IA) ; mode Libre toujours refusé côté serveur.
- [ ] Stripe + Mobile Money, quotas, ouverture contrôlée du mode Libre → BLOQUÉ sans clés/compte/vérifications.

## Lot 4 — Développement

- [x] Workspace AI Code (`/code`) : chat tâche `code`, éditeur local, export fichier.
- [x] Builder IA (`/builder`) : génération formatée de fichiers + export local.
- [ ] Sandbox isolé, exécution/tests automatiques, GitHub OAuth, snapshots → BLOQUÉ (aucun fournisseur sandbox/OAuth configuré).

## Lot 5 — Agents, recherche, connaissances

- [x] Agent Studio (`/agents` + `/api/agents/run`) : plan/exécution/limites via gateway IA réel.
- [x] Deep Research (`/research` + `/api/research`) : recherche web configurable + synthèse sourcée honnête.
- [ ] Orchestrateur multi-agents, Knowledge/RAG pgvector → à faire / BLOQUÉ sans base Supabase.

## Lot 6 — Médias

- [x] Studios image/audio/voix/vidéo/musique/documents avec export local réel. Génération par modèles BLOQUÉE sans clé serveur (adaptateurs prêts).

## Lot 7 — Plateforme et production

- [x] API Center (`/api-center`, `/api/integrations`) : statuts de configuration et endpoints réels, sans secret.
- [x] Comptes (`/api/account`, `/settings/account`, `/reset-password`), sécurité de session (`/settings/security`) et facturation honnête (`/settings/billing`).
- [x] Documentation de déploiement/API/intégrations/sécurité + manifeste PWA de base.
- [x] Workflows, analytics et admin de base dans le Lot 8. Durcissement final et captures e2e en CI.

## Lot 8 — Multimédia, Knowledge et automatisation

- [x] Fondations pures : catalogue des capacités médias, adaptateurs serveur env-gatés, garde-fous Zod, registre analytics volatile honnête, garde admin `public.is_admin()`, utilitaires Knowledge et schéma Workflow (`apps/web/src/lib`).
- [x] Studios image/audio/voix/vidéo/musique/documents/transcription : exports et capacités navigateur réels, génération serveur env-gatée.
- [x] Knowledge Base + RAG local : import réel, segmentation, recherche lexicale sourcée. Persistance/vectoriel BLOQUÉS.
- [x] Workflow Studio : exécution séquentielle SSE, étapes IA via gateway env-gaté.
- [x] Analytics + Admin Center : métriques réelles volatiles, accès par `public.is_admin()` et utilisateurs via service role.
- [ ] Audit visuel complet : inspecté statiquement sur Termux (`docs/VISUAL_AUDIT.md`) ; validation navigateur BLOQUÉE (Playwright `Unsupported platform: android`). Correctifs ciblés et captures en CI.

## Stratégie de vérité

- Toute fonctionnalité non câblée à un service réel reste `PLANIFIÉ` ou `BLOQUÉ` (avec raison). Aucune fausse donnée.
- Les tests unitaires valident la logique pure (router, modération hard-block, credit ledger, feature registry). Les tests e2e sont fournis pour CI.
- Un lot n'est considéré terminé qu'après vérification réelle, changelog, capture des écrans modifiés (CI) et commit conventionnel.

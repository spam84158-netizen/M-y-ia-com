# ARCHITECTURE — ALDETIC IA

> Version : Lot 8 (médias, knowledge, workflow, analytics, admin) · Date : 2026-12-17

## 1. Objectif

ALDETIC IA est une plateforme unifiée (chat multi-IA, code/builder, médias, projets) avec mémoire, crédits et permissions partagés. Ce document fige les décisions d'architecture pour l'implémentation par lots (voir `docs/LIVRE.md`).

## 2. Décisions structurantes

- **Monorepo** `pnpm` + `Turborepo`. Packages partagés sous `packages/`, apps sous `apps/`.
- **Frontend** : Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS v4. Design system maison (`packages/ui`) basé sur tokens CSS ; composants Radix/shadcn réhabillés (pas de valeurs par défaut).
- **Backend** : Route Handlers Next.js (`apps/web/src/app/api`). Tâches longues déportées au worker (`apps/worker`) via BullMQ/Redis.
- **Données** : Supabase (Postgres, Auth, RLS, Storage, Realtime) + pgvector. Migrations SQL versionnées dans `packages/db/migrations`. Client navigateur = anon key + RLS ; client serveur = service role uniquement côté serveur.
- **IA** : couche `packages/ai` (adapters provider, registry, router, modération, fallback). SSE pour le chat via `POST /api/chat` ; statuts réels via `/api/models` et `/api/health`. Les clés sont lues côté serveur uniquement.
- **Paiements** : Stripe (cartes) + agrégateur Mobile Money configurable (CinetPay/Paystack/Flutterwave). Webhooks signés/idempotents.
- **Sandbox** : exécution code utilisateur dans conteneur éphémère isolé (fournisseur tiers d'abord), jamais sur le serveur web.
- **Observabilité** : Sentry + pino + table `usage_events`.

## 3. Structure

```
aldetic/
├─ apps/
│  ├─ web/                 # Next.js 15 : UI + API routes
│  │  ├─ src/app/          # App Router (routes, layouts)
│  │  ├─ src/components/    # composants app (shell, chat, etc.)
│  │  ├─ src/lib/          # clients (supabase, ai), utils serveur
│  │  └─ src/stores/       # Zustand stores
│  └─ worker/              # BullMQ worker (médias, indexation, builds, sandbox)
├─ packages/
│  ├─ ui/                  # tokens.css + composants React + showcase
│  ├─ ai/                  # ProviderAdapter, registry, router, modération
│  ├─ db/                  # migrations SQL, types générés, helpers RLS
│  ├─ billing/             # credit ledger, plans, webhooks paiement
│  └─ config/              # tsconfig, eslint, features.ts, tailwind preset
├─ docs/                   # LIVRE, ARCHITECTURE, PLAN, CHANGELOG, FEATURES, screens/
├─ .github/workflows/      # CI
├─ AGENTS.md
├─ turbo.json
├─ pnpm-workspace.yaml
└─ .env.example
```

## 4. Frontière de confiance

- Secrets uniquement serveur (variables sans préfixe `NEXT_PUBLIC_`). Le navigateur ne reçoit que `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Toute donnée utilisateur protégée par RLS Supabase. Les checks d'autorisation sont refaits côté serveur (route handlers) ; le client n'est pas une autorité.
- Clés fournisseurs IA et paiement chiffrées au repos (AES-256-GCM, `MASTER_ENCRYPTION_KEY`) quand stockées en base (BYOK/admin).
- Modération hard-block (Partie 6.4) exécutée côté serveur en entrée et en sortie, dans les deux modes.

## 5. Flux principaux

### Chat (SSE)
Client -> `POST /api/chat` (auth + quota + modération entrée + hold crédits) -> router choisit modèle -> adapter stream -> chunks SSE -> modération sortie -> capture crédits + `usage_events` -> persistance message.

### Authentification
Client -> `/login` -> `POST /api/auth/sign-in` (ou `/api/auth/oauth/[provider]`) -> Supabase Auth (cookies via `@supabase/ssr`) -> middleware rafraîchit la session. `GET /api/auth/config` expose uniquement le statut, jamais de secret. Voir `docs/AUTH.md`.

### Crédits (append-only)
`credit_ledger` : `grant|purchase|hold|capture|release|refund`. Solde = somme. Hold avant action coûteuse, capture après succès, release sur échec. La réduction pure est implémentée dans `packages/billing/src/ledger.ts` (idempotence par identifiant, validation Zod) et testée en amont de la migration Supabase. Tant que la table n’existe pas, `/api/billing/config` renvoie `balance: null`.

### Surfaces plateforme
- `/api/integrations` expose uniquement la présence des variables serveur (jamais leur valeur) ; `/api/integrations/media` expose les capacités médias (booléens/motifs) sans secret.
- `/api/account` expose l’identité Supabase réelle et applique les changements via Auth.
- `/api/billing/config` expose plans et état des processeurs ; aucun checkout n’est affiché sans configuration réelle.
- `app/manifest.ts` + `public/icon.svg` fournissent le manifeste PWA de base. Les tests navigateur et l’installabilité restent à valider en CI.

### Médias, Knowledge, Workflow, Analytics, Admin
- **Médias** : `/api/media/image` prépare une requête fournisseur réelle uniquement quand une clé serveur est présente, après validation Zod et modération. Les studios audio/voix/documents/vidéo/musique exposent des actions locales réelles (Canvas, SpeechSynthesis, SpeechRecognition, MediaRecorder, téléchargement) sans appel réseau.
- **Knowledge** : import texte, segmentation, score lexical et sources dans le processus serveur courant. Les embeddings vectoriels et la persistance restent BLOQUÉS sans base/intégration.
- **Workflow** : `POST /api/workflow/run` exécute les étapes `input/template/ai/output` en SSE. Les étapes IA passent par le gateway `@aldetic/ai` (env-gaté) ; aucune exécution externe n’est simulée.
- **Analytics** : store en mémoire limité au processus serveur, alimenté par les routes réelles. Pas de persistance, pas de coût inventé.
- **Admin** : la session Supabase est vérifiée côté serveur, puis `rpc('is_admin')` décide. La liste des utilisateurs utilise `SUPABASE_SERVICE_ROLE_KEY` côté serveur uniquement. Un indicateur client n’est jamais accepté.

### Cibles de déploiement
- **Initiale (inchangée)** : build Next.js standard via `pnpm build`, exécution Node via `pnpm --filter @aldetic/web start` (Vercel ou hôte équivalent).
- **Cloudflare Workers (ajoutée)** : `apps/web/open-next.config.ts` + `apps/web/wrangler.jsonc` (Worker `allwork-ai`), scripts suffixés `:cloudflare`. Le build Next.js initial reste la première étape du build OpenNext ; aucune route ni fonctionnalité n’est retirée. Détails et état réel dans `docs/CLOUDFLARE.md`.

### Jobs longs
Route handler enfile dans BullMQ -> worker exécute (sandbox/media/indexation) -> statut en base + Realtime -> UI.

## 6. Design system

- Source de vérité : `packages/ui/src/tokens.css` (variables CSS), mappées dans Tailwind v4 via `@theme`.
- Composants dans `packages/ui/src/components/*` ; aucune couleur/espacement/rayon en dur.
- Thème sombre par défaut (`data-theme="dark"`), clair en option, `prefers-color-scheme` respecté.
- Polices : Geist Sans, Geist Mono, Instrument Serif via `next/font` (auto-hébergées).

## 7. Environnements & contraintes

- Dev actuel : Termux Android (pas de Docker/Redis/Playwright browsers natifs). Les intégrations sont codées et marquées BLOQUÉ quand l'infra/clé manque.
- Déploiement cible : Vercel (web) + worker sur hôte Node avec Redis (Upstash/Redis managé) + Supabase managé. Déploiement par `git push`.
- CI : GitHub Actions (typecheck, lint, test, build). E2E Playwright en CI Linux.

## 8. Statuts de fonctionnalité

Enum central `FeatureStatus` dans `packages/config/src/features.ts` : `PLANIFIÉ | DÉVELOPPÉ | BRANCHÉ | OPÉRATIONNEL | BLOQUÉ`. Affiché via `<StatusBadge />` et page `/settings/status`. Un module non construit = page d'état honnête.

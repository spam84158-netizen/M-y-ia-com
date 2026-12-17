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
- `pnpm install` (concurrence 1) : **RÉUSSI** après libération d'espace (suppression `node_modules` partiel local). `pnpm-lock.yaml` généré. (Avertissement non bloquant: build natif `msgpackr-extract` échoue sur Android/Termux, install terminée.)
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI** (billing, config, db, ai, ui, web, worker).
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI** après corrections lint (imports/types inutilisés).
- `pnpm test` : **NON EXÉCUTÉ** (hors périmètre demandé sur ce téléphone).
- `pnpm build` : **NON EXÉCUTÉ** (hors périmètre demandé sur ce téléphone; CI GitHub Actions).
- Playwright/e2e : **NON EXÉCUTÉ** (hors périmètre demandé sur ce téléphone; navigateurs/CI Linux).

### Blocages / limites connues
- **Espace disque Termux** : `/data` était saturé (ENOSPC). `pnpm install` a réussi après suppression du `node_modules` partiel, puis `node_modules` a été supprimé à nouveau après vérifications pour préserver l'espace (les fichiers `pnpm-lock.yaml` et le code restent). Réinstaller avant de relancer les commandes locales.
- **Aucune clé fournisseur IA disponible dans l'environnement** : les adapters/routage/API chat sont réels et prêts, mais tous les providers restent BLOQUÉS tant qu'une clé n'est pas fournie côté serveur (`OPENAI_API_KEY`, `GOOGLE_API_KEY`, `GROQ_API_KEY`, etc.). Aucune clé n'a été obtenue/créée automatiquement.
- **Supabase non configuré** : auth/DB/RLS/storage non branchés (Lot 1). Routes Supabase Auth + page `/login` codées ; activation BLOQUÉE sans `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` et configuration OAuth Google/GitHub dans Supabase (action humaine autorisée).
- **Redis absent** : jobs worker inertes — BLOQUÉ.
- **Stripe/Mobile Money absents** : facturation non branchée (Lot 3) — BLOQUÉ.
- **Playwright/build complets non exécutés localement** sur instruction utilisateur/contraintes Termux ; CI GitHub Actions configurée.
- `next/font/google` requiert réseau au build pour télécharger Geist/Instrument Serif ; à valider en CI.


## Lot 2 — Gateway IA + Auth Supabase préparée (2026-12-17)

### Ajouté
- `packages/ai` : types Zod/TS, registre de modèles, env providers, router (sélection par disponibilité/mode/qualité), adapters réels OpenAI-compatible + Anthropic.
- API web : `POST /api/chat` (SSE streaming, validation Zod, garde mode Libre BLOQUÉ), `GET /api/models` (statut réel env), `GET /api/health`.
- Pages : `/chat` (UI de chat streaming réelle, sans réponse simulée), `/models` (Model Center honnête).
- Auth Supabase (code réel, activation env-dépendante) : middleware session, clients SSR/browser, routes `/api/auth/config|sign-in|sign-up|sign-out|oauth/[provider]`, callback `/auth/callback`, page `/login`.
- Docs : `docs/PROVIDERS.md`, `docs/AUTH.md` ; mises à jour `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `docs/FEATURES.md`.
- Tests : `packages/ai/src/router.test.ts` (routage/absence de clés/mode Libre). Smoke Playwright mis à jour pour `/chat`, `/models`, `/login`.

### Vérifications exécutées (réelles)
- `pnpm install` (concurrence 1) : **RÉUSSI** (lockfile à jour). Avertissement non bloquant: `msgpackr-extract` build natif échoue sur Android/Termux.
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI**.
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI**.
- `pnpm test` / `pnpm build` / Playwright : **NON EXÉCUTÉS localement** (contrainte utilisateur/Termux). À exécuter en CI GitHub Actions.

### Blocages honnêtes
- **Aucune clé API fournisseur obtenue/créée** (action humaine autorisée requise). Le chat est fonctionnel uniquement après configuration d'une clé serveur.
- **Supabase non configuré** (URL/anon key/OAuth providers) : flux auth codés mais BLOQUÉS au runtime sans config.
- **Push GitHub BLOQUÉ sur ce device** : `git push` échoue (`could not read Username for 'https://github.com'`) et `gh auth status` indique non connecté. Les commits locaux sont préservés.


## Lots 4/5 — Code, Builder, Agents, Deep Research, modération (2026-12-17)

### Ajouté
- `/api/chat` : paramètre `task` validé (chat/code/reasoning/vision) et modération hard-block entrée/sortie via `moderateInput`/`moderateOutput` (mode Libre toujours BLOQUÉ).
- `packages/ai/src/moderation.ts` : catégories absolues (mineurs, automutilation, armes/CBRN, malware, terrorisme, doxxing, fraude, deepfake abusif) + `packages/ai/src/moderation.test.ts`.
- `apps/web/src/components/chat/chat-workspace.tsx` : composant de chat SSE partagé ; `/chat` refactorisé pour l’utiliser.
- `/code` : workspace AI Code réel (gateway + éditeur local + copier/télécharger). Sandbox/exécution/tests automatiques explicitement BLOQUÉS.
- `/builder` : Builder IA réel (génération de fichiers formatés + export local). Déploiement automatique BLOQUÉ.
- `/agents` + `POST /api/agents/run` : exécution d’agents via le gateway (plan, exécution, limites). Aucun outil externe simulé.
- `/research` + `GET|POST /api/research` : providers recherche réservés à des clés serveur (`TAVILY_API_KEY`, `BRAVE_SEARCH_API_KEY`, `SERPER_API_KEY`) ; sources affichées seulement si réellement récupérées ; synthèse via gateway IA, sinon BLOQUÉE.
- `GET /api/auth/session` : état de session Supabase réel ou raison d’indisponibilité.
- `.env.example` : variables recherche ajoutées. Registre de features et `docs/FEATURES.md`/`docs/PLAN.md` mis à jour.

### Vérifications exécutées (réelles)
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI** après corrections de typage strict (`noUncheckedIndexedAccess`) sur Builder/Research/Agents/providers.
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI** (aucune erreur, aucun `any` résiduel dans ces fichiers).
- `pnpm test` : **NON EXÉCUTÉ localement** (contrainte utilisateur/Termux). Les tests Vitest ajoutés (`router.test.ts`, `moderation.test.ts`) sont prévus pour CI.
- `pnpm build` / Playwright / captures `docs/screens/` : **NON EXÉCUTÉS localement** (contrainte utilisateur + navigateurs indisponibles sur Termux). CI GitHub Actions.

### Blocages honnêtes
- Aucun fournisseur IA configuré : Chat/Code/Builder/Agents/Research sont **DÉVELOPPÉS et testés statiquement**, mais pas **BRANCHÉS** ni **OPÉRATIONNELS** en production.
- Aucun fournisseur de recherche configuré : Deep Research ne produit pas de sources fictives.
- Sandbox, exécution de code, déploiement, outils externes, Supabase/Stripe/Mobile Money : BLOQUÉS tant que les secrets/infra ne sont pas fournis par une action humaine autorisée.


## Lots 3/7 — Compte, facturation, API Center, tests et préparation au déploiement (2026-12-17)

### Ajouté
- `packages/billing` : plans publics (Free/Starter/Pro/Ultra), périodes 1/3/12, devise de référence USD explicite, réduction `credit_ledger` pure (idempotence, validation Zod) et tests Vitest (`ledger.test.ts`, `plans.test.ts`). Aucun taux EUR/XOF inventé.
- `GET /api/billing/config` + `/settings/billing` : plans réels, état Stripe/Mobile Money, solde `null` tant que `credit_ledger` n’est pas migré. Aucun bouton d’achat factice.
- `GET|PATCH /api/account`, `/settings/account`, `/reset-password` : identité Supabase Auth réelle, mise à jour e-mail/mot de passe, lien de réinitialisation et déconnexion. État BLOQUÉ explicite sans Supabase.
- `/settings/security` : session réelle via `/api/auth/session` ; MFA/appareils/audit marqués BLOQUÉS avec raison.
- `GET /api/integrations` + `/api-center` : catalogue des intégrations; seuls des booléens de présence sont exposés (jamais de valeurs de secrets). Test Vitest dédié.
- `app/manifest.ts` et `public/icon.svg` : manifeste PWA de base.
- Tests e2e Playwright étendus (`apps/web/e2e/smoke.spec.ts`) : Code/Builder/Research/Agents, compte/sécurité/facturation/API Center, manifeste PWA ; test obsolète `/code` corrigé vers un module non construit (`/studio/image`). Exécution en CI uniquement.
- Documentation nouvelle : `docs/API.md`, `docs/INTEGRATIONS.md`, `docs/DEPLOY.md`, `docs/SECURITY.md`. Matrices de vérité mises à jour dans `docs/FEATURES.md`.
- Registre `features.ts` : `account`, `billing`, `security`, `api-center` ajoutés/passés en DÉVELOPPÉ ; navigation et page Réglages mises à jour.

### Vérifications exécutées (réelles)
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI** après corrections (`IntegrationStatus` via `Omit`, signature d’environnement typée, `purpose` du manifeste scindé en deux entrées).
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI**.
- `pnpm test` : **NON EXÉCUTÉ localement** (contrainte utilisateur/Termux). Tests Vitest ajoutés pour ledger, plans, intégrations, router et modération ; exécution prévue en CI.
- `pnpm build`, Playwright, captures `docs/screens/` : **NON EXÉCUTÉS localement**. CI GitHub Actions et environnement standard requis.

### Blocages honnêtes
- Push GitHub toujours BLOQUÉ sur cet appareil (`could not read Username for 'https://github.com'`, `gh auth status` non connecté). Aucun commit n’a été poussé ni réécrit.
- Supabase, clés IA/recherche, Stripe/Mobile Money, Redis, sandbox et Sentry absents : les modules sont DÉVELOPPÉS, pas CONNECTÉS ni OPÉRATIONNELS.
- Jetons développeur, workflows, analytics, admin complet et durcissement final restent PLANIFIÉS/BLOQUÉS avec raison.



## Lot 8 — Multimédia, Knowledge, Workflow, Analytics, Admin (2026-12-17)

### Ajouté
- Fondations pures (`apps/web/src/lib`) : catalogue des capacités médias et statuts env-gatés, adaptateurs serveur préparés (OpenAI Images, Hugging Face Inference, Replicate) avec validation Zod/modération, générateur de documents local, store analytics volatile borné, garde admin serveur basée sur `public.is_admin()`, utilitaires Knowledge (import texte, segmentation, score lexical) et schéma Workflow + rendu template.
- APIs : `GET /api/integrations/media`, `POST /api/media/image` (503 sans clé, jamais de média simulé), `GET|POST /api/knowledge`, `POST /api/knowledge/query`, `POST /api/knowledge/delete`, `POST /api/workflow/run` (SSE), `GET /api/analytics`, `GET /api/admin` (session Supabase + `public.is_admin()`, liste utilisateurs via service role uniquement côté serveur).
- UI : `/studios/image` (édition canvas locale + génération serveur env-gatée), `/studios/audio` (SpeechSynthesis/SpeechRecognition navigateur + documents TXT/MD/JSON/HTML réels), `/studios/video` et `/studios/music` (export WebM local réel via MediaRecorder, génération modèle BLOQUÉE sans clé), `/knowledge` (import/recherche sourcée, mémoire volatile), `/workflows` (exécution séquentielle réelle), `/analytics` (métriques du processus courant), `/admin` (contrôle d’accès réel).
- Tests Vitest ajoutés : adaptateurs/capacités médias, générateur de documents, Knowledge (texte/store), Workflow schéma/template, analytics store, garde admin.
- Documentation/statuts : `docs/FEATURES.md`, `docs/PLAN.md`, `docs/API.md`, `docs/INTEGRATIONS.md`, `docs/ARCHITECTURE.md`, `docs/VISUAL_AUDIT.md`, API Center et smoke Playwright mis à jour (tests non exécutés localement).

### Vérifications exécutées (réelles)
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI**.
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI**.
- `pnpm test` : **NON EXÉCUTÉ localement** (contrainte utilisateur/Termux). Tests Vitest ajoutés pour CI.
- `pnpm build` : le wrapper racine Turbo échoue sur Termux (`@turbo/linux-arm64` : `unexpected e_type: 2`). **Contournement réel exécuté** : `pnpm -r --workspace-concurrency=1 run build` → **RÉUSSI** (Next.js 15.5.31 : 39 pages générées, compilation OK ; worker `tsc` OK).
- Vérifications HTTP réelles sur `next start -p 3100` : 11 pages en 200 (`/`, `/settings/status`, `/api-center`, `/knowledge`, `/workflows`, `/analytics`, `/admin`, `/studios/{image,audio,video,music}`) ; `/api/admin` 200 avec `configured=false`, `allowed=false`, raison « Supabase non configuré » ; `/api/analytics` 200 avec portée « processus serveur courant (non persistant) » ; `/api/integrations` 15 entrées toutes booléennes ; `/api/integrations/media` 8 capacités toutes booléennes ; `/api/knowledge` 0 document ; `/api/media/image` 503 avec raison « BLOQUÉ : aucune clé serveur disponible » ; `/api/workflow/run` 200 SSE avec `done=1`, `steps=2`. Aucun motif de secret détecté dans les réponses ni l’API Center.
- Playwright, captures `docs/screens/` : **NON EXÉCUTÉS localement** (plateforme Android non supportée par `playwright install chromium`). CI requise.

### Audit visuel
- Inspection statique complète des pages/composants/tokens réalisée (`docs/VISUAL_AUDIT.md`).
- **Validation visuelle réelle BLOQUÉE sur cet appareil** : aucun navigateur installé ; `playwright install chromium` échoue avec `Unsupported platform: android` ; `pnpm dev` (turbo) échoue (`unexpected e_type: 2`) et `next dev` direct démarre sans moteur graphique disponible. Aucun correctif de design appliqué sans preuve visuelle.

### Blocages honnêtes
- Aucune clé média/IA/recherche, aucun projet Supabase/service role, aucun Stripe/Mobile Money, aucun Redis, aucun sandbox : fonctionnalités concernées DÉVELOPPÉES mais non CONNECTÉES/OPÉRATIONNELLES.
- Knowledge/Analytics restent volatils (processus serveur) : persistance BLOQUÉE sans base.
- Push GitHub : première tentative sans identifiants → `fatal: could not read Username for 'https://github.com': terminal prompts disabled`. Authentification ensuite configurée hors dépôt via `gh auth login --with-token` (compte `spam84158-netizen`, scopes `repo`/`workflow`) et `gh auth setup-git` (helper `gh auth git-credential`, aucun secret dans `.git/config`). Push normal réel : `git push origin main` → `26b5ea0..6b0f1e5  main -> main`. Vérifié par `git ls-remote origin refs/heads/main` = `6b0f1e5eedad60821b01b587fc6d18ee97783910`, identique au commit local ; aucun commit non poussé, aucun `--force`, historique préservé.

## Finalisation Model Center (2026-12-17)

### Ajouté
- `POST /api/compare` : comparaison de deux modèles distincts via deux appels réels en parallèle, modération entrée/sortie, événements SSE étiquetés `slot: A|B`. Les modèles non connectés renvoient une erreur explicite, jamais une réponse simulée.
- `apps/web/src/components/models/model-comparator.tsx` : sélection de deux modèles, même prompt, deux panneaux de sortie, bouton Stop. Le vote d’arène persistant reste BLOQUÉ (aucune base sécurisée).
- Registre, `docs/FEATURES.md`, `docs/PLAN.md`, `docs/API.md`, API Center et smoke Playwright mis à jour.

### Vérifications exécutées (réelles)
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI**.
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI**.
- `pnpm test`, `pnpm build`, Playwright : **NON EXÉCUTÉS localement** (contrainte utilisateur/Termux) ; CI requise.

### Push
- Nouvelle tentative réelle : `GIT_TERMINAL_PROMPT=0 git push origin main` → `fatal: could not read Username for 'https://github.com': terminal prompts disabled`. Aucun commit n’a été poussé ni réécrit.

## Double déploiement — Cloudflare Workers (2026-12-17)

### Protection préalable
- État Git vérifié avant modification : arbre propre, `HEAD = origin/main = e794239`, aucun stash ni divergence.
- Branche de sécurité locale créée : `backup/avant-cloudflare-e794239` (aucun commit existant réécrit, aucun fichier supprimé).

### Ajouté (sans remplacer la configuration initiale)
- `apps/web/open-next.config.ts` : configuration OpenNext Cloudflare sans cache R2 (aucun bucket fourni).
- `apps/web/wrangler.jsonc` : Worker `allwork-ai`, `.open-next/worker.js`, assets `.open-next/assets`, flags `nodejs_compat` et `global_fetch_strictly_public`, compatibilité Next 15.5.31 vérifiée (`@opennextjs/cloudflare@1.21.1`, peer `next >=15.5.31 <16`, `wrangler@^4.160.1`).
- `apps/web/cloudflare/.dev.vars.example` : modèle local pour le preview, sans valeur réelle.
- Scripts isolés `:cloudflare` dans `apps/web/package.json` (`build`, `preview`, `deploy`) et raccourcis équivalents à la racine. Dépendances ajoutées uniquement dans `apps/web` (`@opennextjs/cloudflare`, `wrangler`) ; lockfile mis à jour.
- `.gitignore` : ajout de `.open-next/` et `.dev.vars`.
- `docs/CLOUDFLARE.md`, `docs/ADMIN.md`, et mises à jour de `docs/DEPLOY.md`, `docs/ARCHITECTURE.md`.
- Demande d’administration : `mael91420@gmail.com` et `spam84158@gmail.com` doivent être confirmés puis autorisés par `public.is_admin()` dans Supabase/Lovable. Aucune liste d’e-mails côté client ni allowlist applicative ajoutée. **BLOQUÉ** sans projet Supabase/accès base.

### Vérifications exécutées (réelles)
- `pnpm install --frozen-lockfile` : **ÉCHEC** sur le postinstall natif `workerd` (`Unsupported platform: android arm64 LE`). Relance réussie avec `pnpm install --frozen-lockfile --ignore-scripts`.
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI** (7 packages, y compris `open-next.config.ts`).
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI** (7 packages).
- `pnpm -r --workspace-concurrency=1 run build` : **RÉUSSI** (configuration initiale intacte : 39 routes Next.js + worker).
- Validation statique de `wrangler.jsonc` (JSON valide, `name=allwork-ai`, `main=.open-next/worker.js`, assets et flags attendus) et des scripts `:cloudflare` : **RÉUSSI**.
- `git diff --check` : **RÉUSSI**.
- `pnpm build:cloudflare` : **ÉCHEC plateforme** — `@ast-grep/napi@0.45.3` sans binaire `android-arm64`, aucun repli WASI publié.
- `wrangler --version` / `wrangler whoami` : **ÉCHEC plateforme** — `workerd@1.20261210.1` (`Unsupported platform: android arm64 LE`).
- Aucun `CF_API_TOKEN` / `CLOUDFLARE_API_TOKEN` ni profil Wrangler local : authentification Cloudflare absente.
- `preview:cloudflare`, `deploy:cloudflare` et le déploiement sur `allwork-ai` : **NON EXÉCUTÉS / BLOQUÉS** (plateforme + authentification). Aucun résultat simulé.
- `pnpm test`, Playwright et audit visuel navigateur : **NON EXÉCUTÉS ici** (contraintes déjà documentées).

### Push
- Push normal réel : `git push origin main` → `e794239..84bbf63  main -> main`. Vérifié par `git ls-remote origin refs/heads/main` = `84bbf637044c6fc92baeb2319a1df8fde0e14653`, identique au commit local ; aucun `--force`, historique préservé.

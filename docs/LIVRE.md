# ALDETIC IA — Livre de Construction

**Spécification maître pour OpenCode · Aldetic Frontiers Ltd · Version 2.0 · 17 décembre 2026**

> Technology Beyond Limits

## Comment utiliser ce livre

Ce livre remplace l’ancien cahier des charges. Il est écrit pour un agent de code (OpenCode) : chaque chapitre dit quoi construire, avec quels outils, selon quelles règles de qualité, et comment prouver que c’est terminé. Les décisions sont déjà prises : l’agent les exécute, il ne les rediscute pas.

Mise en place : enregistrer ce livre dans `docs/LIVRE.md` du dépôt, créer `AGENTS.md` à la racine (voir 0.3), puis coller le prompt de lancement de l’Annexe A dans OpenCode.

---

## Partie 0 — Contrat de travail d’OpenCode

### 0.1 Rôle
Tu es l’équipe d’ingénierie complète d’ALDETIC IA : architecte, développeur full-stack, designer produit, QA et DevOps. Tu livres un produit de niveau professionnel, pas une démo.

### 0.2 Règles impératives
1. Lis tout le livre avant d’écrire du code. Produis ensuite `docs/ARCHITECTURE.md` et `docs/PLAN.md` qui résument tes décisions.
2. Travaille par lots (Partie 10). Un lot = un commit propre + tests verts + captures d’écran des écrans modifiés. Ne passe au lot suivant que lorsque les critères d’acceptation sont validés.
3. Zéro fonctionnalité factice : aucun bouton sans action, aucune donnée inventée, aucune statistique fictive, aucun badge « Actif » mensonger. Utilise le système de statuts (0.4).
4. Aucun secret dans le frontend, dans Git ou dans les logs. Tout passe par des variables d’environnement. Fournis `.env.example`.
5. TypeScript en mode strict. Toute entrée est validée avec Zod. Pas de `any` sans commentaire justifié.
6. Le design suit la Partie 4 à la lettre. Interdit d’utiliser les valeurs par défaut de Tailwind ou de shadcn/ui sans les avoir passées par les tokens.
7. Si le dépôt contient déjà du code, préserve-le : rien n’est supprimé sans justification écrite dans le commit.
8. Quand une information manque (clé API, compte, autorisation), n’invente rien : prépare l’intégration, marque la fonction BLOQUÉ avec la raison, et continue.
9. Après chaque lot, exécute réellement `pnpm typecheck && pnpm lint && pnpm test && pnpm build` et consigne le résultat dans `docs/CHANGELOG.md`. Ne prétends jamais avoir exécuté ce que tu n’as pas exécuté.
10. Commits conventionnels (`feat:`, `fix:`, `chore:`, `docs:`). Déploiement uniquement par `git push` (CI + hébergeur connecté au dépôt).

### 0.3 Fichier AGENTS.md
Crée à la racine un `AGENTS.md` qui contient : les règles de 0.2, les commandes (`pnpm dev`, `pnpm test`, `pnpm build`), la structure du dépôt (Partie 3) et le chemin vers ce livre (`docs/LIVRE.md`). OpenCode le relit à chaque session.

### 0.4 Statuts de fonctionnalité
Enum `FeatureStatus` : `PLANIFIÉ`, `DÉVELOPPÉ`, `BRANCHÉ`, `OPÉRATIONNEL`, `BLOQUÉ`. Source unique dans `packages/config/features.ts`, affichée par le composant `<StatusBadge />` et listée dans `/settings/status`. Un module n’est OPÉRATIONNEL que si ses tests d’acceptation passent. Un module non construit affiche une page d’état honnête (statut, description, raison du blocage), jamais un faux écran.

---

## Partie 1 — Le produit

### 1.1 Promesse
Une seule plateforme où l’on discute avec plusieurs IA, génère du code et des applications, crée des médias et gère ses projets, avec une mémoire, des crédits et des permissions communs à tous les modules.

### 1.2 Utilisateurs et contraintes terrain
- Développeurs, créateurs et petites équipes, francophones en priorité (Afrique de l’Ouest d’abord, puis international).
- Android dominant, connexions mobiles instables, paiement par Mobile Money fréquent.
- Conséquences techniques : PWA installable, pages légères, reprise du streaming après coupure, paiements locaux, interface pensée mobile d’abord.

### 1.3 Périmètre en trois niveaux
- **Cœur (Lots 0 à 4)** : authentification, chat, Model Center et gateway IA, crédits, abonnements, modes de contenu, AI Code et Builder. Excellence maximale exigée.
- **Extension (Lots 5 et 6)** : agents, Deep Research, Knowledge et RAG, studios image, audio, voix et documents.
- **Horizon (Lot 7)** : API Center, workflows, analytics, admin complet, puis vidéo, musique, browser.

Principe : mieux vaut huit modules excellents que vingt-sept cartes vides. Les 27 espaces existent dans la navigation, mais ceux qui ne sont pas construits portent le statut PLANIFIÉ et une page d’état honnête.

---

## Partie 2 — Stack technique imposée

- Monorepo : pnpm + Turborepo.
- Frontend : Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS v4, Radix UI (composants shadcn/ui réhabillés par nos tokens), Framer Motion, TanStack Query, Zustand, cmdk (palette de commandes), CodeMirror 6 sur mobile et Monaco en import dynamique sur desktop.
- Backend : Route Handlers Next.js + worker Node (BullMQ sur Redis) pour les tâches longues : médias, indexation, builds, exécutions.
- Données : Supabase (PostgreSQL, Auth, Row Level Security, Storage, Realtime) + pgvector. Migrations SQL versionnées dans `packages/db/migrations`.
- IA : Vercel AI SDK + couche maison `packages/ai` (adapters, router, modération). Streaming SSE.
- Paiements : Stripe (cartes) + un agrégateur Mobile Money configurable (CinetPay, Paystack ou Flutterwave) pour Orange Money, MTN et Wave. Webhooks signés et idempotents.
- Sandbox : conteneurs éphémères isolés (fournisseur de sandbox tiers au début, Docker + gVisor ensuite). Aucune exécution de code utilisateur sur le serveur web.
- Tests : Vitest, Testing Library, Playwright (e2e en viewport mobile et desktop), axe-core (accessibilité).
- Qualité : ESLint, Prettier, Husky + lint-staged, GitHub Actions.
- Observabilité : Sentry, logs structurés (pino), événements d’usage en base (`usage_events`).
- Polices : Geist Sans, Geist Mono et Instrument Serif, auto-hébergées via `next/font` (aucune requête externe).

---

## Partie 3 — Architecture

```
Client (PWA Next.js)
   │  SSE / Realtime
   ▼
API (Route Handlers) ── Auth + RLS (Supabase)
   │
   ├─ Gateway IA (packages/ai)
   │    ├─ Capability Registry
   │    ├─ Router (tâche, coût, latence, mode de contenu)
   │    ├─ Fallback + retry + circuit breaker
   │    └─ Adapters : OpenAI, Anthropic, Google, Mistral, DeepSeek,
   │       Qwen, Groq, OpenRouter, compatibles OpenAI
   ├─ Couche de modération (mode Standard / mode Libre)
   ├─ Billing (crédits, quotas, abonnements, webhooks)
   └─ File de jobs ──► Worker (médias, indexation, builds, sandbox)
```

Structure du dépôt :

```
aldetic/
├─ apps/
│  ├─ web/        Next.js : interface + API
│  └─ worker/     tâches longues
├─ packages/
│  ├─ ui/         design system : tokens + composants
│  ├─ ai/         gateway, adapters, router, modération
│  ├─ db/         migrations SQL, types, tests RLS
│  ├─ billing/    crédits, plans, paiements
│  └─ config/     eslint, tsconfig, features.ts
├─ docs/          LIVRE.md, ARCHITECTURE.md, CHANGELOG.md, screens/
├─ AGENTS.md
└─ .env.example
```

Contrat commun à tous les fournisseurs :

```ts
interface ProviderAdapter {
  id: string;
  listModels(): Promise<ModelInfo[]>;
  stream(req: ChatRequest): AsyncIterable<ChatChunk>;
  complete(req: ChatRequest): Promise<ChatResponse>;
  health(): Promise<HealthStatus>;
}

interface ModelInfo {
  id: string;
  provider: string;
  contextWindow: number;        // valeur vérifiée, jamais supposée
  modalitiesIn: string[];
  modalitiesOut: string[];
  pricing: { inputPer1M: number; outputPer1M: number } | null;
  capabilities: string[];       // tools, vision, reasoning, json
  contentPolicy: 'standard_only' | 'mature_allowed';
  status: 'connected' | 'unconfigured' | 'down';
  verifiedAt: string;
}
```

Ajouter un fournisseur, un modèle ou un outil = ajouter un adapter ou une ligne de registre. Aucune réécriture du reste de l’application.

---

## Partie 4 — Design system (priorité absolue)

### 4.1 Principes
1. Calme, dense, précis : une interface d’outil professionnel, sobre et premium. S’inspirer de l’esprit des meilleurs outils, sans copier leurs interfaces.
2. Une seule couleur d’accent (or champagne), utilisée avec parcimonie : action principale, focus, état actif.
3. La hiérarchie vient de la typographie et de l’espace, pas des bordures ni des ombres.
4. Tout est aligné sur une grille de 4 px.
5. Chaque écran possède trois états conçus : chargement (skeleton), vide (message utile + action), erreur (cause + action).
6. Mouvement fonctionnel : 120 à 240 ms, courbe `cubic-bezier(0.2, 0, 0, 1)`, respect de `prefers-reduced-motion`.
7. Aucun emoji dans l’interface. Icônes Lucide uniquement, trait 1,5 px, tailles 16 et 20 px.

### 4.2 Tokens
Tout est défini en variables CSS dans `packages/ui/tokens.css`. Aucune valeur de couleur ou d’espacement en dur ailleurs.

```css
:root[data-theme=dark] {
  --bg-0: #0A0A0B;   /* fond de l'application */
  --bg-1: #111113;   /* panneaux, sidebar */
  --bg-2: #17171A;   /* cartes, champs */
  --bg-3: #1E1E22;   /* survol */
  --line: #26262B;
  --line-strong: #34343B;
  --text-0: #F4F4F5;
  --text-1: #A1A1AA;
  --text-2: #80808A;
  --accent: #D4AF6A;
  --accent-soft: rgba(212, 175, 106, 0.12);
  --silver: #C9CDD3;
  --success: #3FB68B;
  --warning: #E0A23B;
  --danger: #E5584F;
  --info: #5B9DF0;
}
:root[data-theme=light] {
  --bg-0: #FAFAF8;  --bg-1: #FFFFFF;  --bg-2: #F4F4F1;  --bg-3: #ECECE7;
  --line: #E7E5E0;  --line-strong: #D4D2CB;
  --text-0: #141415; --text-1: #52525B; --text-2: #6B6B75;
  --accent: #8F6B2A; --accent-soft: rgba(143, 107, 42, 0.10);
}
```

- Typographie : interface en Geist Sans, code en Geist Mono, titres éditoriaux (Home, pages vides, titres de rapports) en Instrument Serif. Échelle 12 / 13 / 14 (base) / 16 / 20 / 24 / 32 / 48 px. Seulement trois graisses : 400, 500, 600.
- Espacement : 4, 8, 12, 16, 24, 32, 48, 64 px.
- Rayons : 6 px (contrôles), 10 px (cartes), 16 px (modales), cercle pour les avatars.
- Ombres : aucune par défaut. Uniquement sur les surfaces flottantes : `0 8px 32px rgba(0,0,0,0.45)`.
- Focus : anneau 2 px `--accent`, décalage 2 px, toujours visible au clavier.
- Contraste : AA minimum partout, vérifié avec axe-core.
- Thème sombre par défaut, thème clair en option, suivi de la préférence système.

### 4.3 Mise en page et navigation
- Desktop (>=1024 px) : sidebar 248 px repliable en rail de 56 px, barre supérieure 48 px, palette de commandes Ctrl/Cmd + K. Colonne de lecture du chat limitée à 760 px ; espaces de travail en pleine largeur.
- Tablette (640 à 1023 px) : rail de 56 px, panneau en superposition au toucher.
- Mobile (<640 px) : barre de navigation basse à 5 entrées (Accueil, Chat, Code, Projets, Plus). Feuille « Plus » liste tous les modules par groupe. Zone de saisie collée en bas avec gestion de la zone sûre, cibles tactiles de 44 px minimum. Workspace de code en onglets (Fichiers, Éditeur, Aperçu, Terminal).

Regroupement des 27 espaces :
- Créer : Chat, Code, Builder, Deep Research.
- Médias : Image, Vidéo, Audio, Voix, Musique, Documents.
- Intelligence : Model Center, Agent Studio, Knowledge & Memory, Data, Translate, Browser.
- Automatiser : Workflow, Automation, Deploy.
- Collaborer : Team, Project Manager.
- Plateforme : API Center, Security, Analytics, Settings, Admin.

L’accueil est l’Intelligence Core.

### 4.4 Composants obligatoires (packages/ui)
Button, IconButton, Input, Textarea auto-extensible, Select, Combobox, Switch, Tabs, Tooltip, Dialog, Sheet, Popover, DropdownMenu, CommandPalette, Toast, Badge, StatusBadge, Avatar, Skeleton, EmptyState, ErrorState, DataTable, Chart (Recharts habillé par les tokens), CodeBlock (Shiki, bouton copier), rendu Markdown sécurisé, FileTree, DiffViewer, ModelPicker, CreditMeter, UsageBar.

Tous montrés dans `/dev/components` avec leurs états.

### 4.5 Intelligence Core
Composant `<IntelligenceCore state size />`. SVG ou Canvas 2D léger (pas de WebGL sur mobile) : anneau fin, noyau, au plus 24 particules en orbite, en or et argent.
États : `idle, thinking, researching, coding, creating, executing, reviewing, completed, error`. Piloté par un store `useCoreState` alimenté uniquement par des événements réels du backend. Interdit d’animer sans événement. `prefers-reduced-motion` => rendu statique + libellé. 60 fps desktop, 30 fps max mobile, pause onglet caché.

### 4.6 Écrans clés
- **Home** : Core (160 px), champ de saisie principal, reprise des dernières conversations/projets (données réelles), solde de crédits.
- **Chat** : colonne 760 px, réponses IA pleine largeur, message utilisateur en bulle discrète. Zone de saisie : pièces jointes, ModelPicker, sélecteur d’agent, outils, bascule Standard/Libre. Estimation du coût. Actions message (copier, régénérer, éditer, branche). Streaming fluide, bouton Stop.
- **Model Center** : tableau dense, panneau de détail, filtres, comparateur 2-4 modèles, statut connexion réel, coût/M tokens, date vérification. Arena (2 modèles anonymes, vote enregistré).
- **Workspace Code/Builder** : 3 zones (conversation agent 360px, fichiers+éditeur, aperçu+terminal+logs). Diffs acceptables fichier par fichier. Snapshots et rollback.
- **Abonnement** : comparaison plans, bascule 1/3/12 mois, solde, historique, factures.

### 4.7 Liste de contrôle « pas moche » (bloquante)
- [ ] Aucune couleur, aucun espacement ni rayon hors tokens.
- [ ] Alignement grille 4 px.
- [ ] Pas plus de deux graisses par écran.
- [ ] Pas de grandes cartes répétitives, pas de dégradé plein écran, pas d’ombre par défaut.
- [ ] États chargement, vide, erreur conçus.
- [ ] Testé à 360, 768 et 1440 px, sans débordement horizontal.
- [ ] axe-core : 0 violation, navigation clavier complète, focus visible.
- [ ] Lighthouse mobile : Performance ≥ 85, Accessibilité ≥ 95.
- [ ] Captures Playwright des trois largeurs dans `docs/screens/lot-N/`.

### 4.8 Performance
JS initial route chat ≤ 180 Ko gzip. Éditeur, graphiques, workflows en import dynamique. Images via `next/image`. PWA (manifest, service worker, cache coquille). Reprise du streaming après coupure (id de reprise).

---

## Partie 5 — Modules du cœur
(5.1 Chat, 5.2 Gateway IA & Model Center, 5.3 Agent Studio, 5.4 AI Code & Builder, 5.5 Deep Research, 5.6 Knowledge & Memory, 5.7 Studios multimédia) — voir spécification complète fournie par le fondateur. Points clés : données réelles uniquement, streaming SSE avec reprise, diffs validables, sandbox isolé, citations sourcées, RAG pgvector, fournisseurs médias réels ou BLOQUÉ.

## Partie 6 — Modes de contenu : Standard et Libre
- Standard : par défaut, modération complète.
- Libre : réservé abonnés Premium majeurs (>=3 mois), consentement versionné, âge vérifié, pays autorisés. Routage limité aux modèles `mature_allowed` (open-weight). Jamais OpenAI/Anthropic/Google en mode Libre. Si aucun modèle compatible : BLOQUÉ.
- Limites absolues non désactivables (mineurs, deepfakes réels, armes CBRN/explosifs, malware/exploits, terrorisme, doxxing/harcèlement, fraude, automutilation). Modération hard-block entrée+sortie, journalisation `moderation_events`, suspension auto après 3 blocages sévères/30j.
- Feature flag global/pays pour désactiver sans redéploiement. Validation juridique avant ouverture publique.

## Partie 7 — Abonnements, crédits et paiements
- Plans : Free (0), Starter (5$/mo), Pro (19$/mo), Ultra (49$/mo). Périodes 1/3/12 mois. Affichage USD/EUR/XOF.
- `credit_ledger` append-only (grant/purchase/hold/capture/release/refund). Estimation avant action coûteuse, hold/capture/release.
- Stripe + Mobile Money (CinetPay/Paystack/Flutterwave) pour Orange/MTN/Wave. Webhooks signés, idempotents.

## Partie 8 — Données et sécurité
- Tables : identité, conversations, IA, projets, connaissances, médias, facturation, conformité, développeurs, automatisation (voir détail livre).
- RLS sur toutes les tables. Rôles org Owner/Admin/Developer/Member/Viewer. platform_admins en base. Audit log. Secrets serveur uniquement. Zod partout. XSS/CSRF/CSP/rate limit. SSRF protection. Export/suppression compte.

## Partie 9 — Modules de la plateforme
API Center, Workflows/Automation, Analytics (données réelles uniquement), Admin Control Center, puis Translate/Data/Browser/Deploy/Team/Project Manager selon statuts.

## Partie 10 — Plan de livraison
- Lot 0 — Fondations du dépôt
- Lot 1 — Identité, organisations, navigation
- Lot 2 — Intelligence (gateway, chat, Model Center, crédits)
- Lot 3 — Monétisation et modes
- Lot 4 — Développement (workspace, AI Code, Builder, sandbox)
- Lot 5 — Agents, recherche, connaissances
- Lot 6 — Médias
- Lot 7 — Plateforme et production

Chaque lot : preuve vérifiable, tests verts, captures, changelog, commit conventionnel, push.

## Partie 11 — Critères d’acceptation globaux
(18 critères : auth, isolation données, persistance conversations, fournisseur IA réel, router, crédits, fichiers, AI Code/Builder, tests réels, médias réels, permissions serveur, aucune clé exposée, mode Libre conforme, UI mobile/4.7, observabilité, export/suppression, quotas, documentation.)

## Partie 12 — Livrables
`docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/PROVIDERS.md`, `docs/API.md`, `docs/DEPLOY.md`, `docs/SECURITY.md`, `docs/FEATURES.md`, `docs/ADMIN_GUIDE.md`, `docs/USER_GUIDE.md`, `docs/CHANGELOG.md`.

## Annexe A — Prompt de lancement pour OpenCode
Lis intégralement docs/LIVRE.md. Crée AGENTS.md, puis docs/ARCHITECTURE.md et docs/PLAN.md. Exécute ensuite les lots 0 à 7 dans l'ordre, sans me poser de questions. Pour chaque lot : implémente, lance typecheck, lint, tests et build, joue les tests e2e, valide la liste de contrôle 4.7, enregistre les captures dans docs/screens/lot-N/, mets à jour docs/CHANGELOG.md et docs/FEATURES.md, puis fais un commit conventionnel et un git push. Si une clé, un compte ou une autorisation manque, prépare l'intégration, marque la fonctionnalité BLOQUÉ avec la raison et continue. N'affiche jamais une fonctionnalité comme opérationnelle si elle n'a pas été testée. Ne modifie rien en dehors du lot en cours.

## Annexe B — Variables d’environnement (.env.example)
(Voir `.env.example` à la racine du dépôt.)

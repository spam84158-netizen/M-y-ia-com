# API — ALDETIC IA

> Routes implémentées dans `apps/web/src/app/api`. Toutes les entrées sont validées avec Zod. Aucune réponse simulée.

## Routes publiques

| Méthode | Route | Description | Réponse |
|---|---|---|---|
| `GET` | `/api/health` | Santé du service et état réel des providers IA. | JSON |
| `GET` | `/api/models` | Modèles du registre avec statut `connected`/`unconfigured`/`down`. | JSON |
| `GET` | `/api/integrations` | Présence des variables d’environnement (booléens uniquement). | JSON |
| `GET` | `/api/billing/config` | Plans, périodes, devise de référence et état des processeurs. | JSON |
| `GET` | `/api/research` | Fournisseurs de recherche disponibles (noms + statut). | JSON |

## Routes IA (SSE)

| Méthode | Route | Entrée | Sortie |
|---|---|---|---|
| `POST` | `/api/chat` | `messages`, `model?`, `mode`, `temperature?`, `task` | `text/event-stream` (`meta`, `text`, `error`, `done`) |
| `POST` | `/api/research` | `query`, `model?`, `mode` | `text/event-stream` (`meta`, `sources`, `notice`, `text`, `error`, `done`) |
| `POST` | `/api/agents/run` | `objective`, `model?`, `mode` | `text/event-stream` (`meta`, `text`, `error`, `done`) |
| `POST` | `/api/compare` | `prompt`, `models: [idA, idB]`, `mode` | `text/event-stream` événements `slot: A\|B` (`meta`, `text`, `error`, `done`) |

Le mode `libre` est refusé côté serveur tant que les conditions d’accès (âge, abonnement, consentement, fournisseur `mature_allowed`) ne sont pas vérifiées. Les catégories absolues sont bloquées en entrée et en sortie (`packages/ai/src/moderation.ts`).

## Routes compte

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/auth/config` | Indique si Supabase est configuré. |
| `GET` | `/api/auth/session` | Session réelle via Supabase Auth. |
| `POST` | `/api/auth/sign-in` | Connexion e-mail/mot de passe. |
| `POST` | `/api/auth/sign-up` | Création de compte. |
| `POST` | `/api/auth/sign-out` | Fermeture de session. |
| `GET` | `/api/auth/oauth/[provider]` | Démarrage du flux OAuth (`google`, `github`). |
| `GET` | `/auth/callback` | Callback OAuth Supabase. |
| `GET` | `/api/account` | Identité Supabase de l’utilisateur connecté. |
| `PATCH` | `/api/account` | Mise à jour `email` et/ou `password` (8–128 caractères). |

Ces routes renvoient `503` avec une raison explicite quand Supabase n’est pas configuré. Elles ne renvoient jamais de clé ni de secret.

## Limites connues

- Aucun jeton développeur n’est émis : le stockage haché, les scopes et la rotation ne sont pas implémentés (`/api-center`).
- Aucun webhook de paiement n’est exposé : Stripe/Mobile Money ne sont pas configurés.
- `credit_ledger` n’est pas migré : aucun solde n’est renvoyé.
- La reprise de streaming après coupure n’est pas encore implémentée (pas d’identifiant de reprise).

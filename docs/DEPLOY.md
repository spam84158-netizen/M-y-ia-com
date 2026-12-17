# DÉPLOIEMENT — ALDETIC IA

## État actuel

- **Préparé** : code, configuration, CI GitHub Actions, healthcheck, manifeste PWA, documentation d’environnement.
- **Non déployé depuis cet appareil** : le push GitHub échoue faute d’identifiants (`could not read Username for 'https://github.com'`), et `gh auth status` indique l’absence de connexion.
- **Non opérationnel en production** : aucune clé IA, aucun projet Supabase, aucun processeur de paiement et aucun Redis/Sandbox n’ont été fournis.

## Procédure (environnement standard)

1. Configurer l’authentification Git (HTTPS avec token ou SSH) sur la machine de déploiement.
2. Vérifier l’état Git : `git status`, `git log --oneline -5`. Ne jamais forcer un push.
3. Installer : `pnpm install --frozen-lockfile`.
4. Contrôles complets : `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.
5. E2E : `pnpm test:e2e` (navigateurs Playwright requis).
6. Renseigner les variables de `.env.example` dans l’hébergeur (jamais dans le dépôt).
7. Déployer le web sur Vercel (Next.js 15) et le worker sur un hôte Node avec Redis.
8. Vérifier `GET /api/health` et `GET /api/integrations` sur l’URL deployée.
9. Exécuter un test d’acceptation réel par intégration avant de passer le module en `BRANCHÉ` puis `OPÉRATIONNEL`.

## Points de contrôle

- `/api/health` : service up, providers listés avec leur statut réel.
- `/api/models` : aucun modèle marqué `connected` sans clé serveur.
- `/settings/status` : statuts alignés sur `packages/config/src/features.ts`.
- `/api-center` : variables attendues présentes/absentes, sans valeurs.
- `/settings/billing` : plans USD affichés, aucun solde ni facture inventé.

## Blocages à lever par une action humaine autorisée

- Projet Supabase + OAuth Google/GitHub (`docs/AUTH.md`).
- Clé(s) fournisseur IA (`docs/PROVIDERS.md`).
- Comptes Stripe et/ou Mobile Money + webhooks signés.
- Redis managé, sandbox isolé, Sentry.
- Identifiants Git pour le push et configuration CI de l’hébergeur.

Aucune clé, aucun compte et aucune autorisation n’ont été créés automatiquement.

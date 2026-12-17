# SÉCURITÉ — ALDETIC IA

## Frontière de confiance

- Les secrets sont lus uniquement dans les Route Handlers et le worker via `process.env`.
- Le navigateur ne reçoit que les variables `NEXT_PUBLIC_*` nécessaires (URL/anon key Supabase).
- `GET /api/integrations` n’expose que des booléens de présence.
- Les entrées API sont validées avec Zod ; `packages/ai/src/moderation.ts` applique les interdits absolus en entrée et en sortie.

## Règles en vigueur

- Mode Libre refusé côté serveur tant que l’âge, l’abonnement, le consentement et un fournisseur `mature_allowed` ne sont pas vérifiés.
- Aucun code utilisateur n’est exécuté sur le serveur web ; le sandbox reste BLOQUÉ sans fournisseur isolé.
- Aucune clé API développeur n’est émise sans stockage haché et scopes serveur.
- Les autorisations d’administration doivent être décidées par `public.is_admin()` en base, jamais par un champ client.

## À faire avant production

- RLS sur toutes les tables Supabase et tests RLS (`packages/db`).
- Journalisation structurée des événements de modération et d’usage.
- Rate limiting, CSP, CSRF et protection SSRF.
- Rotation des clés et chiffrement AES-256-GCM des secrets stockés (`MASTER_ENCRYPTION_KEY`).
- Audit de sécurité indépendant avant ouverture du mode Libre.

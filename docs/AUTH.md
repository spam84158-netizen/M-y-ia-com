# AUTH — ALDETIC IA

> État réel au 2026-12-17. Aucun secret n'est stocké dans le dépôt.

## Principe

L'authentification est implémentée côté serveur avec **Supabase Auth** (`@supabase/ssr`) :

- `POST /api/auth/sign-up` — inscription e-mail + mot de passe (Zod).
- `POST /api/auth/sign-in` — connexion e-mail + mot de passe (Zod).
- `POST /api/auth/sign-out` — déconnexion de la session cookies.
- `POST /api/auth/oauth/google` et `POST /api/auth/oauth/github` — démarrage du flux OAuth (retour `url` à ouvrir).
- `GET /auth/callback` — échange du code OAuth contre une session.
- `GET /api/auth/config` — statut réel de configuration, sans secret.
- `/login` — interface réelle, désactivée honnêtement si Supabase n'est pas configuré.

Le middleware `apps/web/src/middleware.ts` rafraîchit les cookies de session à chaque requête.

## Variables requises

Copier `.env.example` vers `.env.local` et renseigner :

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key-publique>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`SUPABASE_SERVICE_ROLE_KEY` reste **serveur uniquement** et n'est pas utilisé par ces routes.

## Configuration Supabase (action humaine autorisée)

1. Créer un projet Supabase.
2. Authentication → Providers → activer **Email**, **Google** et **GitHub**.
3. Authentication → URL Configuration :
   - Site URL : valeur de `NEXT_PUBLIC_APP_URL`.
   - Redirect URLs : `<APP_URL>/auth/callback` (ajouter aussi la URL de production).
4. Google/GitHub : créer les OAuth apps dans les comptes officiels, copier les Client ID/Secret dans Supabase (pas dans ce dépôt).
5. Redémarrer l'app. `/api/auth/config` doit afficher `supabase: "connected"`.

## Statut

- Code : **DÉVELOPPÉ**.
- Runtime : **BLOQUÉ** tant que `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` ne sont pas fournis.
- Aucun compte, session ou e-mail n'est simulé. Aucun secret n'est exposé au navigateur.

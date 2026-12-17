# ADMIN — comptes administrateurs demandés

## Demande

Les adresses suivantes doivent être reconnues comme comptes admin de l’application :

- `mael91420@gmail.com`
- `spam84158@gmail.com`

## Règle impérative

L’accès admin est décidé **uniquement** par `public.is_admin()` côté Supabase, après vérification de la session serveur (`apps/web/src/app/api/admin/route.ts` et `apps/web/src/lib/admin/access.ts`).

Il est interdit de :

- ajouter une liste d’e-mails dans le frontend ;
- utiliser un champ de profil ou un booléen client ;
- remplacer `public.is_admin()` par une variable d’environnement ou un allowlist applicatif.

## Action nécessaire (Lovable / Supabase)

1. Confirmer les deux comptes dans Supabase Auth (e-mail vérifié).
2. Faire évoluer `public.is_admin()` dans la base pour autoriser ces utilisateurs confirmés. La base est gérée par Lovable : ne pas éditer `supabase/migrations/` ni `drizzle/` à la main.
3. Redéployer, puis vérifier `GET /api/admin` avec une session authentifiée : `allowed: true` uniquement si la session serveur et le RPC base le confirment.

## État réel

**BLOQUÉ** : aucun projet Supabase, aucun accès à la base et aucune clé service role n’ont été fournis sur cet appareil. Aucun droit admin n’a été ajouté dans le code, aucun résultat n’a été simulé. Tant que la condition ci-dessus n’est pas remplie, `/api/admin` continue de répondre `allowed: false` avec une raison explicite.

# CLOUDFLARE — double configuration de déploiement

## Principe

Une seule application, deux cibles indépendantes :

| Cible | Commande | Fichiers | État |
|---|---|---|---|
| Initiale (Next.js / Node, Vercel ou hôte standard) | `pnpm build` puis `pnpm --filter @aldetic/web start` | `turbo.json`, `apps/web/next.config.ts`, scripts `build`/`start` existants | **Conservée à l’identique** |
| Cloudflare Workers | `pnpm build:cloudflare`, `pnpm preview:cloudflare`, `pnpm deploy:cloudflare` | `apps/web/open-next.config.ts`, `apps/web/wrangler.jsonc`, scripts suffixés `:cloudflare` | Ajoutée sans remplacer la première |

Les deux configurations coexistent : aucun fichier existant n’a été supprimé ou réécrit pour Cloudflare, et le déploiement initial reste disponible à tout moment.

## Compatibilité vérifiée

- Next.js installé : **15.5.31** (`next@^15.3.2`).
- `@opennextjs/cloudflare@1.21.1` : peer `next >=15.5.31 <16` → compatible.
- Peer requis : `wrangler@^4.160.1` (installé comme devDependency de `apps/web` uniquement).
- Aucun `export const runtime = 'edge'` dans `apps/web/src` (les routes utilisent `nodejs`, pris en charge avec le flag `nodejs_compat`).
- Worker cible : **`allwork-ai`** (défini dans `wrangler.jsonc`).

## Fichiers ajoutés

- `apps/web/open-next.config.ts` — config OpenNext Cloudflare, sans cache R2 (aucun bucket fourni).
- `apps/web/wrangler.jsonc` — Worker `allwork-ai`, `.open-next/worker.js`, assets `.open-next/assets`, flags `nodejs_compat` et `global_fetch_strictly_public`.
- `apps/web/cloudflare/.dev.vars.example` — modèle local pour `preview`, jamais de valeur réelle.
- `docs/CLOUDFLARE.md` — présente documentation.

> Les CLI OpenNext/Wrangler attendent `open-next.config.ts` et `wrangler.jsonc` à la racine de l’app Next.js. L’isolation est donc assurée par les noms de scripts suffixés `:cloudflare`, par ce document et par le dossier `cloudflare/` pour les variables locales — sans modifier `next.config.ts` ni le comportement du build initial.

## Commandes

Depuis la racine du dépôt :

```bash
pnpm install --frozen-lockfile
pnpm build:cloudflare      # opennextjs-cloudflare build
pnpm preview:cloudflare    # build + serveur local dans le runtime Workers
pnpm deploy:cloudflare     # build + déploiement sur le Worker allwork-ai
```

Équivalents dans `apps/web` : `build:cloudflare`, `preview:cloudflare`, `deploy:cloudflare`.

## Variables d’environnement et secrets

- Aucune valeur de secret n’est présente dans ces fichiers, ni dans le dépôt.
- Les variables serveur déjà listées dans `.env.example` doivent être fournies côté Cloudflare :
  - en production : `wrangler secret put NOM` ou tableau de bord Cloudflare (jamais dans Git) ;
  - en local : copier `apps/web/cloudflare/.dev.vars.example` vers `apps/web/cloudflare/.dev.vars` (fichier ignoré par Git).
- Les variables `NEXT_PUBLIC_*` doivent être définies **avant** le build Cloudflare.
- Aucun bucket R2 n’étant configuré, le cache incrémentiel reste le repli par défaut d’OpenNext ; aucune donnée de cache n’est inventée.

## Déploiement et vérification

Après un déploiement réel :

```bash
curl https://allwork-ai.<votre-sous-domaine>.workers.dev/api/health
curl https://allwork-ai.<votre-sous-domaine>.workers.dev/api/integrations
```

Contrôles attendus : `/api/health` répond, `/api/integrations` n’expose que des booléens, `/settings/status` reflète `packages/config/src/features.ts`.

## État réel sur cet appareil (Android / Termux, ARM64)

- `pnpm install --frozen-lockfile` : échec du script natif `workerd` (`Unsupported platform: android arm64 LE`). Contournement réel : `pnpm install --frozen-lockfile --ignore-scripts` → **RÉUSSI**.
- `pnpm -r --workspace-concurrency=1 run typecheck` : **RÉUSSI** (y compris `open-next.config.ts`).
- `pnpm -r --workspace-concurrency=1 run lint` : **RÉUSSI**.
- `pnpm -r --workspace-concurrency=1 run build` (configuration initiale) : **RÉUSSI**, 39 routes générées + worker.
- `pnpm build:cloudflare` : **ÉCHEC sur la plateforme**, avant tout code applicatif : `@ast-grep/napi@0.45.3` ne fournit aucun binaire `android-arm64` et aucun paquet WASI de repli n’est publié (`@ast-grep/napi-wasm32-wasi` introuvable).
- `wrangler --version` / `wrangler whoami` : **ÉCHEC** sur `workerd@1.20261210.1` (`Unsupported platform: android arm64 LE`).
- Aucune variable `CF_API_TOKEN` / `CLOUDFLARE_API_TOKEN`, aucun profil `~/.config/.wrangler` : **aucune authentification Cloudflare**.
- En conséquence, `preview:cloudflare` et `deploy:cloudflare` sont **BLOQUÉS ici**. Aucun déploiement sur `allwork-ai` n’a été effectué ni simulé. À exécuter en CI Linux x64/macOS avec `CLOUDFLARE_API_TOKEN` (scope Workers Scripts:Edit) et `CLOUDFLARE_ACCOUNT_ID`, puis vérifier le retour de l’API Cloudflare.

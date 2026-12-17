# INTÉGRATIONS — ALDETIC IA

## Principe de configuration

Toutes les intégrations sont activées par variables d’environnement serveur déclarées dans `.env.example`. Aucune valeur n’est commitée, affichée dans le navigateur ou journalisée. `GET /api/integrations` renvoie uniquement `configured: true|false` par variable.

## Fournisseurs IA

Au moins une clé parmi `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`, `MISTRAL_API_KEY`, `DEEPSEEK_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `CEREBRAS_API_KEY`, `TOGETHER_API_KEY`, `FIREWORKS_API_KEY`. Voir `docs/PROVIDERS.md`.

Sans clé, les routes IA renvoient une erreur `503` explicite : aucun texte n’est généré localement pour simuler un modèle.

## Recherche web

Une seule clé active suffit : `TAVILY_API_KEY`, `BRAVE_SEARCH_API_KEY` ou `SERPER_API_KEY`. Le premier fournisseur configuré est utilisé. Sans clé, `/research` indique qu’aucune source vérifiée n’est disponible et ne fabrique pas de citations.

## Médias

- **Génération image** : `HF_API_TOKEN` (quota gratuit Hugging Face Inference selon le compte) ou `OPENAI_API_KEY`. Modèles optionnels : `HF_IMAGE_MODEL`.
- **Génération vidéo** : `HF_API_TOKEN` avec `HF_VIDEO_MODEL`, ou `REPLICATE_API_TOKEN` avec `REPLICATE_VIDEO_MODEL`.
- **Génération musicale** : `HF_API_TOKEN` avec `HF_MUSIC_MODEL`, ou `REPLICATE_API_TOKEN` avec `REPLICATE_MUSIC_MODEL`.
- **Transcription serveur** : `HF_API_TOKEN` avec `HF_TRANSCRIPTION_MODEL` (repli quand `SpeechRecognition` n’existe pas dans le navigateur).
- **Knowledge / RAG** : `OPENAI_API_KEY` + `OPENAI_EMBEDDING_MODEL` pour les embeddings ; sans clé, la recherche lexicale locale reste réelle et les embeddings restent BLOQUÉS.

Sans ces variables, `/api/integrations/media` indique `available: false` avec une raison. L’édition d’image, la synthèse vocale, la transcription navigateur et la génération de documents TXT/MD/JSON/HTML restent disponibles localement, sans secret.

## Authentification

`NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` sont requis. `SUPABASE_SERVICE_ROLE_KEY` reste exclusivement serveur. Voir `docs/AUTH.md`.

## Paiements

`STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` pour les cartes, ou `MOBILE_MONEY_PROVIDER` + `MOBILE_MONEY_API_KEY` + `MOBILE_MONEY_WEBHOOK_SECRET` pour Mobile Money. Tant qu’aucun processeur n’est configuré, la page `/settings/billing` affiche les plans publics mais aucun bouton de paiement.

## Infrastructure

- `REDIS_URL` : active les jobs BullMQ du worker.
- `SANDBOX_PROVIDER_API_KEY` : nécessaire à l’exécution isolée du code.
- `MASTER_ENCRYPTION_KEY` : chiffrement des clés stockées en base (BYOK).
- `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` : observabilité.

## Vérification

1. Copier `.env.example` vers `.env.local` (web) et `.env` (worker).
2. Renseigner uniquement les variables des intégrations réellement souscrites.
3. Redémarrer le serveur.
4. Ouvrir `/api/health` et `/api/integrations` : seuls les statuts doivent changer.
5. Ne jamais coller une valeur de secret dans un ticket, un log ou un commit.

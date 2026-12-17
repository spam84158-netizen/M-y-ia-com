# PROVIDERS — ALDETIC IA

> État réel au 2026-12-17. Aucun secret n'est stocké dans le dépôt.

## Principe

- Les fournisseurs IA sont intégrés via des adapters (`packages/ai/src/adapters`).
- Le statut affiché est **réel** : `connected` = variable d'environnement présente côté serveur ; `unconfigured` = absente ; `down` = erreur de santé vérifiée.
- Aucune clé n'est inventée, volée, ni contournée. Les intégrations sont prêtes ; l'activation se fait par variables d'environnement.

## Fournisseurs supportés (code prêt)

| Fournisseur | Variable | Base / type | Statut code | Statut runtime |
|---|---|---|---|---|
| OpenAI | `OPENAI_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |
| Anthropic | `ANTHROPIC_API_KEY` | Messages API | Adapter prêt | BLOQUÉ sans clé |
| Google Gemini | `GOOGLE_API_KEY` | OpenAI-compatible endpoint | Adapter prêt | BLOQUÉ sans clé |
| Mistral | `MISTRAL_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |
| Groq | `GROQ_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |
| DeepSeek | `DEEPSEEK_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |
| OpenRouter | `OPENROUTER_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |
| Cerebras | `CEREBRAS_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |
| Together AI | `TOGETHER_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |
| Fireworks AI | `FIREWORKS_API_KEY` | OpenAI-compatible | Adapter prêt | BLOQUÉ sans clé |

## Comment activer (légal / autorisé)

1. Créer un compte développeur sur le fournisseur choisi.
2. Générer une clé API depuis le tableau de bord officiel du fournisseur.
3. Ajouter la clé dans les variables d'environnement du déploiement (Vercel/serveur), **jamais dans Git**.
4. Redéployer/redémarrer. `/api/models` et `/models` refléteront le statut `connected`.

## Notes importantes

- **Mode Libre** (§6 du livre) : reste BLOQUÉ tant que conditions d'accès (abonnement, âge, consentement) et fournisseur `mature_allowed` ne sont pas configurés. OpenAI/Anthropic/Google ne doivent pas être routés en mode Libre.
- **Coûts** : les prix du registre sont indicatifs (vérifiés à date) et doivent être confirmés avant production.
- **Aucune clé gratuite obtenue automatiquement** : l'environnement d'exécution n'a pas d'identifiants fournisseurs et je ne peux pas créer de comptes/obtenir des clés sans action humaine autorisée. Les endpoints et le routage sont implémentés pour fonctionner dès qu'une clé valide est fournie.

## Options légales identifiées (recherche du 2026-12-17)

Toutes les offres ci-dessous exigent un compte et/ou une clé obtenus par une action humaine autorisée. Les quotas et crédits doivent être revérifiés sur la page officielle au moment de l'activation. Aucun contournement de facturation n'est prévu ni toléré.

### LLMs / multimodal — shortlist recommandée

| Fournisseur | Documentation officielle | OpenAI-compatible | Remarque |
|---|---|---|---|
| Groq | https://console.groq.com/docs | Oui | Très rapide, palier gratuit avec limites (à vérifier). Bon premier fournisseur. |
| Google AI Studio / Gemini | https://ai.google.dev/gemini-api/docs | Endpoint OpenAI-compatible disponible | Palier gratuit limité selon modèles ; multimodal. |
| Mistral | https://docs.mistral.ai | Oui (style OpenAI) | Fournisseur EU, bon pour le français. |
| DeepSeek | https://api-docs.deepseek.com/ | Oui | Coût bas, raisonnement/code. |
| OpenRouter | https://openrouter.ai/docs | Oui | Agrégateur/fallback ; variantes `:free` parfois disponibles. |
| Cerebras | https://inference-docs.cerebras.ai/introduction | Oui | Inférence très rapide. |
| Together AI | https://docs.together.ai/docs/quickstart | Oui | Large catalogue open-weight. |
| Fireworks AI | https://docs.fireworks.ai/getting-started/quickstart | Oui | Modèles open-weight rapides. |
| Cloudflare Workers AI | https://developers.cloudflare.com/workers-ai/ | Partiel (API native) | Allocation gratuite en Neurons/day (à vérifier). |
| OpenAI | https://platform.openai.com/docs | Référence | Pay-as-you-go ; qualité élevée. |
| Anthropic | https://platform.claude.com/docs | Non (API native) | Codage/raisonnement solides. |
| Cohere | https://docs.cohere.com/docs/rate-limits | Non | Clés trial limitées (à vérifier), enterprise/RAG. |
| Hugging Face Inference | https://huggingface.co/docs/inference-providers | Selon provider | Crédits inclus selon plan. |
| Replicate / fal.ai | https://replicate.com/docs · https://fal.ai/docs | Non (API par modèle) | Médias et modèles communautaires. |

> GitHub Models est retiré (30 juillet 2026 selon la documentation GitHub) : ne pas en dépendre.

### Recherche / Deep Research (préparation, non encore branchée)

- Brave Search API — https://brave.com/search/api/ (crédits mensuels annoncés, à vérifier).
- Tavily — https://docs.tavily.com/welcome (plan gratuit annoncé, à vérifier).
- Serper — https://serper.dev/ (requêtes gratuites annoncées, à vérifier).
- Exa — https://docs.exa.ai/reference/getting-started (recherche sémantique).
- Perplexity Search — https://docs.perplexity.ai/docs/search/quickstart (payant, sources).

### Médias (préparation, non encore branchée)

- Images : OpenAI Images, Google Imagen/Gemini, fal.ai, Replicate, Stability (crédits annoncés).
- Audio/voix : ElevenLabs, OpenAI Audio, Google TTS, Deepgram.
- Vidéo : fal.ai, Replicate, Runway, Luma, Pika (disponibilité API à vérifier).
- Documents : bibliothèques open-source `pdf-lib`, `docx`, `pptxgenjs`, `xlsx` — aucune clé requise, à intégrer côté serveur/worker.

### Paiements (Lot 3, non encore branchés)

- Stripe test mode — https://docs.stripe.com/test-mode (clés test + secret webhook).
- CinetPay — https://docs.cinetpay.com/ (merchant + `notify_url`, vérification serveur).
- Paystack — https://paystack.com/docs/api/ (clés + webhook signé).
- Flutterwave — https://developer.flutterwave.com/docs (clés + hash webhook).
- Wave Business Checkout — https://docs.wave.com/business (compte marchand + webhook vérifié).

Règle non négociable : toute confirmation de paiement est vérifiée côté serveur (signature + statut API) et rendue idempotente avant crédit.

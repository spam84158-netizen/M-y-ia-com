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

## Comment activer (légal / autorisé)

1. Créer un compte développeur sur le fournisseur choisi.
2. Générer une clé API depuis le tableau de bord officiel du fournisseur.
3. Ajouter la clé dans les variables d'environnement du déploiement (Vercel/serveur), **jamais dans Git**.
4. Redéployer/redémarrer. `/api/models` et `/models` refléteront le statut `connected`.

## Notes importantes

- **Mode Libre** (§6 du livre) : reste BLOQUÉ tant que conditions d'accès (abonnement, âge, consentement) et fournisseur `mature_allowed` ne sont pas configurés. OpenAI/Anthropic/Google ne doivent pas être routés en mode Libre.
- **Coûts** : les prix du registre sont indicatifs (vérifiés à date) et doivent être confirmés avant production.
- **Aucune clé gratuite obtenue automatiquement** : l'environnement d'exécution n'a pas d'identifiants fournisseurs et je ne peux pas créer de comptes/obtenir des clés sans action humaine autorisée. Les endpoints et le routage sont implémentés pour fonctionner dès qu'une clé valide est fournie.

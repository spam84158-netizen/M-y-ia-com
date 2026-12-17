export type IntegrationGroup =
  | 'IA'
  | 'Recherche'
  | 'Médias'
  | 'Knowledge'
  | 'Workflow'
  | 'Authentification'
  | 'Paiements'
  | 'Infrastructure'
  | 'Observabilité';

export interface IntegrationDefinition {
  id: string;
  name: string;
  group: IntegrationGroup;
  purpose: string;
  envVars: readonly string[];
  docs: string;
}

export interface IntegrationEnvStatus {
  name: string;
  configured: boolean;
}

export interface IntegrationStatus extends Omit<IntegrationDefinition, 'envVars'> {
  envVars: IntegrationEnvStatus[];
  configured: boolean;
}

export type IntegrationEnv = Readonly<Record<string, string | undefined>>;

/**
 * Catalogue des intégrations. Contient uniquement des noms de variables :
 * aucune valeur de secret n'est exposée au client.
 */
export const INTEGRATIONS: readonly IntegrationDefinition[] = [
  {
    id: 'ai',
    name: 'Fournisseurs IA',
    group: 'IA',
    purpose: 'Chat, Code, Builder, Agents et Deep Research via le gateway serveur.',
    envVars: [
      'OPENAI_API_KEY',
      'ANTHROPIC_API_KEY',
      'GOOGLE_API_KEY',
      'MISTRAL_API_KEY',
      'DEEPSEEK_API_KEY',
      'GROQ_API_KEY',
      'OPENROUTER_API_KEY',
      'CEREBRAS_API_KEY',
      'TOGETHER_API_KEY',
      'FIREWORKS_API_KEY',
    ],
    docs: 'docs/PROVIDERS.md',
  },
  {
    id: 'web-search',
    name: 'Recherche web',
    group: 'Recherche',
    purpose: 'Sources vérifiées pour Deep Research (un seul fournisseur actif à la fois).',
    envVars: ['TAVILY_API_KEY', 'BRAVE_SEARCH_API_KEY', 'SERPER_API_KEY'],
    docs: 'docs/PROVIDERS.md',
  },
  {
    id: 'media-image',
    name: 'Génération d’images',
    group: 'Médias',
    purpose: 'Adaptateurs OpenAI Images et Hugging Face Inference (offre gratuite selon quota du fournisseur).',
    envVars: ['OPENAI_API_KEY', 'HF_API_TOKEN', 'HF_IMAGE_MODEL'],
    docs: 'docs/INTEGRATIONS.md',
  },
  {
    id: 'media-video',
    name: 'Génération vidéo',
    group: 'Médias',
    purpose: 'Adaptateurs Hugging Face Inference et Replicate préparés ; aucune génération sans clé.',
    envVars: ['HF_API_TOKEN', 'HF_VIDEO_MODEL', 'REPLICATE_API_TOKEN', 'REPLICATE_VIDEO_MODEL'],
    docs: 'docs/INTEGRATIONS.md',
  },
  {
    id: 'media-music',
    name: 'Génération musicale',
    group: 'Médias',
    purpose: 'Adaptateurs Hugging Face Inference et Replicate préparés ; aucune piste simulée.',
    envVars: ['HF_API_TOKEN', 'HF_MUSIC_MODEL', 'REPLICATE_API_TOKEN', 'REPLICATE_MUSIC_MODEL'],
    docs: 'docs/INTEGRATIONS.md',
  },
  {
    id: 'media-transcription',
    name: 'Transcription serveur',
    group: 'Médias',
    purpose: 'Repli Hugging Face Whisper quand SpeechRecognition n’est pas disponible dans le navigateur.',
    envVars: ['HF_API_TOKEN', 'HF_TRANSCRIPTION_MODEL'],
    docs: 'docs/INTEGRATIONS.md',
  },
  {
    id: 'knowledge-embeddings',
    name: 'Embeddings Knowledge',
    group: 'Knowledge',
    purpose: 'Embeddings OpenAI pour la recherche vectorielle ; repli lexical local sans clé.',
    envVars: ['OPENAI_API_KEY', 'OPENAI_EMBEDDING_MODEL'],
    docs: 'docs/INTEGRATIONS.md',
  },
  {
    id: 'workflow-tools',
    name: 'Outils Workflow',
    group: 'Workflow',
    purpose: 'Les étapes IA passent par le gateway IA env-gaté existant ; aucun outil externe simulé.',
    envVars: ['OPENAI_API_KEY', 'LOVABLE_API_KEY', 'AI_API_KEY'],
    docs: 'docs/INTEGRATIONS.md',
  },
  {
    id: 'supabase',
    name: 'Supabase Auth / données',
    group: 'Authentification',
    purpose: 'Sessions, comptes utilisateurs, RLS et stockage.',
    envVars: ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
    docs: 'docs/AUTH.md',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    group: 'Paiements',
    purpose: 'Paiements par carte et webhooks signés.',
    envVars: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'],
    docs: 'docs/DEPLOY.md',
  },
  {
    id: 'mobile-money',
    name: 'Mobile Money',
    group: 'Paiements',
    purpose: 'Orange Money / MTN / Wave via un agrégateur configurable.',
    envVars: ['MOBILE_MONEY_PROVIDER', 'MOBILE_MONEY_API_KEY', 'MOBILE_MONEY_WEBHOOK_SECRET'],
    docs: 'docs/DEPLOY.md',
  },
  {
    id: 'redis',
    name: 'Redis / BullMQ',
    group: 'Infrastructure',
    purpose: 'Files de jobs pour médias, indexation et tâches longues.',
    envVars: ['REDIS_URL'],
    docs: 'docs/DEPLOY.md',
  },
  {
    id: 'sandbox',
    name: 'Sandbox',
    group: 'Infrastructure',
    purpose: 'Exécution isolée du code utilisateur (jamais sur le serveur web).',
    envVars: ['SANDBOX_PROVIDER_API_KEY'],
    docs: 'docs/DEPLOY.md',
  },
  {
    id: 'encryption',
    name: 'Chiffrement BYOK',
    group: 'Infrastructure',
    purpose: 'Chiffrement AES-256-GCM des clés stockées côté serveur.',
    envVars: ['MASTER_ENCRYPTION_KEY'],
    docs: 'docs/SECURITY.md',
  },
  {
    id: 'observability',
    name: 'Observabilité',
    group: 'Observabilité',
    purpose: 'Erreurs et traces applicatives.',
    envVars: ['SENTRY_DSN', 'NEXT_PUBLIC_SENTRY_DSN'],
    docs: 'docs/DEPLOY.md',
  },
];

export function getIntegrationStatus(env: IntegrationEnv = process.env): IntegrationStatus[] {
  return INTEGRATIONS.map((integration) => {
    const envVars = integration.envVars.map((name) => ({
      name,
      configured: Boolean(env[name]?.trim()),
    }));
    return {
      ...integration,
      envVars,
      configured: envVars.some((item) => item.configured),
    };
  });
}

export function isIntegrationConfigured(id: string, env: IntegrationEnv = process.env): boolean {
  return getIntegrationStatus(env).find((item) => item.id === id)?.configured ?? false;
}

export type IntegrationGroup =
  | 'IA'
  | 'Recherche'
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

export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'groq'
  | 'deepseek'
  | 'openrouter'
  | 'cerebras'
  | 'together'
  | 'fireworks';

export interface ProviderEnv {
  id: ProviderId;
  name: string;
  envVar: string;
  baseUrl: string;
  kind: 'openai-compatible' | 'anthropic' | 'google';
}

export const PROVIDERS: ProviderEnv[] = [
  { id: 'openai', name: 'OpenAI', envVar: 'OPENAI_API_KEY', baseUrl: 'https://api.openai.com/v1', kind: 'openai-compatible' },
  { id: 'anthropic', name: 'Anthropic', envVar: 'ANTHROPIC_API_KEY', baseUrl: 'https://api.anthropic.com/v1', kind: 'anthropic' },
  { id: 'google', name: 'Google', envVar: 'GOOGLE_API_KEY', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', kind: 'openai-compatible' },
  { id: 'mistral', name: 'Mistral', envVar: 'MISTRAL_API_KEY', baseUrl: 'https://api.mistral.ai/v1', kind: 'openai-compatible' },
  { id: 'groq', name: 'Groq', envVar: 'GROQ_API_KEY', baseUrl: 'https://api.groq.com/openai/v1', kind: 'openai-compatible' },
  { id: 'deepseek', name: 'DeepSeek', envVar: 'DEEPSEEK_API_KEY', baseUrl: 'https://api.deepseek.com/v1', kind: 'openai-compatible' },
  { id: 'openrouter', name: 'OpenRouter', envVar: 'OPENROUTER_API_KEY', baseUrl: 'https://openrouter.ai/api/v1', kind: 'openai-compatible' },
  { id: 'cerebras', name: 'Cerebras', envVar: 'CEREBRAS_API_KEY', baseUrl: 'https://api.cerebras.ai/v1', kind: 'openai-compatible' },
  { id: 'together', name: 'Together AI', envVar: 'TOGETHER_API_KEY', baseUrl: 'https://api.together.ai/v1', kind: 'openai-compatible' },
  { id: 'fireworks', name: 'Fireworks AI', envVar: 'FIREWORKS_API_KEY', baseUrl: 'https://api.fireworks.ai/inference/v1', kind: 'openai-compatible' },
];

export function getProvider(id: string): ProviderEnv | undefined {
  return PROVIDERS.find((p) => p.id === id);
}

export function providerApiKey(providerId: string, env: Record<string, string | undefined> = process.env): string | undefined {
  const p = getProvider(providerId);
  if (!p) return undefined;
  const v = env[p.envVar];
  return v && v.trim() ? v.trim() : undefined;
}

export function providerStatus(providerId: string, env: Record<string, string | undefined> = process.env) {
  const p = getProvider(providerId);
  if (!p) return { status: 'down' as const, message: 'Fournisseur inconnu.' };
  const key = providerApiKey(providerId, env);
  if (!key) return { status: 'unconfigured' as const, message: `${p.envVar} absent.` };
  return { status: 'connected' as const, message: `Clé ${p.envVar} configurée (connexion non vérifiée en local).` };
}

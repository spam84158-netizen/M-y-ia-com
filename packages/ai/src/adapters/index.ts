import { OpenAICompatibleAdapter } from './openai-compatible';
import { AnthropicAdapter } from './anthropic';
import type { ProviderAdapter } from '../types';
import { PROVIDERS } from '../env';

export function createAdapter(providerId: string): ProviderAdapter | undefined {
  const p = PROVIDERS.find((x) => x.id === providerId);
  if (!p) return undefined;
  if (p.kind === 'anthropic') return new AnthropicAdapter();
  return new OpenAICompatibleAdapter(p.id, p.name, p.baseUrl, p.envVar);
}

export function getAllAdapters(): ProviderAdapter[] {
  return PROVIDERS.map((p) => createAdapter(p.id)).filter((x): x is ProviderAdapter => Boolean(x));
}

export { OpenAICompatibleAdapter, AnthropicAdapter };

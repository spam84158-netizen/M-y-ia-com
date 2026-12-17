import type { ModelInfo } from './types';

const VERIFIED_AT = '2026-12-17';

/**
 * Registre statique des modèles (Lot 2 bootstrap).
 * - "status" reflète la connectivité réelle au runtime (clé/env).
 * - pricing/context/capabilities: valeurs publiques connues à date de vérification, à confirmer avant mise en prod.
 * - Aucun modèle n'est présenté comme opérationnel sans clé configurée.
 */
export const MODEL_REGISTRY: Omit<ModelInfo, 'status'>[] = [
  {
    id: 'openai/gpt-4o-mini',
    provider: 'openai',
    label: 'GPT-4o mini',
    contextWindow: 128000,
    modalitiesIn: ['text', 'image'],
    modalitiesOut: ['text'],
    pricing: { inputPer1M: 0.15, outputPer1M: 0.6 },
    capabilities: ['chat', 'tools', 'vision', 'json', 'code'],
    contentPolicy: 'standard_only',
    verifiedAt: VERIFIED_AT,
    notes: 'Rapide, coût bas. Nécessite OPENAI_API_KEY.',
  },
  {
    id: 'openai/gpt-4.1-mini',
    provider: 'openai',
    label: 'GPT-4.1 mini',
    contextWindow: 1047576,
    modalitiesIn: ['text', 'image'],
    modalitiesOut: ['text'],
    pricing: { inputPer1M: 0.4, outputPer1M: 1.6 },
    capabilities: ['chat', 'tools', 'vision', 'json', 'code'],
    contentPolicy: 'standard_only',
    verifiedAt: VERIFIED_AT,
    notes: 'Bon compromis qualité/coût. Nécessite OPENAI_API_KEY.',
  },
  {
    id: 'anthropic/claude-3-5-haiku-latest',
    provider: 'anthropic',
    label: 'Claude 3.5 Haiku',
    contextWindow: 200000,
    modalitiesIn: ['text', 'image'],
    modalitiesOut: ['text'],
    pricing: { inputPer1M: 0.8, outputPer1M: 4 },
    capabilities: ['chat', 'tools', 'vision', 'code'],
    contentPolicy: 'standard_only',
    verifiedAt: VERIFIED_AT,
    notes: 'Réponses rapides. Nécessite ANTHROPIC_API_KEY.',
  },
  {
    id: 'google/gemini-2.0-flash',
    provider: 'google',
    label: 'Gemini 2.0 Flash',
    contextWindow: 1048576,
    modalitiesIn: ['text', 'image', 'audio', 'video', 'pdf'],
    modalitiesOut: ['text'],
    pricing: { inputPer1M: 0.1, outputPer1M: 0.4 },
    capabilities: ['chat', 'tools', 'vision', 'json', 'code'],
    contentPolicy: 'standard_only',
    verifiedAt: VERIFIED_AT,
    notes: 'Multimodal. Nécessite GOOGLE_API_KEY.',
  },
  {
    id: 'mistral/mistral-small-latest',
    provider: 'mistral',
    label: 'Mistral Small',
    contextWindow: 128000,
    modalitiesIn: ['text', 'image'],
    modalitiesOut: ['text'],
    pricing: { inputPer1M: 0.1, outputPer1M: 0.3 },
    capabilities: ['chat', 'tools', 'vision', 'json', 'code'],
    contentPolicy: 'standard_only',
    verifiedAt: VERIFIED_AT,
    notes: 'Nécessite MISTRAL_API_KEY.',
  },
  {
    id: 'groq/llama-3.3-70b-versatile',
    provider: 'groq',
    label: 'Llama 3.3 70B (Groq)',
    contextWindow: 128000,
    modalitiesIn: ['text'],
    modalitiesOut: ['text'],
    pricing: { inputPer1M: 0.59, outputPer1M: 0.79 },
    capabilities: ['chat', 'tools', 'json', 'code', 'reasoning'],
    contentPolicy: 'mature_allowed',
    verifiedAt: VERIFIED_AT,
    notes: 'Open-weight via Groq. Nécessite GROQ_API_KEY. Éligible mode Libre uniquement selon politique fournisseur effective.',
  },
  {
    id: 'deepseek/deepseek-chat',
    provider: 'deepseek',
    label: 'DeepSeek Chat',
    contextWindow: 128000,
    modalitiesIn: ['text'],
    modalitiesOut: ['text'],
    pricing: { inputPer1M: 0.27, outputPer1M: 1.1 },
    capabilities: ['chat', 'tools', 'json', 'code', 'reasoning'],
    contentPolicy: 'mature_allowed',
    verifiedAt: VERIFIED_AT,
    notes: 'Nécessite DEEPSEEK_API_KEY. Éligible mode Libre selon politique fournisseur effective.',
  },
  {
    id: 'openrouter/auto',
    provider: 'openrouter',
    label: 'OpenRouter Auto',
    contextWindow: 128000,
    modalitiesIn: ['text', 'image'],
    modalitiesOut: ['text'],
    pricing: null,
    capabilities: ['chat', 'tools', 'vision', 'code'],
    contentPolicy: 'standard_only',
    verifiedAt: VERIFIED_AT,
    notes: 'Routeur OpenRouter. Nécessite OPENROUTER_API_KEY. Pricing variable.',
  },
];

export function getModelDef(modelId: string) {
  return MODEL_REGISTRY.find((m) => m.id === modelId);
}

import type { ModelInfo, RouteDecision, RouteInput } from './types';
import { MODEL_REGISTRY } from './registry';
import { providerStatus } from './env';

export function listModelsWithStatus(env: Record<string, string | undefined> = process.env): ModelInfo[] {
  return MODEL_REGISTRY.map((m) => {
    const st = providerStatus(m.provider, env);
    return { ...m, status: st.status };
  });
}

function scoreModel(model: ModelInfo, input: RouteInput): number {
  let score = 0;
  if (model.status === 'connected') score += 100;
  if (model.status === 'unconfigured') score -= 1000;
  if (model.status === 'down') score -= 500;

  if (input.mode === 'libre') {
    if (model.contentPolicy !== 'mature_allowed') score -= 10000;
  }

  if (input.requestedModel && model.id === input.requestedModel) score += 200;

  const caps = new Set(model.capabilities);
  if (input.task === 'code' && caps.has('code')) score += 20;
  if (input.task === 'reasoning' && caps.has('reasoning')) score += 25;
  if (input.task === 'vision' && caps.has('vision')) score += 25;

  if (input.quality === 'speed') {
    score += model.pricing ? Math.max(0, 10 - model.pricing.outputPer1M) : 0;
  } else if (input.quality === 'budget') {
    score += model.pricing ? Math.max(0, 20 - model.pricing.inputPer1M * 2) : -5;
  } else if (input.quality === 'quality') {
    score += model.contextWindow >= 200000 ? 10 : 0;
    score += caps.has('reasoning') ? 10 : 0;
  } else {
    // balanced
    score += model.pricing ? Math.max(0, 10 - model.pricing.inputPer1M) : 0;
    score += caps.has('tools') ? 5 : 0;
  }

  return score;
}

export function routeModel(input: RouteInput, env: Record<string, string | undefined> = process.env): RouteDecision {
  const models = listModelsWithStatus(env);
  const candidates = models
    .map((m) => {
      const score = scoreModel(m, input);
      const reason =
        m.status !== 'connected'
          ? `Non sélectionné: fournisseur ${m.status}.`
          : input.mode === 'libre' && m.contentPolicy !== 'mature_allowed'
            ? 'Non sélectionné: non autorisé en mode Libre.'
            : 'Candidat évalué.';
      return { model: m.id, provider: m.provider, score, reason };
    })
    .sort((a, b) => b.score - a.score);

  const best = candidates[0];
  if (!best || best.score < -100) {
    return {
      model: input.requestedModel ?? '',
      provider: '',
      reason:
        input.mode === 'libre'
          ? 'Aucun modèle connecté compatible mode Libre. Configurez un fournisseur avec modèle mature_allowed.'
          : 'Aucun fournisseur IA connecté. Configurez une clé API dans les variables d’environnement.',
      candidates,
    };
  }

  return {
    model: best.model,
    provider: best.provider,
    reason: input.requestedModel && best.model === input.requestedModel
      ? 'Modèle demandé sélectionné.'
      : 'Modèle sélectionné par le routeur selon disponibilité, mode et stratégie.',
    candidates,
  };
}

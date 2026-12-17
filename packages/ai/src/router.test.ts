import { describe, expect, it } from 'vitest';
import { listModelsWithStatus, routeModel } from './router';
import type { RouteInput } from './types';

// Valeurs factices uniquement dans le processus de test ; jamais utilisées en production.
const DUMMY_KEY = 'test-only-not-a-secret';

const chatStandard: RouteInput = { task: 'chat', quality: 'balanced', mode: 'standard' };
const chatLibre: RouteInput = { task: 'chat', quality: 'balanced', mode: 'libre' };

describe('gateway IA — router', () => {
  it('ne sélectionne aucun modèle sans clé fournisseur', () => {
    const decision = routeModel(chatStandard, {});
    expect(decision.provider).toBe('');
    expect(decision.model).toBe('');
    expect(decision.reason).toContain('Aucun fournisseur IA connecté');
  });

  it('marque les modèles unconfigured sans clé', () => {
    const models = listModelsWithStatus({});
    expect(models.length).toBeGreaterThan(0);
    expect(models.every((m) => m.status === 'unconfigured')).toBe(true);
  });

  it('sélectionne un fournisseur connecté', () => {
    const decision = routeModel(chatStandard, { OPENAI_API_KEY: DUMMY_KEY });
    expect(decision.provider).toBe('openai');
    expect(decision.model).toBe('openai/gpt-4o-mini');
  });

  it('respecte un modèle demandé connecté', () => {
    const decision = routeModel(
      { ...chatStandard, requestedModel: 'google/gemini-2.0-flash' },
      { GOOGLE_API_KEY: DUMMY_KEY, OPENAI_API_KEY: DUMMY_KEY },
    );
    expect(decision.provider).toBe('google');
    expect(decision.model).toBe('google/gemini-2.0-flash');
  });

  it('refuse le mode Libre sans fournisseur mature_allowed connecté', () => {
    const decision = routeModel(chatLibre, { OPENAI_API_KEY: DUMMY_KEY });
    expect(decision.provider).toBe('');
    expect(decision.reason).toContain('mode Libre');
  });

  it('autorise le routage Libre vers un fournisseur mature connecté', () => {
    const decision = routeModel(chatLibre, { GROQ_API_KEY: DUMMY_KEY });
    expect(decision.provider).toBe('groq');
  });
});

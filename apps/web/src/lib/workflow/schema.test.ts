import { describe, expect, it } from 'vitest';
import { createWorkflow, renderTemplate, workflowSchema } from './schema';

describe('workflow schema', () => {
  it('creates a minimal valid workflow', () => {
    const workflow = createWorkflow('Résumé');
    expect(workflowSchema.safeParse(workflow).success).toBe(true);
    expect(workflow.steps.map((step) => step.kind)).toEqual(['input', 'output']);
  });

  it('rejects unknown step kinds', () => {
    const workflow = createWorkflow('Résumé');
    const invalid = { ...workflow, steps: [{ ...workflow.steps[0], kind: 'shell' }] };
    expect(workflowSchema.safeParse(invalid).success).toBe(false);
  });

  it('renders only the explicit input token', () => {
    expect(renderTemplate('Résume : {{input}}', 'Texte réel')).toBe('Résume : Texte réel');
    expect(renderTemplate('Aucun jeton', 'Texte réel')).toBe('Aucun jeton');
  });
});

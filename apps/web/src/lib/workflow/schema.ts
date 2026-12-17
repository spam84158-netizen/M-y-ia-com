import { z } from 'zod';

export const workflowStepSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string().min(1).max(80),
    kind: z.literal('input'),
    label: z.string().min(1).max(120),
    value: z.string().max(4000),
  }),
  z.object({
    id: z.string().min(1).max(80),
    kind: z.literal('template'),
    label: z.string().min(1).max(120),
    template: z.string().min(1).max(4000),
  }),
  z.object({
    id: z.string().min(1).max(80),
    kind: z.literal('ai'),
    label: z.string().min(1).max(120),
    prompt: z.string().min(1).max(4000),
    model: z.string().max(160).optional(),
  }),
  z.object({
    id: z.string().min(1).max(80),
    kind: z.literal('output'),
    label: z.string().min(1).max(120),
  }),
]);

export const workflowSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(2).max(120),
  createdAt: z.string().datetime(),
  steps: z.array(workflowStepSchema).min(2).max(12),
});

export type WorkflowStep = z.infer<typeof workflowStepSchema>;
export type Workflow = z.infer<typeof workflowSchema>;

/** Remplace uniquement le jeton explicite {{input}} par l'état courant. */
export function renderTemplate(template: string, input: string): string {
  return template.replace(/\{\{input\}\}/g, input);
}

export function createWorkflow(name: string): Workflow {
  return {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date().toISOString(),
    steps: [
      { id: crypto.randomUUID(), kind: 'input', label: 'Entrée', value: '' },
      { id: crypto.randomUUID(), kind: 'output', label: 'Sortie' },
    ],
  };
}

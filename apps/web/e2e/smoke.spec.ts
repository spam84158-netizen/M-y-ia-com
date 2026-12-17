import { test, expect } from '@playwright/test';

test('home renders core value proposition', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Une plateforme\. Plusieurs intelligences\./ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ouvrir le chat' })).toBeVisible();
});

test('dev components page renders', async ({ page }) => {
  await page.goto('/dev/components');
  await expect(page.getByRole('heading', { name: 'Composants' })).toBeVisible();
  await expect(page.getByText('Badges & statuts')).toBeVisible();
});

test('status page lists features', async ({ page }) => {
  await page.goto('/settings/status');
  await expect(page.getByRole('heading', { name: 'Statut des fonctionnalités' })).toBeVisible();
  await expect(page.getByText('Chat', { exact: true })).toBeVisible();
});

test('unbuilt module route shows honest status page', async ({ page }) => {
  await page.goto('/studio/image');
  await expect(page.getByRole('heading', { name: 'Image' })).toBeVisible();
  await expect(page.getByText('État réel du module')).toBeVisible();
});

test('chat page renders real streaming UI', async ({ page }) => {
  await page.goto('/chat');
  await expect(page.getByRole('heading', { name: 'Chat' })).toBeVisible();
  await expect(page.getByPlaceholder('Écrire un message...')).toBeVisible();
});

test('model center exposes real provider status', async ({ page }) => {
  await page.goto('/models');
  await expect(page.getByRole('heading', { name: 'Model Center' })).toBeVisible();
  await expect(page.getByText('Fournisseurs')).toBeVisible();
  await expect(page.getByText('OPENAI_API_KEY')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Comparateur' })).toBeVisible();
});

test('login page is honest when Supabase is unconfigured', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
  await expect(page.getByText('Supabase non configuré (BLOQUÉ)')).toBeVisible();
});

test('AI code workspace exposes the blocked sandbox state', async ({ page }) => {
  await page.goto('/code');
  await expect(page.getByRole('heading', { name: 'AI Code' })).toBeVisible();
  await expect(page.getByText(/Exécution\/sandbox\/tests automatiques/)).toBeVisible();
});

test('builder workspace exposes local export and blocked deploy', async ({ page }) => {
  await page.goto('/builder');
  await expect(page.getByRole('heading', { name: 'AI Builder' })).toBeVisible();
  await expect(page.getByText(/BLOQUÉ/).first()).toBeVisible();
});

test('deep research page exposes sources panel', async ({ page }) => {
  await page.goto('/research');
  await expect(page.getByRole('heading', { name: 'Deep Research' })).toBeVisible();
  await expect(page.getByText(/Sources \(0\)/)).toBeVisible();
});

test('agent studio page exposes real gateway limits', async ({ page }) => {
  await page.goto('/agents');
  await expect(page.getByRole('heading', { name: 'Agent Studio' })).toBeVisible();
  await expect(page.getByText(/Capacités réelles/)).toBeVisible();
});

test('account, security, billing and API center pages render', async ({ page }) => {
  for (const [path, heading] of [
    ['/settings/account', 'Compte'],
    ['/settings/security', 'Sécurité'],
    ['/settings/billing', 'Abonnement et crédits'],
    ['/api-center', 'API Center'],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
  }
});

test('PWA manifest is served', async ({ request }) => {
  const response = await request.get('/manifest.webmanifest');
  expect(response.ok()).toBeTruthy();
  const manifest = (await response.json()) as { name: string; display: string };
  expect(manifest.name).toBe('ALDETIC IA');
  expect(manifest.display).toBe('standalone');
});

test('media studios, knowledge, workflow, analytics and admin render', async ({ page }) => {
  for (const [path, heading] of [
    ['/studios/image', 'Image'],
    ['/studios/audio', 'Audio et documents'],
    ['/studios/video', 'Vidéo'],
    ['/studios/music', 'Musique'],
    ['/knowledge', 'Base de connaissances'],
    ['/workflows', 'Workflow Studio'],
    ['/analytics', 'Analytics'],
    ['/admin', 'Admin'],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
  }
});

test('media capabilities expose booleans only', async ({ request }) => {
  const response = await request.get('/api/integrations/media');
  expect(response.ok()).toBeTruthy();
  const body = (await response.json()) as { capabilities: Array<{ id: string; available: boolean; reason: string }> };
  expect(body.capabilities.some((item) => item.id === 'image-generation')).toBeTruthy();
  expect(body.capabilities.every((item) => typeof item.available === 'boolean')).toBeTruthy();
});

test('analytics exposes real process-local metrics', async ({ request }) => {
  const response = await request.get('/api/analytics');
  expect(response.ok()).toBeTruthy();
  const body = (await response.json()) as { total: number; scope: string };
  expect(body.total).toBeGreaterThanOrEqual(0);
  expect(body.scope).toContain('processus serveur');
});

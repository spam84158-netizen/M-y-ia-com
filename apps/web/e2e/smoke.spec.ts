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
  await page.goto('/code');
  await expect(page.getByRole('heading', { name: 'Code' })).toBeVisible();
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
});

test('login page is honest when Supabase is unconfigured', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
  await expect(page.getByText('Supabase non configuré (BLOQUÉ)')).toBeVisible();
});

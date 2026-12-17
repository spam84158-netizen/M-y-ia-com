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

test('module route shows honest status page', async ({ page }) => {
  await page.goto('/chat');
  await expect(page.getByRole('heading', { name: 'Chat' })).toBeVisible();
  await expect(page.getByText('État réel du module')).toBeVisible();
});

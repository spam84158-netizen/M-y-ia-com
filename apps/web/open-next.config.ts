import { defineCloudflareConfig } from '@opennextjs/cloudflare';

/**
 * Configuration OpenNext pour Cloudflare Workers.
 * Aucune surcharge de cache R2 : aucun bucket n'a été fourni.
 * Ce fichier est propre à la cible Cloudflare et ne modifie pas le build Next.js initial.
 */
export default defineCloudflareConfig({});

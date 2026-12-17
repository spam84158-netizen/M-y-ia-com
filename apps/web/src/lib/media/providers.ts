import type { IntegrationEnv } from '@/lib/integrations';

export type MediaCapabilityId =
  | 'image-generation'
  | 'image-edit'
  | 'video-generation'
  | 'video-processing'
  | 'audio-tts'
  | 'music-generation'
  | 'transcription'
  | 'documents';

export interface MediaCapability {
  id: MediaCapabilityId;
  name: string;
  group: 'Image' | 'Vidéo' | 'Audio' | 'Documents';
  envVars: readonly string[];
  local: boolean;
  note: string;
}

/**
 * Catalogue des capacités médias. Les URLs et modèles des adaptateurs sont
 * construits côté serveur uniquement ; aucune valeur de secret n'est exposée.
 */
export const MEDIA_CAPABILITIES: readonly MediaCapability[] = [
  {
    id: 'image-generation',
    name: 'Génération d’image',
    group: 'Image',
    envVars: ['OPENAI_API_KEY', 'HF_API_TOKEN'],
    local: false,
    note: 'Adaptateurs OpenAI Images et Hugging Face Inference préparés. BLOQUÉ sans clé serveur.',
  },
  {
    id: 'image-edit',
    name: 'Édition d’image',
    group: 'Image',
    envVars: [],
    local: true,
    note: 'Recadrage, redimensionnement, niveaux de gris et export via Canvas dans le navigateur.',
  },
  {
    id: 'video-generation',
    name: 'Génération vidéo',
    group: 'Vidéo',
    envVars: ['HF_API_TOKEN', 'REPLICATE_API_TOKEN'],
    local: false,
    note: 'Adaptateurs Hugging Face et Replicate préparés. BLOQUÉ sans clé serveur.',
  },
  {
    id: 'video-processing',
    name: 'Traitement vidéo',
    group: 'Vidéo',
    envVars: [],
    local: true,
    note: 'Traitement local via canvas + MediaRecorder (export WebM), sans service externe.',
  },
  {
    id: 'audio-tts',
    name: 'Synthèse vocale',
    group: 'Audio',
    envVars: [],
    local: true,
    note: 'SpeechSynthesis du navigateur : voix réellement disponibles sur l’appareil, sans clé.',
  },
  {
    id: 'music-generation',
    name: 'Génération musicale',
    group: 'Audio',
    envVars: ['HF_API_TOKEN', 'REPLICATE_API_TOKEN'],
    local: false,
    note: 'Adaptateurs préparés. BLOQUÉ sans clé serveur ; aucun morceau n’est simulé.',
  },
  {
    id: 'transcription',
    name: 'Transcription audio',
    group: 'Audio',
    envVars: ['HF_API_TOKEN'],
    local: true,
    note: 'SpeechRecognition du navigateur quand disponible ; repli serveur BLOQUÉ sans HF_API_TOKEN.',
  },
  {
    id: 'documents',
    name: 'Documents',
    group: 'Documents',
    envVars: [],
    local: true,
    note: 'Génération de fichiers texte, Markdown, JSON et HTML dans le navigateur. PDF via impression.',
  },
] as const;

export interface MediaCapabilityStatus {
  id: MediaCapabilityId;
  available: boolean;
  reason: string;
  envVars: Array<{ name: string; configured: boolean }>;
}

export function mediaCapabilityStatus(
  id: MediaCapabilityId,
  env: IntegrationEnv = process.env,
): MediaCapabilityStatus {
  const capability = MEDIA_CAPABILITIES.find((item) => item.id === id);
  if (!capability) {
    return { id, available: false, reason: 'Capacité inconnue.', envVars: [] };
  }

  const envVars = capability.envVars.map((name) => ({
    name,
    configured: Boolean(env[name]?.trim()),
  }));
  const available = capability.local || envVars.some((item) => item.configured);

  return {
    id,
    available,
    reason: available
      ? capability.local
        ? 'Disponible localement (aucun secret requis).'
        : 'Clé serveur détectée ; disponibilité du fournisseur non vérifiée localement.'
      : `BLOQUÉ : ${capability.envVars.join(' ou ')} absent(s).`,
    envVars,
  };
}

export function getMediaCapabilities(env: IntegrationEnv = process.env): MediaCapabilityStatus[] {
  return MEDIA_CAPABILITIES.map((capability) => mediaCapabilityStatus(capability.id, env));
}

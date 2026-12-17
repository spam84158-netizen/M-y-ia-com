import { z } from 'zod';
import type { IntegrationEnv } from '@/lib/integrations';
import { moderateInput } from '@aldetic/ai';

export const imageRequestSchema = z.object({
  provider: z.enum(['openai', 'huggingface']),
  prompt: z.string().min(3).max(2000),
  size: z.union([z.literal(256), z.literal(512), z.literal(1024)]).default(512),
  count: z.number().int().min(1).max(4).default(1),
});
export type ImageRequest = z.infer<typeof imageRequestSchema>;

export const videoRequestSchema = z.object({
  provider: z.enum(['huggingface', 'replicate']),
  prompt: z.string().min(3).max(2000),
  durationSeconds: z.number().int().min(1).max(10).default(4),
  model: z.string().min(3).max(160).optional(),
});
export type VideoRequest = z.infer<typeof videoRequestSchema>;

export const musicRequestSchema = z.object({
  provider: z.enum(['huggingface', 'replicate']),
  prompt: z.string().min(3).max(1000),
  seconds: z.number().int().min(5).max(30).default(10),
  model: z.string().min(3).max(160).optional(),
});
export type MusicRequest = z.infer<typeof musicRequestSchema>;

export interface PreparedRequest {
  url: string;
  method: 'POST';
  headers: Record<string, string>;
  body: string;
}

function key(env: IntegrationEnv, name: string): string | undefined {
  const value = env[name]?.trim();
  return value ? value : undefined;
}

/** Construit une requête réelle uniquement si une clé serveur est présente. */
export function prepareImageRequest(input: ImageRequest, env: IntegrationEnv = process.env): PreparedRequest | null {
  const moderation = moderateInput(input.prompt, 'standard');
  if (!moderation.allowed) return null;

  if (input.provider === 'openai') {
    const apiKey = key(env, 'OPENAI_API_KEY');
    if (!apiKey) return null;
    return {
      url: 'https://api.openai.com/v1/images/generations',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: 'gpt-image-1', prompt: input.prompt, size: `${input.size}x${input.size}`, n: input.count }),
    };
  }

  const apiKey = key(env, 'HF_API_TOKEN');
  if (!apiKey) return null;
  const model = key(env, 'HF_IMAGE_MODEL') ?? 'black-forest-labs/FLUX.1-schnell';
  return {
    url: `https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ inputs: input.prompt, parameters: { width: input.size, height: input.size, num_return_images: input.count } }),
  };
}

export function prepareVideoRequest(input: VideoRequest, env: IntegrationEnv = process.env): PreparedRequest | null {
  const moderation = moderateInput(input.prompt, 'standard');
  if (!moderation.allowed) return null;

  if (input.provider === 'huggingface') {
    const apiKey = key(env, 'HF_API_TOKEN');
    if (!apiKey) return null;
    const model = input.model ?? key(env, 'HF_VIDEO_MODEL') ?? 'Wan-AI/Wan2.1-T2V-1.3B-Diffusers';
    return {
      url: `https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ inputs: input.prompt, parameters: { num_frames: input.durationSeconds * 8 } }),
    };
  }

  const apiKey = key(env, 'REPLICATE_API_TOKEN');
  if (!apiKey) return null;
  const version = input.model ?? key(env, 'REPLICATE_VIDEO_MODEL');
  if (!version) return null;
  return {
    url: 'https://api.replicate.com/v1/predictions',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}`, Prefer: 'wait' },
    body: JSON.stringify({ version, input: { prompt: input.prompt, duration: input.durationSeconds } }),
  };
}

export function prepareMusicRequest(input: MusicRequest, env: IntegrationEnv = process.env): PreparedRequest | null {
  const moderation = moderateInput(input.prompt, 'standard');
  if (!moderation.allowed) return null;

  if (input.provider === 'huggingface') {
    const apiKey = key(env, 'HF_API_TOKEN');
    if (!apiKey) return null;
    const model = input.model ?? key(env, 'HF_MUSIC_MODEL') ?? 'facebook/MusicGen-small';
    return {
      url: `https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ inputs: input.prompt, parameters: { duration: input.seconds } }),
    };
  }

  const apiKey = key(env, 'REPLICATE_API_TOKEN');
  if (!apiKey) return null;
  const version = input.model ?? key(env, 'REPLICATE_MUSIC_MODEL');
  if (!version) return null;
  return {
    url: 'https://api.replicate.com/v1/predictions',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}`, Prefer: 'wait' },
    body: JSON.stringify({ version, input: { prompt: input.prompt, duration: input.seconds } }),
  };
}

export function prepareTranscriptionRequest(env: IntegrationEnv = process.env): { url: string; headers: Record<string, string> } | null {
  const apiKey = key(env, 'HF_API_TOKEN');
  if (!apiKey) return null;
  const model = key(env, 'HF_TRANSCRIPTION_MODEL') ?? 'openai/whisper-large-v3';
  return {
    url: `https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`,
    headers: { Authorization: `Bearer ${apiKey}` },
  };
}

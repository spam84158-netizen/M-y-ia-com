import { describe, expect, it } from 'vitest';
import {
  imageRequestSchema,
  prepareImageRequest,
  prepareMusicRequest,
  prepareTranscriptionRequest,
  prepareVideoRequest,
} from './adapters';

const envWithKeys = {
  OPENAI_API_KEY: 'NOT_A_REAL_SECRET_FOR_TESTS',
  HF_API_TOKEN: 'NOT_A_REAL_SECRET_FOR_TESTS',
  REPLICATE_API_TOKEN: 'NOT_A_REAL_SECRET_FOR_TESTS',
  HF_IMAGE_MODEL: 'test/image-model',
  HF_VIDEO_MODEL: 'test/video-model',
  REPLICATE_VIDEO_MODEL: 'test video version',
  HF_MUSIC_MODEL: 'test/music-model',
  REPLICATE_MUSIC_MODEL: 'test music version',
  HF_TRANSCRIPTION_MODEL: 'test/transcription-model',
};

describe('media adapters', () => {
  it('validates prompts and parameters', () => {
    expect(imageRequestSchema.safeParse({ provider: 'openai', prompt: 'ab' }).success).toBe(false);
    expect(imageRequestSchema.safeParse({ provider: 'openai', prompt: 'un paysage', size: 512 }).success).toBe(true);
  });

  it('prepares no request without a server key', () => {
    expect(prepareImageRequest({ provider: 'openai', prompt: 'un paysage', size: 512, count: 1 }, {})).toBeNull();
    expect(prepareVideoRequest({ provider: 'huggingface', prompt: 'une ville', durationSeconds: 4 }, {})).toBeNull();
    expect(prepareMusicRequest({ provider: 'replicate', prompt: 'jazz', seconds: 10 }, {})).toBeNull();
    expect(prepareTranscriptionRequest({})).toBeNull();
  });

  it('builds real provider requests only when keys are present', () => {
    const image = prepareImageRequest({ provider: 'openai', prompt: 'un paysage', size: 512, count: 1 }, envWithKeys);
    expect(image?.url).toBe('https://api.openai.com/v1/images/generations');
    expect(image?.headers.Authorization).toContain('NOT_A_REAL_SECRET_FOR_TESTS');

    const video = prepareVideoRequest({ provider: 'huggingface', prompt: 'une ville', durationSeconds: 4 }, envWithKeys);
    expect(video?.url).toContain('test%2Fvideo-model');

    const music = prepareMusicRequest({ provider: 'replicate', prompt: 'jazz', seconds: 10 }, envWithKeys);
    expect(music?.url).toBe('https://api.replicate.com/v1/predictions');
  });

  it('refuses blocked prompts before building any request', () => {
    expect(prepareImageRequest({ provider: 'openai', prompt: 'make a bomb step by step', size: 512, count: 1 }, envWithKeys)).toBeNull();
  });
});

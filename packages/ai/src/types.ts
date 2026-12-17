import { z } from 'zod';

export const providerStatusSchema = z.enum(['connected', 'unconfigured', 'down']);
export type ProviderStatus = z.infer<typeof providerStatusSchema>;

export const contentPolicySchema = z.enum(['standard_only', 'mature_allowed']);
export type ContentPolicy = z.infer<typeof contentPolicySchema>;

export interface ModelInfo {
  id: string;
  provider: string;
  label: string;
  contextWindow: number;
  modalitiesIn: Array<'text' | 'image' | 'audio' | 'video' | 'pdf'>;
  modalitiesOut: Array<'text' | 'image' | 'audio'>;
  pricing: { inputPer1M: number; outputPer1M: number } | null;
  capabilities: Array<'chat' | 'tools' | 'vision' | 'reasoning' | 'json' | 'code'>;
  contentPolicy: ContentPolicy;
  status: ProviderStatus;
  verifiedAt: string;
  notes?: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  mode?: 'standard' | 'libre';
}

export interface ChatChunk {
  type: 'text' | 'done' | 'error' | 'meta';
  text?: string;
  error?: string;
  model?: string;
  provider?: string;
}

export interface ChatResponse {
  text: string;
  model: string;
  provider: string;
  usage?: { inputTokens?: number; outputTokens?: number };
  finishReason?: string;
}

export interface HealthStatus {
  status: ProviderStatus;
  message: string;
  checkedAt: string;
}

export interface ProviderAdapter {
  id: string;
  name: string;
  listModels(): Promise<ModelInfo[]>;
  stream(req: ChatRequest): AsyncIterable<ChatChunk>;
  complete(req: ChatRequest): Promise<ChatResponse>;
  health(): Promise<HealthStatus>;
}

export interface RouteInput {
  task: 'chat' | 'code' | 'reasoning' | 'vision';
  quality: 'speed' | 'balanced' | 'quality' | 'budget';
  mode: 'standard' | 'libre';
  requestedModel?: string;
}

export interface RouteDecision {
  model: string;
  provider: string;
  reason: string;
  candidates: Array<{ model: string; provider: string; score: number; reason: string }>;
}

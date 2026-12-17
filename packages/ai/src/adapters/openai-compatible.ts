import type { ChatChunk, ChatRequest, ChatResponse, HealthStatus, ModelInfo, ProviderAdapter } from '../types';
import { providerApiKey } from '../env';
import { MODEL_REGISTRY } from '../registry';

function toModelName(modelId: string): string {
  const parts = modelId.split('/');
  return parts.slice(1).join('/') || modelId;
}

export class OpenAICompatibleAdapter implements ProviderAdapter {
  constructor(
    public readonly id: string,
    public readonly name: string,
    private readonly baseUrl: string,
    private readonly envVar: string,
  ) {}

  async listModels(): Promise<ModelInfo[]> {
    const status = (await this.health()).status;
    return MODEL_REGISTRY.filter((m) => m.provider === this.id).map((m) => ({ ...m, status }));
  }

  async health(): Promise<HealthStatus> {
    const key = process.env[this.envVar]?.trim();
    if (!key) {
      return { status: 'unconfigured', message: `${this.envVar} absent.`, checkedAt: new Date().toISOString() };
    }
    return { status: 'connected', message: `${this.envVar} configuré.`, checkedAt: new Date().toISOString() };
  }

  async *stream(req: ChatRequest): AsyncIterable<ChatChunk> {
    const key = providerApiKey(this.id);
    if (!key) {
      yield { type: 'error', error: `Fournisseur ${this.name} non configuré (${this.envVar} manquant).` };
      return;
    }
    const model = toModelName(req.model);
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages: req.messages,
        temperature: req.temperature ?? 0.7,
        max_tokens: req.maxTokens,
        stream: true,
      }),
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => '');
      yield { type: 'error', error: `Erreur ${this.name} (${res.status}): ${text.slice(0, 500)}` };
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const data = trimmed.slice(5).trim();
        if (data === '[DONE]') {
          yield { type: 'done', model: req.model, provider: this.id };
          return;
        }
        try {
          const json = JSON.parse(data) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) yield { type: 'text', text: delta, model: req.model, provider: this.id };
        } catch {
          // ignore malformed SSE chunk
        }
      }
    }
    yield { type: 'done', model: req.model, provider: this.id };
  }

  async complete(req: ChatRequest): Promise<ChatResponse> {
    let text = '';
    for await (const chunk of this.stream({ ...req, stream: true })) {
      if (chunk.type === 'text' && chunk.text) text += chunk.text;
      if (chunk.type === 'error') throw new Error(chunk.error);
    }
    return { text, model: req.model, provider: this.id };
  }
}

import type { ChatChunk, ChatRequest, ChatResponse, HealthStatus, ModelInfo, ProviderAdapter } from '../types';
import { providerApiKey } from '../env';
import { MODEL_REGISTRY } from '../registry';

function toModelName(modelId: string): string {
  const parts = modelId.split('/');
  return parts.slice(1).join('/') || modelId;
}

export class AnthropicAdapter implements ProviderAdapter {
  readonly id = 'anthropic';
  readonly name = 'Anthropic';

  async listModels(): Promise<ModelInfo[]> {
    const status = (await this.health()).status;
    return MODEL_REGISTRY.filter((m) => m.provider === this.id).map((m) => ({ ...m, status }));
  }

  async health(): Promise<HealthStatus> {
    const key = process.env.ANTHROPIC_API_KEY?.trim();
    if (!key) {
      return { status: 'unconfigured', message: 'ANTHROPIC_API_KEY absent.', checkedAt: new Date().toISOString() };
    }
    return { status: 'connected', message: 'ANTHROPIC_API_KEY configuré.', checkedAt: new Date().toISOString() };
  }

  async *stream(req: ChatRequest): AsyncIterable<ChatChunk> {
    const key = providerApiKey(this.id);
    if (!key) {
      yield { type: 'error', error: 'Fournisseur Anthropic non configuré (ANTHROPIC_API_KEY manquant).' };
      return;
    }

    const system = req.messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n\n');
    const messages = req.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role, content: m.content }));

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: toModelName(req.model),
        max_tokens: req.maxTokens ?? 1024,
        temperature: req.temperature ?? 0.7,
        system: system || undefined,
        messages,
        stream: true,
      }),
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => '');
      yield { type: 'error', error: `Erreur Anthropic (${res.status}): ${text.slice(0, 500)}` };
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
        if (!data || data === '[DONE]') continue;
        try {
          const json = JSON.parse(data) as {
            type?: string;
            delta?: { type?: string; text?: string };
          };
          if (json.type === 'content_block_delta' && json.delta?.type === 'text_delta' && json.delta.text) {
            yield { type: 'text', text: json.delta.text, model: req.model, provider: this.id };
          }
          if (json.type === 'message_stop') {
            yield { type: 'done', model: req.model, provider: this.id };
            return;
          }
        } catch {
          // ignore
        }
      }
    }
    yield { type: 'done', model: req.model, provider: this.id };
  }

  async complete(req: ChatRequest): Promise<ChatResponse> {
    let text = '';
    for await (const chunk of this.stream(req)) {
      if (chunk.type === 'text' && chunk.text) text += chunk.text;
      if (chunk.type === 'error') throw new Error(chunk.error);
    }
    return { text, model: req.model, provider: this.id };
  }
}

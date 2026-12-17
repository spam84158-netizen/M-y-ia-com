'use client';

import * as React from 'react';
import { AlertCircle, Copy, Download, Image as ImageIcon, LoaderCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Textarea } from '@aldetic/ui';
import type { MediaCapabilityStatus } from '@/lib/media/providers';

type ImageProvider = 'openai' | 'huggingface';

export function MediaStudio({ capabilities }: { capabilities: MediaCapabilityStatus[] }) {
  const generation = capabilities.find((item) => item.id === 'image-generation');
  const localEdit = capabilities.find((item) => item.id === 'image-edit');
  const [provider, setProvider] = React.useState<ImageProvider>('huggingface');
  const [prompt, setPrompt] = React.useState('');
  const [size, setSize] = React.useState(512);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [images, setImages] = React.useState<string[]>([]);
  const [canvasUrl, setCanvasUrl] = React.useState<string | null>(null);

  async function generate() {
    if (!generation?.available || prompt.trim().length < 3 || busy) return;
    setBusy(true);
    setError(null);
    setImages([]);
    try {
      const response = await fetch('/api/media/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, prompt: prompt.trim(), size }),
      });
      const data = (await response.json()) as { images?: string[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? `Erreur ${response.status}`);
      setImages(data.images ?? []);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erreur inconnue.');
    } finally {
      setBusy(false);
    }
  }

  async function editLocal(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file || !localEdit?.available) return;
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const ratio = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const red = data[i] ?? 0;
      const green = data[i + 1] ?? 0;
      const blue = data[i + 2] ?? 0;
      const gray = Math.round(red * 0.299 + green * 0.587 + blue * 0.114);
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
    }
    context.putImageData(pixels, 0, 0);
    setCanvasUrl(canvas.toDataURL('image/png'));
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Studio média</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Image</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Génération via adaptateurs serveur réels, édition locale dans le navigateur. Aucun visuel n’est simulé.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Génération</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['huggingface', 'openai'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setProvider(value)}
                  className={`rounded-[var(--radius-control)] border px-3 py-1.5 text-[12px] transition-colors ${
                    provider === value
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-0)]'
                      : 'border-[var(--line)] bg-[var(--bg-2)] text-[var(--text-1)]'
                  }`}
                >
                  {value === 'huggingface' ? 'Hugging Face (gratuit selon quota)' : 'OpenAI'}
                </button>
              ))}
            </div>
            <Textarea
              className="mt-4 min-h-28 resize-y"
              placeholder="Décrivez l’image à générer..."
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              disabled={!generation?.available || busy}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <select
                value={size}
                onChange={(event) => setSize(Number(event.target.value))}
                className="rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 text-[12px] text-[var(--text-1)]"
                aria-label="Taille de l’image"
              >
                {[256, 512, 1024].map((value) => <option key={value} value={value}>{value} × {value}</option>)}
              </select>
              <Button onClick={() => void generate()} disabled={!generation?.available || prompt.trim().length < 3 || busy}>
                {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ImageIcon className="size-4" />}
                {busy ? 'Génération...' : 'Générer'}
              </Button>
            </div>
            {!generation?.available && (
              <p className="mt-4 flex items-start gap-2 text-[12px] leading-6 text-[var(--warning)]">
                <AlertCircle className="mt-1 size-4 shrink-0" /> {generation?.reason ?? 'Capacité indisponible.'}
              </p>
            )}
            {error && (
              <p className="mt-4 flex items-start gap-2 text-[12px] leading-6 text-[var(--danger)]">
                <AlertCircle className="mt-1 size-4 shrink-0" /> {error}
              </p>
            )}
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Édition locale</h2>
            <p className="mt-2 text-[12px] leading-6 text-[var(--text-1)]">
              Redimensionnement à 1024 px maximum et conversion niveaux de gris, entièrement sur l’appareil.
            </p>
            <label className="mt-4 block cursor-pointer rounded-[var(--radius-control)] border border-[var(--line-strong)] bg-[var(--bg-2)] px-3 py-2 text-center text-[12px] text-[var(--text-1)]">
              Choisir une image locale
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => void editLocal(event.target)}
              />
            </label>
            {canvasUrl && (
              <div className="mt-4 flex flex-col gap-3">
                <img src={canvasUrl} alt="Image éditée localement" className="max-h-64 w-full rounded-[var(--radius-control)] object-contain" />
                <a href={canvasUrl} download="aldetic-edit.png">
                  <Button variant="secondary"><Download className="size-4" /> Télécharger le PNG</Button>
                </a>
              </div>
            )}
            {!localEdit?.available && (
              <p className="mt-4 text-[12px] leading-6 text-[var(--danger)]">{localEdit?.reason}</p>
            )}
          </section>
        </div>

        {images.length > 0 && (
          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[16px] font-medium text-[var(--text-0)]">Résultats du fournisseur</h2>
              <Button variant="ghost" onClick={() => void navigator.clipboard.writeText(images.join('\n'))}>
                <Copy className="size-4" /> Copier les liens/données
              </Button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {images.map((image, index) => (
                <div key={`${provider}-${index}`} className="rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] p-3">
                  <code className="block break-all font-[family-name:var(--font-geist-mono)] text-[11px] text-[var(--text-2)]">
                    {image.startsWith('data:') || image.startsWith('/9j/') || image.startsWith('iVBOR') ? 'Image renvoyée en base64' : image}
                  </code>
                  <a href={image.startsWith('data:') ? image : `data:image/png;base64,${image}`} download={`aldetic-${provider}-${index + 1}.png`}>
                    <Button variant="secondary" className="mt-3"><Download className="size-4" /> Télécharger</Button>
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

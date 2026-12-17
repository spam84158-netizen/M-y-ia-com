'use client';

import * as React from 'react';
import { AlertCircle, Download, LoaderCircle, Play, Square } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Textarea } from '@aldetic/ui';
import type { MediaCapabilityStatus } from '@/lib/media/providers';

type Kind = 'video' | 'music';

/** Rendu local réel à partir d'un canvas, sans génération IA simulée. */
function renderFrames(canvas: HTMLCanvasElement, text: string, frames: number) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, '#111113');
  gradient.addColorStop(1, '#34343b');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#d4af6a';
  context.font = '600 28px sans-serif';
  context.textAlign = 'center';
  context.fillText(text.slice(0, 60), canvas.width / 2, canvas.height / 2);
  return frames;
}

export function VideoMusicStudio({
  kind,
  capabilities,
}: {
  kind: Kind;
  capabilities: MediaCapabilityStatus[];
}) {
  const id = kind === 'video' ? 'video-generation' : 'music-generation';
  const capability = capabilities.find((item) => item.id === id);
  const [prompt, setPrompt] = React.useState('');
  const [url, setUrl] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [recording, setRecording] = React.useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const recorderRef = React.useRef<MediaRecorder | null>(null);

  function createLocalClip() {
    const canvas = canvasRef.current;
    if (!canvas || !prompt.trim()) return;
    setError(null);
    renderFrames(canvas, prompt.trim(), 60);
    const stream = canvas.captureStream(24);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      setUrl(URL.createObjectURL(blob));
      setRecording(false);
    };
    recorderRef.current = recorder;
    recorder.start();
    setRecording(true);
  }

  function stopClip() {
    recorderRef.current?.stop();
  }

  const title = kind === 'video' ? 'Vidéo' : 'Musique';
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Studio média</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">{title}</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Export local WebM réellement produit par le navigateur. La génération par modèle reste BLOQUÉE sans clé serveur : aucun média n’est simulé ni présenté comme généré par IA.
          </p>
        </div>

        <section className="max-w-[760px] rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
          <h2 className="text-[16px] font-medium text-[var(--text-0)]">Texte à afficher dans l’export local</h2>
          <Textarea
            className="mt-4 min-h-24 resize-y"
            placeholder="Votre texte..."
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <Button onClick={createLocalClip} disabled={!prompt.trim() || recording}>
              {recording ? <LoaderCircle className="size-4 animate-spin" /> : <Play className="size-4" />}
              {recording ? 'Enregistrement...' : 'Créer un WebM local'}
            </Button>
            {recording && <Button variant="secondary" onClick={stopClip}><Square className="size-4" /> Arrêter</Button>}
          </div>
          {!capability?.available && (
            <p className="mt-4 flex gap-2 text-[12px] leading-6 text-[var(--warning)]">
              <AlertCircle className="mt-1 size-4 shrink-0" /> Génération {kind} BLOQUÉE : {capability?.reason}
            </p>
          )}
          {error && <p className="mt-4 text-[12px] text-[var(--danger)]">{error}</p>}
          <canvas ref={canvasRef} width={640} height={360} className="mt-4 hidden" aria-hidden="true" />
          {url && (
            <div className="mt-4 flex flex-col gap-3">
              <video src={url} controls className="w-full rounded-[var(--radius-control)] border border-[var(--line)]" />
              <a href={url} download={`aldetic-local.${kind === 'video' ? 'webm' : 'webm'}`}>
                <Button variant="secondary"><Download className="size-4" /> Télécharger le WebM</Button>
              </a>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

'use client';

import * as React from 'react';
import { AlertCircle, Download, LoaderCircle, Mic, Play } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button, Input, Textarea } from '@aldetic/ui';
import type { MediaCapabilityStatus } from '@/lib/media/providers';
import { buildDocument, type DocumentFormat } from '@/lib/media/document';

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function recognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export function MediaTools({ capabilities }: { capabilities: MediaCapabilityStatus[] }) {
  const tts = capabilities.find((item) => item.id === 'audio-tts');
  const transcription = capabilities.find((item) => item.id === 'transcription');
  const documents = capabilities.find((item) => item.id === 'documents');
  const [speech, setSpeech] = React.useState('');
  const [voice, setVoice] = React.useState<string>('');
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [transcript, setTranscript] = React.useState('');
  const [listening, setListening] = React.useState(false);
  const [audioError, setAudioError] = React.useState<string | null>(null);
  const [docTitle, setDocTitle] = React.useState('');
  const [docContent, setDocContent] = React.useState('');
  const [docFormat, setDocFormat] = React.useState<DocumentFormat>('md');
  const [docError, setDocError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!tts?.available || typeof window === 'undefined' || !window.speechSynthesis) return;
    const load = () => {
      const available = window.speechSynthesis.getVoices().filter((item) => item.lang.toLowerCase().startsWith('fr'));
      setVoices(available);
      setVoice((current) => current || available[0]?.voiceURI || '');
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [tts?.available]);

  function speak() {
    if (!speech.trim() || !tts?.available || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speech.trim());
    utterance.lang = 'fr-FR';
    const selected = voices.find((item) => item.voiceURI === voice);
    if (selected) utterance.voice = selected;
    utterance.onerror = () => setAudioError('La synthèse vocale a échoué sur cet appareil.');
    window.speechSynthesis.speak(utterance);
  }

  function startTranscription() {
    const Ctor = recognitionCtor();
    if (!Ctor || !transcription?.available) {
      setAudioError(transcription?.reason ?? 'SpeechRecognition indisponible sur ce navigateur.');
      return;
    }
    setAudioError(null);
    setTranscript('');
    const recognizer = new Ctor();
    recognizer.lang = 'fr-FR';
    recognizer.continuous = false;
    recognizer.interimResults = false;
    recognizer.onresult = (event) => {
      const value = Array.from(event.results).map((result) => result[0]?.transcript ?? '').join(' ').trim();
      setTranscript(value);
    };
    recognizer.onerror = (event) => setAudioError(`Reconnaissance vocale : ${event.error}`);
    recognizer.onend = () => setListening(false);
    recognizer.start();
    setListening(true);
  }

  function downloadDocument() {
    setDocError(null);
    try {
      const doc = buildDocument({ title: docTitle, format: docFormat, content: docContent });
      const blob = new Blob([doc.content], { type: `${doc.mimeType};charset=utf-8` });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = doc.filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setDocError(error instanceof Error ? error.message : 'Erreur de génération.');
    }
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-8 md:px-6">
        <div className="max-w-[760px]">
          <p className="text-[12px] font-medium tracking-[0.08em] text-[var(--text-2)] uppercase">Studios locaux</p>
          <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-[40px] leading-[1.1] tracking-[-0.02em] text-[var(--text-0)]">Audio et documents</h1>
          <p className="mt-3 text-[14px] leading-7 text-[var(--text-1)]">
            Ces outils utilisent uniquement les capacités réelles du navigateur. Aucun fichier n’est envoyé à un serveur.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Synthèse vocale</h2>
            <Textarea
              className="mt-4 min-h-24 resize-y"
              placeholder="Texte à lire à voix haute..."
              value={speech}
              onChange={(event) => setSpeech(event.target.value)}
              disabled={!tts?.available}
            />
            <select
              value={voice}
              onChange={(event) => setVoice(event.target.value)}
              className="mt-3 w-full rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 text-[12px] text-[var(--text-1)]"
              aria-label="Voix disponible"
              disabled={voices.length === 0}
            >
              {voices.length === 0
                ? <option>Aucune voix française détectée</option>
                : voices.map((item) => <option key={item.voiceURI} value={item.voiceURI}>{item.name} ({item.lang})</option>)}
            </select>
            <Button className="mt-3" onClick={speak} disabled={!tts?.available || !speech.trim()}>
              <Play className="size-4" /> Lire
            </Button>
            {!tts?.available && <p className="mt-4 text-[12px] leading-6 text-[var(--warning)]">{tts?.reason}</p>}
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Transcription microphone</h2>
            <p className="mt-2 text-[12px] leading-6 text-[var(--text-1)]">
              Reconnaissance vocale navigateur (Chrome/Edge). Le repli serveur nécessite HF_API_TOKEN.
            </p>
            <Button className="mt-4" onClick={startTranscription} disabled={!transcription?.available || listening}>
              {listening ? <LoaderCircle className="size-4 animate-spin" /> : <Mic className="size-4" />}
              {listening ? 'Écoute en cours...' : 'Dicter'}
            </Button>
            {transcript && (
              <Textarea className="mt-4 min-h-24 resize-y" value={transcript} onChange={(event) => setTranscript(event.target.value)} aria-label="Transcription" />
            )}
            {!recognitionCtor() && transcription?.available && (
              <p className="mt-4 text-[12px] leading-6 text-[var(--warning)]">
                BLOQUÉ sur ce navigateur : SpeechRecognition n’est pas disponible.
              </p>
            )}
            {audioError && <p className="mt-4 flex gap-2 text-[12px] leading-6 text-[var(--danger)]"><AlertCircle className="mt-1 size-4 shrink-0" /> {audioError}</p>}
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--bg-1)] p-5 lg:col-span-2">
            <h2 className="text-[16px] font-medium text-[var(--text-0)]">Générateur de documents</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-[12px] text-[var(--text-1)]" htmlFor="doc-title">Titre</label>
                <Input id="doc-title" className="mt-1" value={docTitle} onChange={(event) => setDocTitle(event.target.value)} placeholder="Titre du document" />
              </div>
              <div>
                <label className="text-[12px] text-[var(--text-1)]" htmlFor="doc-format">Format</label>
                <select
                  id="doc-format"
                  value={docFormat}
                  onChange={(event) => setDocFormat(event.target.value as DocumentFormat)}
                  className="mt-1 w-full rounded-[var(--radius-control)] border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 text-[12px] text-[var(--text-1)]"
                >
                  <option value="txt">Texte (.txt)</option>
                  <option value="md">Markdown (.md)</option>
                  <option value="json">JSON (.json)</option>
                  <option value="html">HTML (.html)</option>
                </select>
              </div>
            </div>
            <Textarea
              className="mt-4 min-h-32 resize-y"
              placeholder="Contenu réel du document..."
              value={docContent}
              onChange={(event) => setDocContent(event.target.value)}
            />
            <Button className="mt-3" onClick={downloadDocument} disabled={!docTitle.trim() || !docContent.trim() || !documents?.available}>
              <Download className="size-4" /> Télécharger
            </Button>
            {docError && <p className="mt-3 text-[12px] text-[var(--danger)]">{docError}</p>}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

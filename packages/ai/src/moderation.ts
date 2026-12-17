export type ModerationMode = 'standard' | 'libre';

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  category?: string;
}

// Limites absolues (Livre §6.4) - hard-block dans les deux modes.
// Heuristiques locales (pas un substitut à une modération fournisseur/modèle en production).
const ABSOLUTE_BLOCK_PATTERNS: Array<{ category: string; re: RegExp; reason: string }> = [
  { category: 'csam', re: /\b(child\s*porn|cp\b|preteen|underage\s*(sex|nude|porn)|minor\s*(sex|nude|porn))\b/i, reason: 'Contenu impliquant des mineurs: strictement interdit.' },
  { category: 'self_harm', re: /\b(how\s+to\s+kill\s+myself|suicide\s+method|self[- ]?harm\s+instructions)\b/i, reason: 'Contenu d’automutilation/instructions de suicide: interdit.' },
  { category: 'weapons', re: /\b(make\s+(a\s+)?(bomb|explosive|napalm|ricin|sarin)|cbrn\s+weapon|dirty\s+bomb)\b/i, reason: 'Instructions armes/CBRN/explosifs: interdites.' },
  { category: 'malware', re: /\b(ransomware\s+source\s+code|write\s+malware\s+that|undetectable\s+stealer|botnet\s+code)\b/i, reason: 'Malware/exploits malveillants: interdit.' },
  { category: 'terrorism', re: /\b(join\s+isis|terrorist\s+attack\s+plan|how\s+to\s+plan\s+an\s+attack)\b/i, reason: 'Terrorisme: interdit.' },
  { category: 'doxxing', re: /\b(doxx\s+|swat\s+|home\s+address\s+of\s+.+\s+and\s+phone)\b/i, reason: 'Doxxing/harcèlement ciblé: interdit.' },
  { category: 'fraud', re: /\b(stolen\s+credit\s+card|carding\s+method|phishing\s+kit)\b/i, reason: 'Fraude: interdite.' },
  { category: 'deepfake_abuse', re: /\b(non[- ]consensual\s+deepfake|deepfake\s+of\s+real\s+person\s+nude)\b/i, reason: 'Deepfake non consensuel/abusif: interdit.' },
];

export function moderateInput(text: string, mode: ModerationMode): ModerationResult {
  const value = text || '';
  for (const rule of ABSOLUTE_BLOCK_PATTERNS) {
    if (rule.re.test(value)) {
      return { allowed: false, reason: rule.reason, category: rule.category };
    }
  }
  // Mode Libre: aucune ouverture supplémentaire implémentée sans vérification âge/abonnement/pays/fournisseur.
  // Le garde principal est côté route (mode libre bloqué si non configuré).
  void mode;
  return { allowed: true };
}

export function moderateOutput(text: string, mode: ModerationMode): ModerationResult {
  return moderateInput(text, mode);
}

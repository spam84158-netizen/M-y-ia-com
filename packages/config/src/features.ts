/**
 * Source unique des statuts de fonctionnalité (Livre 0.4).
 * Toute fonctionnalité affichée dans l'UI doit référencer cette source.
 */

export const FEATURE_STATUSES = [
  'PLANIFIÉ',
  'DÉVELOPPÉ',
  'BRANCHÉ',
  'OPÉRATIONNEL',
  'BLOQUÉ',
] as const;

export type FeatureStatus = (typeof FEATURE_STATUSES)[number];

export type FeatureGroup =
  | 'Créer'
  | 'Médias'
  | 'Intelligence'
  | 'Automatiser'
  | 'Collaborer'
  | 'Plateforme';

export interface FeatureDefinition {
  id: string;
  name: string;
  group: FeatureGroup;
  status: FeatureStatus;
  description: string;
  reason?: string;
  href: string;
}

export const GROUP_ORDER: FeatureGroup[] = ['Créer', 'Médias', 'Intelligence', 'Automatiser', 'Collaborer', 'Plateforme'];

export const FEATURES: FeatureDefinition[] = [
  // Créer
  { id: 'chat', name: 'Chat', group: 'Créer', status: 'DÉVELOPPÉ', description: 'Chat streaming réel via /api/chat (SSE) avec sélection de modèle. BLOQUÉ sans clé fournisseur configurée côté serveur.', href: '/chat' },
  { id: 'code', name: 'Code', group: 'Créer', status: 'DÉVELOPPÉ', description: 'Workspace code IA (chat code + éditeur + export local). Génération réelle via provider connecté. Sandbox/exécution/tests automatiques BLOQUÉS.', href: '/code' },
  { id: 'builder', name: 'Builder', group: 'Créer', status: 'DÉVELOPPÉ', description: 'Builder IA qui génère une structure de fichiers (format FILE) et export local. Exécution/déploiement automatique BLOQUÉS.', href: '/builder' },
  { id: 'deep-research', name: 'Deep Research', group: 'Créer', status: 'DÉVELOPPÉ', description: 'API/UI de recherche + synthèse IA. Sources réelles uniquement si clé recherche configurée (Tavily/Brave/Serper). BLOQUÉ sans clés.', href: '/research' },

  // Médias
  { id: 'image', name: 'Image', group: 'Médias', status: 'DÉVELOPPÉ', description: 'Édition locale réelle (canvas) + génération via adaptateurs OpenAI/Hugging Face. BLOQUÉ sans clé serveur.', href: '/studios/image' },
  { id: 'video', name: 'Vidéo', group: 'Médias', status: 'DÉVELOPPÉ', description: 'Export WebM réel produit localement via canvas/MediaRecorder. Génération par modèle BLOQUÉE sans clé serveur.', href: '/studios/video' },
  { id: 'audio', name: 'Audio', group: 'Médias', status: 'DÉVELOPPÉ', description: 'Synthèse vocale et transcription réelles via le navigateur ; repli serveur BLOQUÉ sans clé.', href: '/studios/audio' },
  { id: 'voice', name: 'Voix', group: 'Médias', status: 'DÉVELOPPÉ', description: 'Voix réellement disponibles sur l’appareil via SpeechSynthesis ; clonage vocal BLOQUÉ sans fournisseur.', href: '/studios/audio' },
  { id: 'music', name: 'Musique', group: 'Médias', status: 'DÉVELOPPÉ', description: 'Export WebM local réel ; génération musicale par modèle BLOQUÉE sans clé serveur.', href: '/studios/music' },
  { id: 'documents', name: 'Documents', group: 'Médias', status: 'DÉVELOPPÉ', description: 'Génération réelle TXT/MD/JSON/HTML dans le navigateur. PDF/DOCX/PPTX/XLSX BLOQUÉS sans bibliothèque dédiée.', href: '/studios/audio' },

  // Intelligence
  { id: 'model-center', name: 'Model Center', group: 'Intelligence', status: 'DÉVELOPPÉ', description: 'Registre réel + comparateur de deux modèles via appels parallèles. Vote arène persisté BLOQUÉ sans base sécurisée.', href: '/models' },
  { id: 'agent-studio', name: 'Agent Studio', group: 'Intelligence', status: 'DÉVELOPPÉ', description: 'Exécution d’agents via gateway IA réel (plan/exécution/limites). Outils externes (shell/web/deploy/DB) BLOQUÉS sans intégrations.', href: '/agents' },
  { id: 'knowledge', name: 'Knowledge & Memory', group: 'Intelligence', status: 'DÉVELOPPÉ', description: 'Import réel de documents texte, segmentation et recherche lexicale sourcée. Mémoire volatile et embeddings vectoriels BLOQUÉS sans base/intégration.', href: '/knowledge' },
  { id: 'data', name: 'Data', group: 'Intelligence', status: 'PLANIFIÉ', description: 'Analyse de données et tableaux.', href: '/data' },
  { id: 'translate', name: 'Translate', group: 'Intelligence', status: 'PLANIFIÉ', description: 'Traduction et localisation.', href: '/translate' },
  { id: 'browser', name: 'Browser', group: 'Intelligence', status: 'PLANIFIÉ', description: 'Navigation web automatisée avec garde-fous SSRF.', href: '/browser' },

  // Automatiser
  { id: 'workflow', name: 'Workflow', group: 'Automatiser', status: 'DÉVELOPPÉ', description: 'Exécution séquentielle réelle d’étapes entrée/template/IA/sortie via SSE. Étapes IA BLOQUÉES sans fournisseur configuré ; déclencheurs et persistance BLOQUÉS.', href: '/workflows' },
  { id: 'automation', name: 'Automation', group: 'Automatiser', status: 'PLANIFIÉ', description: 'Déclencheurs planifiés et webhooks.', href: '/automation' },
  { id: 'deploy', name: 'Deploy', group: 'Automatiser', status: 'PLANIFIÉ', description: 'Déploiements connectés, statuts et logs réels.', href: '/deploy' },

  // Collaborer
  { id: 'team', name: 'Team', group: 'Collaborer', status: 'PLANIFIÉ', description: 'Membres, rôles et invitations.', href: '/team' },
  { id: 'project-manager', name: 'Project Manager', group: 'Collaborer', status: 'PLANIFIÉ', description: 'Gestion de projets et tâches.', href: '/projects' },

  // Plateforme
  { id: 'api-center', name: 'API Center', group: 'Plateforme', status: 'DÉVELOPPÉ', description: 'Catalogue d’intégrations (présence des variables serveur, jamais de secret) et endpoints réels. Émission de jetons BLOQUÉE sans stockage haché.', href: '/api-center' },
  { id: 'security', name: 'Security', group: 'Plateforme', status: 'DÉVELOPPÉ', description: 'État de session Supabase réel et déconnexion. MFA, appareils et audit BLOQUÉS sans configuration serveur.', href: '/settings/security' },
  { id: 'analytics', name: 'Analytics', group: 'Plateforme', status: 'DÉVELOPPÉ', description: 'Métriques réelles calculées sur les événements enregistrés par le processus serveur. Persistance, coûts et agrégation multi-instances BLOQUÉS.', href: '/analytics' },
  { id: 'settings', name: 'Settings', group: 'Plateforme', status: 'DÉVELOPPÉ', description: 'Préférences, statut des fonctionnalités, compte, facturation, sécurité et API Center.', href: '/settings' },
  { id: 'account', name: 'Compte', group: 'Plateforme', status: 'DÉVELOPPÉ', description: 'Identité Supabase Auth réelle : e-mail, mot de passe, réinitialisation et déconnexion. BLOQUÉ sans projet Supabase configuré.', href: '/settings/account' },
  { id: 'billing', name: 'Abonnement & crédits', group: 'Plateforme', status: 'DÉVELOPPÉ', description: 'Plans publics USD, périodes 1/3/12 et état réel des paiements. Solde/factures BLOQUÉS sans credit_ledger et processeur configurés.', href: '/settings/billing' },
  { id: 'admin', name: 'Admin', group: 'Plateforme', status: 'DÉVELOPPÉ', description: 'Accès vérifié par public.is_admin() côté serveur, liste réelle des utilisateurs via service role et statut des modèles. Rôles, modération et audit BLOQUÉS sans tables/RPC.', href: '/admin' },
];

export function getFeature(id: string): FeatureDefinition | undefined {
  return FEATURES.find((f) => f.id === id);
}

export function getFeaturesByGroup(): Record<FeatureGroup, FeatureDefinition[]> {
  return FEATURES.reduce<Record<FeatureGroup, FeatureDefinition[]>>(
    (acc, feature) => {
      acc[feature.group].push(feature);
      return acc;
    },
    {
      Créer: [],
      Médias: [],
      Intelligence: [],
      Automatiser: [],
      Collaborer: [],
      Plateforme: [],
    },
  );
}

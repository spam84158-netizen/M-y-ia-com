import type { LucideIcon } from 'lucide-react';
import {
  AudioLines,
  BarChart3,
  BookOpen,
  Bot,
  Boxes,
  Code2,
  CreditCard,
  Database,
  FileText,
  Globe,
  Hammer,
  Home,
  Image as ImageIcon,
  KeyRound,
  Languages,
  Layers,
  MessageSquare,
  Mic,
  Music2,
  Rocket,
  Search,
  Settings,
  Shield,
  UserRound,
  Users,
  Video,
  Workflow,
} from 'lucide-react';
import { FEATURES, type FeatureGroup } from '@aldetic/config';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  group?: FeatureGroup;
}

export const PRIMARY_NAV: NavItem[] = [
  { id: 'home', label: 'Accueil', href: '/', icon: Home },
  { id: 'chat', label: 'Chat', href: '/chat', icon: MessageSquare, group: 'Créer' },
  { id: 'code', label: 'Code', href: '/code', icon: Code2, group: 'Créer' },
  { id: 'projects', label: 'Projets', href: '/projects', icon: Layers, group: 'Collaborer' },
];

export const GROUP_ICONS: Record<string, LucideIcon> = {
  chat: MessageSquare,
  code: Code2,
  builder: Hammer,
  'deep-research': Search,
  image: ImageIcon,
  video: Video,
  audio: AudioLines,
  voice: Mic,
  music: Music2,
  documents: FileText,
  'model-center': Boxes,
  'agent-studio': Bot,
  knowledge: BookOpen,
  data: Database,
  translate: Languages,
  browser: Globe,
  workflow: Workflow,
  automation: Workflow,
  deploy: Rocket,
  team: Users,
  'project-manager': Layers,
  'api-center': KeyRound,
  account: UserRound,
  billing: CreditCard,
  security: Shield,
  analytics: BarChart3,
  settings: Settings,
  admin: Shield,
};

export const GROUP_ORDER: FeatureGroup[] = ['Créer', 'Médias', 'Intelligence', 'Automatiser', 'Collaborer', 'Plateforme'];

export function getFeatureIcon(id: string): LucideIcon {
  return GROUP_ICONS[id] ?? Boxes;
}

export { FEATURES };

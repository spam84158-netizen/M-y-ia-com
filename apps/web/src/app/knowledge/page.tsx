import { KnowledgeWorkspace } from '@/components/knowledge/knowledge-workspace';
import { knowledgeStore } from '@/lib/knowledge/store';

export const metadata = { title: 'Knowledge & RAG' };
export const dynamic = 'force-dynamic';

export default function KnowledgePage() {
  return <KnowledgeWorkspace initial={knowledgeStore.snapshot()} />;
}

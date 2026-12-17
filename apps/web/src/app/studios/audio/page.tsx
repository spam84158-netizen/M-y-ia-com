import { MediaTools } from '@/components/media/media-tools';
import { getMediaCapabilities } from '@/lib/media/providers';

export const metadata = { title: 'Studio Audio et documents' };
export const dynamic = 'force-dynamic';

export default function AudioStudioPage() {
  return <MediaTools capabilities={getMediaCapabilities()} />;
}

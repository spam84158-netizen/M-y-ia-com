import { MediaStudio } from '@/components/media/media-studio';
import { getMediaCapabilities } from '@/lib/media/providers';

export const metadata = { title: 'Studio Image' };
export const dynamic = 'force-dynamic';

export default function ImageStudioPage() {
  return <MediaStudio capabilities={getMediaCapabilities()} />;
}

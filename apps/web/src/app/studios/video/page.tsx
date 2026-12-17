import { VideoMusicStudio } from '@/components/media/video-music-studio';
import { getMediaCapabilities } from '@/lib/media/providers';

export const metadata = { title: 'Studio Vidéo' };
export const dynamic = 'force-dynamic';

export default function VideoStudioPage() {
  return <VideoMusicStudio kind="video" capabilities={getMediaCapabilities()} />;
}

import { VideoMusicStudio } from '@/components/media/video-music-studio';
import { getMediaCapabilities } from '@/lib/media/providers';

export const metadata = { title: 'Studio Musique' };
export const dynamic = 'force-dynamic';

export default function MusicStudioPage() {
  return <VideoMusicStudio kind="music" capabilities={getMediaCapabilities()} />;
}

export function formatTime(seconds: number): string {
  if (seconds == null || isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getArtistNames(song: {
  artists?: { primary?: { name: string }[] };
  primaryArtists?: string;
}): string {
  if (song.artists?.primary?.length) {
    return song.artists.primary.map((a) => a.name).join(', ');
  }
  if (song.primaryArtists) {
    return song.primaryArtists;
  }
  return 'Unknown Artist';
}

export function getImageUrl(
  images: { quality: string; url: string }[],
  quality: '50x50' | '150x150' | '500x500' = '150x150'
): string {
  const match = images?.find((img) => img.quality === quality);
  return match?.url || images?.[images.length - 1]?.url || '';
}

export function getStreamUrl(
  downloadUrls: { quality: string; url: string }[]
): string {
  const match = downloadUrls?.find((d) => d.quality === '160kbps');
  return match?.url || downloadUrls?.[downloadUrls.length - 1]?.url || '';
}

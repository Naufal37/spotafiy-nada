export function formatTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function displayAlbum(album: string): string {
  return /10d\s+use\s+headphones/i.test(album) || /^single$/i.test(album.trim()) ? '' : album;
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

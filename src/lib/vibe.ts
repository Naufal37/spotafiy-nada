/** Hash FNV-1a sederhana untuk membuat warna placeholder artwork yang stabil. */
function hash(input: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    value ^= input.charCodeAt(i);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value >>> 0;
}

/** Warna gradien placeholder kalau artwork belum tersedia. */
export function artworkGradient(seedText: string): string {
  const seed = hash(seedText);
  const hueA = seed % 360;
  const hueB = (hueA + 42 + (seed % 60)) % 360;
  return `linear-gradient(135deg, hsl(${hueA} 58% 34%), hsl(${hueB} 62% 22%))`;
}

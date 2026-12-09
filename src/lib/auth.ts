/**
 * Login Spotify pakai OAuth PKCE — tanpa Client Secret di browser.
 * Hanya dibutuhkan kalau mau memutar lagu utuh lewat Web Playback SDK
 * (akun Premium). Katalog tetap jalan tanpa login.
 */

const AUTH_KEY = 'nada.v2.spotify.auth';
const VERIFIER_KEY = 'nada.v2.spotify.verifier';
const STATE_KEY = 'nada.v2.spotify.state';

export const SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
].join(' ');

export interface StoredAuth {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomString(length = 64): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return base64Url(bytes).slice(0, length);
}

function rotr(value: number, shift: number): number {
  return (value >>> shift) | (value << (32 - shift));
}

function sha256(bytes: Uint8Array): Uint8Array {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const paddedLen = ((bytes.length + 9 + 63) & ~63);
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let a = H[0], b = H[1], c = H[2], d = H[3];
    let e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) outView.setUint32(i * 4, H[i], false);
  return out;
}

async function challengeFor(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  if (globalThis.crypto?.subtle) {
    try {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
      return base64Url(new Uint8Array(digest));
    } catch {
      /* Beberapa browser mobile memblokir SubtleCrypto di konteks non-HTTPS. */
    }
  }
  return base64Url(sha256(data));
}

export function redirectUri(): string {
  return `${window.location.origin}/`;
}

export function getStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAuth;
    if (!parsed.accessToken || !parsed.refreshToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function logout(): void {
  localStorage.removeItem(AUTH_KEY);
}

export async function beginLogin(clientId: string): Promise<void> {
  const verifier = randomString(96);
  const state = randomString(24);
  const challenge = await challengeFor(verifier);

  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);
  // Fallback untuk browser mobile yang kadang menghapus sessionStorage saat redirect OAuth.
  localStorage.setItem(VERIFIER_KEY, verifier);
  localStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri(),
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
    scope: SCOPES,
    show_dialog: 'false',
  });

  window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

interface TokenPayload {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

async function requestToken(body: URLSearchParams, clientId: string): Promise<StoredAuth> {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ ...Object.fromEntries(body), client_id: clientId }).toString(),
  });

  if (!response.ok) {
    throw new Error(`Token Spotify gagal (${response.status}).`);
  }

  const payload = (await response.json()) as TokenPayload;
  const stored: StoredAuth = {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token ?? getStoredAuth()?.refreshToken ?? '',
    expiresAt: Date.now() + payload.expires_in * 1000,
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(stored));
  return stored;
}

/** Dipanggil sekali saat app dimuat; menukar ?code= dari URL jadi token. */
export async function completeLogin(clientId: string): Promise<boolean> {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error) {
    url.searchParams.delete('error');
    url.searchParams.delete('state');
    window.history.replaceState({}, '', url.toString());
    throw new Error(error === 'access_denied'
      ? 'Login Spotify dibatalkan.'
      : `Login Spotify gagal: ${error}.`);
  }
  if (!code) return false;

  const expectedState = sessionStorage.getItem(STATE_KEY) ?? localStorage.getItem(STATE_KEY);
  const verifier = sessionStorage.getItem(VERIFIER_KEY) ?? localStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  localStorage.removeItem(STATE_KEY);
  localStorage.removeItem(VERIFIER_KEY);

  url.searchParams.delete('code');
  url.searchParams.delete('state');
  window.history.replaceState({}, '', url.toString());

  if (!verifier || !expectedState || state !== expectedState) {
    throw new Error('Sesi login tidak valid atau kedaluwarsa. Coba login lagi dari browser ini.');
  }

  await requestToken(
    new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri(),
      code_verifier: verifier,
    }),
    clientId,
  );
  return true;
}

/**
 * Spotify merotasi refresh token: satu refresh token hanya boleh dipakai
 * sekali. Kalau SDK dan app meminta token bersamaan, permintaan kedua bisa
 * gagal lalu menghapus sesi. Jadi refresh yang sedang berjalan dipakai
 * bersama (dedupe).
 */
let refreshInFlight: Promise<StoredAuth | null> | null = null;

async function refreshAccessToken(clientId: string): Promise<StoredAuth | null> {
  const stored = getStoredAuth();
  if (!stored?.refreshToken) return null;

  if (!refreshInFlight) {
    refreshInFlight = requestToken(
      new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: stored.refreshToken,
      }),
      clientId,
    )
      .catch(() => {
        logout();
        return null;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }

  return refreshInFlight;
}

/**
 * Token siap pakai; otomatis refresh kalau tinggal <60 detik.
 * `force` dipakai ketika token masih terlihat valid tapi ditolak Spotify (401).
 */
export async function getAccessToken(clientId: string, force = false): Promise<string | null> {
  const stored = getStoredAuth();
  if (!stored) return null;

  if (!force && stored.expiresAt > Date.now() + 60_000) return stored.accessToken;
  if (!stored.refreshToken) return null;

  const refreshed = await refreshAccessToken(clientId);
  return refreshed?.accessToken ?? null;
}

export interface SpotifyMe {
  id: string;
  display_name: string | null;
  product: 'premium' | 'free' | 'open' | string;
  images?: { url: string }[];
}

export class SpotifyAuthError extends Error {
  constructor() {
    super('Sesi Spotify tidak valid.');
    this.name = 'SpotifyAuthError';
  }
}

export async function fetchMe(token: string): Promise<SpotifyMe | null> {
  const response = await fetch('https://api.spotify.com/v1/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) throw new SpotifyAuthError();
  if (!response.ok) return null;
  return (await response.json()) as SpotifyMe;
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  beginLogin,
  completeLogin,
  fetchMe,
  getAccessToken,
  logout as clearAuth,
  SpotifyAuthError,
  type SpotifyMe,
} from './auth';

interface AuthApi {
  ready: boolean;
  spotifyConfigured: boolean;
  clientId: string | null;
  me: SpotifyMe | null;
  premium: boolean;
  loggedIn: boolean;
  error: string | null;
  login: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthApi | null>(null);

interface ServerConfig {
  spotifyConfigured: boolean;
  clientId: string | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<ServerConfig>({
    spotifyConfigured: false,
    clientId: null,
  });
  const [me, setMe] = useState<SpotifyMe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bootstrapped = useRef(false);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;

    let alive = true;

    void (async () => {
      let serverConfig: ServerConfig = { spotifyConfigured: false, clientId: null };
      try {
        const response = await fetch('/api/config');
        if (response.ok) serverConfig = (await response.json()) as ServerConfig;
      } catch {
        /* offline / preview statis: tetap jalan tanpa Spotify */
      }

      if (!alive) return;
      setConfig(serverConfig);

      if (serverConfig.clientId) {
        const clientId = serverConfig.clientId;

        const loadProfile = async (force = false): Promise<SpotifyMe | null> => {
          const token = await getAccessToken(clientId, force);
          if (!token) return null;
          try {
            return await fetchMe(token);
          } catch (err) {
            if (err instanceof SpotifyAuthError && !force) {
              // Token terlihat belum kedaluwarsa tapi ditolak Spotify.
              // Paksa refresh sekali sebelum menyimpulkan sesi berakhir.
              return loadProfile(true);
            }
            if (err instanceof SpotifyAuthError) {
              clearAuth();
              setError('Sesi Spotify berakhir. Login ulang untuk melanjutkan.');
              return null;
            }
            throw err;
          }
        };

        try {
          await completeLogin(clientId);
          const profile = await loadProfile();
          if (profile && alive) setMe(profile);
        } catch (err) {
          if (alive) setError(err instanceof Error ? err.message : 'Login Spotify gagal.');
        }
      }

      if (alive) setReady(true);
    })();

    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async () => {
    if (!config.clientId) return;
    setError(null);
    await beginLogin(config.clientId);
  }, [config.clientId]);

  const logout = useCallback(() => {
    clearAuth();
    setMe(null);
    setError(null);
  }, []);

  const value = useMemo<AuthApi>(
    () => ({
      ready,
      spotifyConfigured: config.spotifyConfigured,
      clientId: config.clientId,
      me,
      premium: me?.product === 'premium',
      // Spotify no longer returns `product` for Development Mode apps.
      // A valid user profile proves login; the SDK will confirm playback access.
      loggedIn: Boolean(me),
      error,
      login,
      logout,
    }),
    [ready, config, me, error, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthApi {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam <AuthProvider>');
  return context;
}

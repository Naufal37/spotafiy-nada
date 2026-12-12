import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Playlist, Track } from '../types';
import { storage } from './storage';

interface LibraryApi {
  favorites: Track[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (track: Track) => void;
  recent: Track[];
  pushRecent: (track: Track) => void;
  playlists: Playlist[];
  createPlaylist: (name: string, tracks?: Track[]) => Playlist;
  updatePlaylist: (id: string, updates: Partial<Pick<Playlist, 'name' | 'cover'>>) => void;
  addTrackToPlaylist: (id: string, track: Track) => void;
  removeTrackFromPlaylist: (id: string, trackId: string) => void;
  deletePlaylist: (id: string) => void;
}

const LibraryContext = createContext<LibraryApi | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Track[]>(() => storage.loadFavorites());
  const [recent, setRecent] = useState<Track[]>(() => storage.loadRecent());
  const [playlists, setPlaylists] = useState<Playlist[]>(() => storage.loadPlaylists());

  useEffect(() => storage.saveFavorites(favorites), [favorites]);
  useEffect(() => storage.saveRecent(recent), [recent]);
  useEffect(() => storage.savePlaylists(playlists), [playlists]);

  const isFavorite = useCallback(
    (id: string) => favorites.some((track) => track.id === id),
    [favorites],
  );

  const toggleFavorite = useCallback((track: Track) => {
    setFavorites((previous) =>
      previous.some((item) => item.id === track.id)
        ? previous.filter((item) => item.id !== track.id)
        : [track, ...previous],
    );
  }, []);

  const pushRecent = useCallback((track: Track) => {
    setRecent((previous) => [track, ...previous.filter((item) => item.id !== track.id)].slice(0, 30));
  }, []);

  const createPlaylist = useCallback((name: string, tracks: Track[] = []): Playlist => {
    const playlist: Playlist = {
      id: `pl-${Date.now().toString(36)}`,
      name: name.trim() || 'Playlist baru',
      tracks,
      createdAt: Date.now(),
      cover: null,
    };
    setPlaylists((previous) => [playlist, ...previous]);
    return playlist;
  }, []);

  const updatePlaylist = useCallback((id: string, updates: Partial<Pick<Playlist, 'name' | 'cover'>>) => {
    setPlaylists((previous) => previous.map((playlist) => (
      playlist.id === id
        ? { ...playlist, ...updates, name: updates.name?.trim() || playlist.name }
        : playlist
    )));
  }, []);

  const addTrackToPlaylist = useCallback((id: string, track: Track) => {
    setPlaylists((previous) => previous.map((playlist) => (
      playlist.id === id && !playlist.tracks.some((item) => item.id === track.id)
        ? { ...playlist, tracks: [...playlist.tracks, track] }
        : playlist
    )));
  }, []);

  const removeTrackFromPlaylist = useCallback((id: string, trackId: string) => {
    setPlaylists((previous) => previous.map((playlist) => (
      playlist.id === id
        ? { ...playlist, tracks: playlist.tracks.filter((track) => track.id !== trackId) }
        : playlist
    )));
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    setPlaylists((previous) => previous.filter((playlist) => playlist.id !== id));
  }, []);

  const value = useMemo<LibraryApi>(
    () => ({
      favorites,
      isFavorite,
      toggleFavorite,
      recent,
      pushRecent,
      playlists,
      createPlaylist,
      updatePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      deletePlaylist,
    }),
    [
      favorites,
      isFavorite,
      toggleFavorite,
      recent,
      pushRecent,
      playlists,
      createPlaylist,
      updatePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      deletePlaylist,
    ],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryApi {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary harus dipakai di dalam <LibraryProvider>');
  return context;
}

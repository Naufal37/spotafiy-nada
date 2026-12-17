import { useEffect, useMemo, useRef, useState, type FormEvent, type ChangeEvent, type CSSProperties } from 'react';
import type { Playlist, Track } from '../types';
import { useLibrary } from '../lib/library';
import { searchTracks, SpotifyApiError } from '../lib/spotify';
import { displayAlbum, formatTime } from '../lib/format';
import { Artwork } from '../components/Artwork';
import { IconArrowLeft, IconClose, IconEdit, IconPause, IconPlay, IconPlus, IconSearch, IconShuffle, IconTrash, IconVideo } from '../components/Icons';

interface PlaylistViewProps {
  queue: Track[];
  availableTracks: Track[];
  ownerName: string;
  ownerImage: string | null;
  selectedPlaylistId: string | null;
  onSelectPlaylist: (id: string | null) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  onToggle: () => void;
  onPlay: (tracks: Track[], index: number) => void;
}

async function preparePlaylistCover(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 640 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Cover tidak bisa diproses.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

export function PlaylistView({ queue, availableTracks, ownerName, ownerImage, selectedPlaylistId, onSelectPlaylist, currentTrack, isPlaying, onToggle, onPlay }: PlaylistViewProps) {
  const { playlists, createPlaylist, updatePlaylist, addTrackToPlaylist, removeTrackFromPlaylist, deletePlaylist } = useLibrary();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [spotifyResults, setSpotifyResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [durationOverrides, setDurationOverrides] = useState<Record<string, number>>({});
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedPlaylistIds, setSelectedPlaylistIds] = useState<string[]>([]);
  const coverInput = useRef<HTMLInputElement | null>(null);

  const selected = playlists.find((playlist) => playlist.id === selectedPlaylistId) ?? null;
  const playlistTracks = useMemo(() => selected?.tracks.map((track) => {
    const catalogTrack = availableTracks.find((candidate) => candidate.id === track.id);
    const durationMs = track.durationMs || durationOverrides[track.id] || catalogTrack?.durationMs || 0;
    return durationMs === track.durationMs ? track : { ...track, durationMs };
  }) ?? [], [availableTracks, durationOverrides, selected]);

  useEffect(() => {
    const unresolved = [...new Map((selected?.tracks ?? [])
      .filter((track) => track.durationMs <= 0 && track.streamUrl)
      .map((track) => [track.id, track])).values()];
    const audioElements: HTMLAudioElement[] = [];
    unresolved.forEach((track) => {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setDurationOverrides((current) => ({ ...current, [track.id]: Math.round(audio.duration * 1000) }));
        }
        audio.src = '';
      };
      audio.onerror = () => { audio.src = ''; };
      audio.src = track.streamUrl!;
      audioElements.push(audio);
    });
    return () => audioElements.forEach((audio) => { audio.onloadedmetadata = null; audio.onerror = null; audio.src = ''; });
  }, [selected]);
  const localMatches = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return [];
    return availableTracks
      .filter((track) => !track.uri)
      .filter((track) => `${track.title} ${track.artist}`.toLocaleLowerCase().includes(normalized))
      .slice(0, 8);
  }, [availableTracks, query]);

  const selectPlaylist = (playlist: Playlist) => {
    onSelectPlaylist(playlist.id);
    setDraftName(playlist.name);
    setEditing(false);
    setAdding(false);
    setQuery('');
    setSpotifyResults([]);
    setError('');
  };

  const makePlaylist = (tracks: Track[] = []) => {
    const playlist = createPlaylist(`Playlist ${playlists.length + 1}`, tracks);
    selectPlaylist(playlist);
    setEditing(true);
  };

  const togglePlaylistSelection = (id: string) => {
    setSelectedPlaylistIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  };

  const deleteOnePlaylist = (playlist: Playlist) => {
    if (!window.confirm(`Hapus playlist “${playlist.name}”?`)) return;
    deletePlaylist(playlist.id);
    setSelectedPlaylistIds((current) => current.filter((id) => id !== playlist.id));
    if (selectedPlaylistId === playlist.id) onSelectPlaylist(null);
  };

  const deleteSelectedPlaylists = () => {
    const targets = playlists.filter((playlist) => selectedPlaylistIds.includes(playlist.id));
    if (!targets.length || !window.confirm(`Hapus ${targets.length} playlist yang dipilih? Lagu di dalamnya tidak dihapus dari koleksi.`)) return;
    targets.forEach((playlist) => deletePlaylist(playlist.id));
    if (selectedPlaylistId && selectedPlaylistIds.includes(selectedPlaylistId)) onSelectPlaylist(null);
    setSelectedPlaylistIds([]);
    setSelectionMode(false);
  };

  const saveName = (event: FormEvent) => {
    event.preventDefault();
    if (!selected || !draftName.trim()) return;
    updatePlaylist(selected.id, { name: draftName.trim() });
    setEditing(false);
  };

  const searchSpotify = async (event: FormEvent) => {
    event.preventDefault();
    const search = query.trim();
    if (!search) return;
    setLoading(true);
    setError('');
    setSpotifyResults([]);
    try {
      setSpotifyResults(await searchTracks(search, 10));
    } catch (reason) {
      setError(reason instanceof SpotifyApiError ? reason.message : 'Pencarian Spotify gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleCover = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !selected) return;
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar untuk cover playlist.');
      return;
    }
    try {
      const cover = await preparePlaylistCover(file);
      updatePlaylist(selected.id, { cover });
      setError('');
    } catch {
      setError('Cover gagal diproses. Coba pilih gambar lain.');
    }
  };

  const addTrack = (track: Track) => {
    if (!selected) return;
    if (selected.tracks.some((item) => item.id === track.id)) {
      return;
    }
    addTrackToPlaylist(selected.id, track);
  };

  const totalDuration = playlistTracks.reduce((total, track) => total + track.durationMs, 0);
  const coverImage = selected?.cover ?? selected?.tracks[0]?.artwork ?? null;
  const containsCurrentTrack = Boolean(currentTrack && playlistTracks.some((track) => track.id === currentTrack.id));
  const playlistIsPlaying = containsCurrentTrack && isPlaying;

  if (!selected) {
    return (
      <section className="playlist-view">
        <div className="section-head">
          <div><p className="eyebrow">Koleksi pribadi</p><h1 className="section-title">Playlist</h1>
            <p className="section-sub">Buat daftar lagu untuk suasana dan kegiatan yang berbeda.</p></div>
          <div className="playlist-actions">
            {playlists.length > 0 ? (
              selectionMode ? (
                <>
                  <button type="button" className="pill pill--outline" onClick={() => { setSelectionMode(false); setSelectedPlaylistIds([]); }}>Batal pilih</button>
                  <button type="button" className="pill playlist-bulk-delete" onClick={deleteSelectedPlaylists} disabled={!selectedPlaylistIds.length}>
                    <IconTrash size={15} /> Hapus pilihan{selectedPlaylistIds.length ? ` (${selectedPlaylistIds.length})` : ''}
                  </button>
                </>
              ) : <button type="button" className="pill pill--outline" onClick={() => setSelectionMode(true)}>Pilih playlist</button>
            ) : null}
            <button type="button" className="pill pill--primary" onClick={() => makePlaylist()}><IconPlus size={16} /> Playlist baru</button>
            {queue.length > 0 ? <button type="button" className="link-btn" onClick={() => makePlaylist(queue)}>Simpan antrean</button> : null}
          </div>
        </div>
        {playlists.length > 0 ? (
          <div className={`playlist-library-grid${selectionMode ? ' is-selecting' : ''}`}>
            {playlists.map((playlist) => (
              <article className={`playlist-library-card${selectedPlaylistIds.includes(playlist.id) ? ' is-selected' : ''}`} key={playlist.id}>
                <button
                  type="button"
                  className="playlist-library-card__open"
                  onClick={() => selectionMode ? togglePlaylistSelection(playlist.id) : selectPlaylist(playlist)}
                  aria-pressed={selectionMode ? selectedPlaylistIds.includes(playlist.id) : undefined}
                >
                  <Artwork className="playlist-library-card__cover" src={playlist.cover ?? playlist.tracks[0]?.artwork ?? null} seed={playlist.id} alt={`Cover ${playlist.name}`} />
                  <span className="playlist-library-card__name">{playlist.name}</span>
                  <span className="playlist-library-card__count">{playlist.tracks.length} lagu</span>
                  {selectionMode ? <span className="playlist-library-card__check" aria-hidden="true">{selectedPlaylistIds.includes(playlist.id) ? '✓' : ''}</span> : null}
                </button>
                {!selectionMode ? (
                  <button type="button" className="playlist-library-card__delete" onClick={() => deleteOnePlaylist(playlist)} aria-label={`Hapus playlist ${playlist.name}`} title="Hapus playlist">
                    <IconTrash size={16} />
                  </button>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty empty--tall"><span className="empty__title">Belum ada playlist</span><span>Buat playlist baru, lalu tambahkan lagu dari Spotify atau katalog Nada.</span></div>
        )}
      </section>
    );
  }

  return (
    <section className="playlist-view playlist-view--detail">
      <header
        className="playlist-hero"
        style={{ '--playlist-cover-image': coverImage ? `url("${coverImage}")` : 'none' } as CSSProperties}
      >
        <div className="playlist-hero__art-wrap">
          <Artwork className="playlist-hero__art" src={selected.cover ?? selected.tracks[0]?.artwork ?? null} seed={selected.id} alt={`Cover ${selected.name}`} />
          <button type="button" className="playlist-cover-edit" onClick={() => coverInput.current?.click()} aria-label="Ganti cover playlist" title="Ganti cover playlist">
            <IconEdit size={18} />
          </button>
          <input ref={coverInput} className="playlist-cover-input" type="file" accept="image/*" onChange={handleCover} />
        </div>
        <div className="playlist-hero__info">
          <button type="button" className="playlist-back" onClick={() => onSelectPlaylist(null)} aria-label="Kembali ke daftar playlist" title="Kembali ke daftar playlist">
            <span className="playlist-back__icon" aria-hidden="true"><IconArrowLeft size={16} /></span>
            <span className="playlist-back__label">Playlist</span>
          </button>
          <span className="eyebrow">Playlist Nada</span>
          {editing ? (
            <form className="playlist-name-form" onSubmit={saveName}>
              <input autoFocus required maxLength={60} value={draftName} onChange={(event) => setDraftName(event.target.value)} aria-label="Nama playlist" />
              <button type="submit" className="pill pill--primary">Simpan</button>
              <button type="button" className="link-btn" onClick={() => { setDraftName(selected.name); setEditing(false); }}>Batal</button>
            </form>
          ) : (
            <h1 className="playlist-hero__title">{selected.name}</h1>
          )}
          <div className="playlist-owner">
            {ownerImage ? <img src={ownerImage} alt="" /> : <span className="playlist-owner__fallback">{ownerName.charAt(0).toUpperCase()}</span>}
            <strong>{ownerName}</strong><span>· {selected.tracks.length} lagu · {formatTime(totalDuration)}</span>
          </div>
          <div className="playlist-hero__actions">
            <button
              type="button"
              className={`playlist-play${playlistIsPlaying ? ' is-playing' : ''}`}
              onClick={() => containsCurrentTrack ? onToggle() : onPlay(playlistTracks, 0)}
              disabled={!playlistTracks.length}
              aria-label={playlistIsPlaying ? 'Jeda playlist' : containsCurrentTrack ? 'Lanjutkan playlist' : 'Putar playlist'}
              title={playlistIsPlaying ? 'Jeda' : containsCurrentTrack ? 'Lanjutkan' : 'Putar playlist'}
            >
              {playlistIsPlaying ? <IconPause size={21} /> : <IconPlay size={21} />}
            </button>
            <button type="button" className="pill pill--outline playlist-shuffle" onClick={() => {
              const shuffled = [...playlistTracks];
              for (let index = shuffled.length - 1; index > 0; index -= 1) {
                const swapIndex = Math.floor(Math.random() * (index + 1));
                [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
              }
              onPlay(shuffled, 0);
            }} disabled={playlistTracks.length < 2} title="Putar lagu secara acak">
              <IconShuffle size={17} /> <span>Acak</span>
            </button>
            <button type="button" className="pill pill--outline" onClick={() => setAdding((value) => !value)}>
              <IconPlus size={15} /> Tambah lagu
            </button>
            {!editing ? <button type="button" className="pill pill--outline" onClick={() => { setDraftName(selected.name); setEditing(true); }}><IconEdit size={15} /> Edit detail</button> : null}
          </div>
        </div>
      </header>

      {adding ? (
        <section className="playlist-add-panel" aria-label="Cari lagu untuk playlist">
          <div className="section-head section-head--tight">
            <div><h2 className="section-title section-title--sm">Tambah lagu</h2><p className="section-sub">Cari judul atau artis untuk menemukan lagu di Spotify.</p></div>
            <button type="button" className="icon-btn" onClick={() => setAdding(false)} aria-label="Tutup pencarian lagu"><IconClose size={17} /></button>
          </div>
          <form className="playlist-search-form" onSubmit={searchSpotify}>
            <IconSearch size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari lagu atau artis di Spotify" aria-label="Cari lagu atau artis di Spotify" />
            <button className="pill pill--primary" type="submit" disabled={loading || !query.trim()}>{loading ? 'Mencari…' : 'Cari'}</button>
          </form>
          <p className="playlist-search-note">Kamu bisa mencari lagu apa pun yang tersedia di katalog Spotify. Hasilnya ditampilkan per pencarian.</p>
          {error ? <p className="playlist-message" role="alert">{error}</p> : null}
          {localMatches.length > 0 ? (
            <div className="playlist-search-results">
              <h3>Lagu lokal</h3>
              {localMatches.map((track) => (
                <div className="playlist-track-row" key={track.id}>
                  <Artwork className="playlist-track-row__art" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
                  <span className="playlist-track-row__meta"><strong>{track.title}</strong><span>{track.artist} · Lagu lokal</span></span>
                  <button type="button" className="link-btn" onClick={() => addTrack(track)} disabled={selected.tracks.some((item) => item.id === track.id)}><IconPlus size={15} /> {selected.tracks.some((item) => item.id === track.id) ? 'Sudah ada' : 'Tambah'}</button>
                </div>
              ))}
            </div>
          ) : null}
          {spotifyResults.length > 0 ? (
            <div className="playlist-search-results">
              <h3>Hasil Spotify</h3>
              {spotifyResults.map((track) => (
                <div className="playlist-track-row" key={track.id}>
                  <Artwork className="playlist-track-row__art" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
                  <span className="playlist-track-row__meta"><strong>{track.title}</strong><span>{track.artist} · {displayAlbum(track.album) || 'Single'}</span></span>
                  <button type="button" className="link-btn" onClick={() => addTrack(track)} disabled={selected.tracks.some((item) => item.id === track.id)}><IconPlus size={15} /> {selected.tracks.some((item) => item.id === track.id) ? 'Sudah ada' : 'Tambah'}</button>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="playlist-track-table" role="table" aria-label={`Lagu dalam playlist ${selected.name}`}>
        <div className="playlist-track-table__head" role="row">
          <span role="columnheader">#</span><span role="columnheader">Judul</span><span role="columnheader">Album</span><span role="columnheader">Durasi</span><span aria-hidden="true" />
        </div>
        {playlistTracks.length > 0 ? playlistTracks.map((track, index) => (
          <div className={`playlist-track-row${currentTrack?.id === track.id ? ` is-current${isPlaying ? ' is-playing' : ''}` : ''}`} role="row" key={`${track.id}-${index}`}>
            <span className="playlist-track-row__number" role="cell">
              {currentTrack?.id === track.id && isPlaying ? (
                <span className="playlist-equalizer" aria-label="Sedang diputar"><i /><i /><i /></span>
              ) : index + 1}
            </span>
            <button type="button" className="playlist-track-row__main" role="cell" onClick={() => currentTrack?.id === track.id ? onToggle() : onPlay(playlistTracks, index)} aria-label={`${currentTrack?.id === track.id ? isPlaying ? 'Jeda' : 'Lanjutkan' : 'Putar'} ${track.title}`}>
              <Artwork className="playlist-track-row__art" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
              <span className="playlist-track-row__meta">
                <strong>{track.title}</strong>
                <span className="playlist-track-row__artist">{track.mvUrl ? <IconVideo className="playlist-track-row__mv" size={16} strokeWidth={2} /> : null}{track.artist}</span>
              </span>
            </button>
            <span className="playlist-track-row__album" role="cell">{displayAlbum(track.album) || 'Single'}</span>
            <span className="playlist-track-row__duration" role="cell">{formatTime(track.durationMs)}</span>
            <button type="button" className="playlist-track-row__remove" onClick={() => removeTrackFromPlaylist(selected.id, track.id)} aria-label={`Hapus ${track.title} dari playlist`} title="Hapus lagu"><IconTrash size={16} /></button>
          </div>
        )) : (
          <div className="empty empty--tall"><span className="empty__title">Playlist ini masih kosong</span><span>Tekan Tambah lagu untuk mencari musik dari Spotify.</span></div>
        )}
      </div>
    </section>
  );
}

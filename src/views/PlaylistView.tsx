import { useMemo, useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import type { Playlist, Track } from '../types';
import { useLibrary } from '../lib/library';
import { searchTracks, SpotifyApiError } from '../lib/spotify';
import { displayAlbum, formatTime } from '../lib/format';
import { Artwork } from '../components/Artwork';
import { IconClose, IconEdit, IconPlay, IconPlus, IconSearch, IconTrash } from '../components/Icons';

interface PlaylistViewProps {
  queue: Track[];
  availableTracks: Track[];
  ownerName: string;
  ownerImage: string | null;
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

export function PlaylistView({ queue, availableTracks, ownerName, ownerImage, onPlay }: PlaylistViewProps) {
  const { playlists, createPlaylist, updatePlaylist, addTrackToPlaylist, removeTrackFromPlaylist, deletePlaylist } = useLibrary();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [spotifyResults, setSpotifyResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const coverInput = useRef<HTMLInputElement | null>(null);

  const selected = playlists.find((playlist) => playlist.id === selectedId) ?? null;
  const localMatches = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return [];
    return availableTracks
      .filter((track) => !track.uri)
      .filter((track) => `${track.title} ${track.artist}`.toLocaleLowerCase().includes(normalized))
      .slice(0, 8);
  }, [availableTracks, query]);

  const selectPlaylist = (playlist: Playlist) => {
    setSelectedId(playlist.id);
    setDraftName(playlist.name);
    setEditing(false);
    setAdding(false);
    setQuery('');
    setSpotifyResults([]);
    setError('');
    setNotice('');
  };

  const makePlaylist = (tracks: Track[] = []) => {
    const playlist = createPlaylist(`Playlist ${playlists.length + 1}`, tracks);
    selectPlaylist(playlist);
    setEditing(true);
  };

  const saveName = (event: FormEvent) => {
    event.preventDefault();
    if (!selected || !draftName.trim()) return;
    updatePlaylist(selected.id, { name: draftName.trim() });
    setEditing(false);
    setNotice('Nama playlist disimpan.');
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
      setNotice('Cover playlist diperbarui.');
      setError('');
    } catch {
      setError('Cover gagal diproses. Coba pilih gambar lain.');
    }
  };

  const addTrack = (track: Track) => {
    if (!selected) return;
    if (selected.tracks.some((item) => item.id === track.id)) {
      setNotice('Lagu itu sudah ada di playlist.');
      return;
    }
    addTrackToPlaylist(selected.id, track);
    setNotice(`“${track.title}” ditambahkan.`);
  };

  const removeCurrentPlaylist = () => {
    if (!selected || !window.confirm(`Hapus playlist “${selected.name}”?`)) return;
    deletePlaylist(selected.id);
    setSelectedId(null);
  };

  const totalDuration = selected?.tracks.reduce((total, track) => total + track.durationMs, 0) ?? 0;

  if (!selected) {
    return (
      <section className="playlist-view">
        <div className="section-head">
          <div><p className="eyebrow">Koleksi pribadi</p><h1 className="section-title">Playlist</h1>
            <p className="section-sub">Buat daftar lagu untuk suasana dan kegiatan yang berbeda.</p></div>
          <div className="playlist-actions">
            <button type="button" className="pill pill--primary" onClick={() => makePlaylist()}><IconPlus size={16} /> Playlist baru</button>
            {queue.length > 0 ? <button type="button" className="link-btn" onClick={() => makePlaylist(queue)}>Simpan antrean</button> : null}
          </div>
        </div>
        {playlists.length > 0 ? (
          <div className="playlist-library-grid">
            {playlists.map((playlist) => (
              <button type="button" className="playlist-library-card" key={playlist.id} onClick={() => selectPlaylist(playlist)}>
                <Artwork className="playlist-library-card__cover" src={playlist.cover ?? playlist.tracks[0]?.artwork ?? null} seed={playlist.id} alt={`Cover ${playlist.name}`} />
                <span className="playlist-library-card__name">{playlist.name}</span>
                <span className="playlist-library-card__count">{playlist.tracks.length} lagu</span>
              </button>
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
      <header className="playlist-hero">
        <div className="playlist-hero__art-wrap">
          <Artwork className="playlist-hero__art" src={selected.cover ?? selected.tracks[0]?.artwork ?? null} seed={selected.id} alt={`Cover ${selected.name}`} />
          <button type="button" className="playlist-cover-edit" onClick={() => coverInput.current?.click()} aria-label="Ganti cover playlist" title="Ganti cover playlist">
            <IconEdit size={18} />
          </button>
          <input ref={coverInput} className="playlist-cover-input" type="file" accept="image/*" onChange={handleCover} />
        </div>
        <div className="playlist-hero__info">
          <button type="button" className="playlist-back" onClick={() => setSelectedId(null)}>‹ Semua playlist</button>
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
            <button type="button" className="playlist-play" onClick={() => onPlay(selected.tracks, 0)} disabled={!selected.tracks.length} aria-label="Putar playlist">
              <IconPlay size={21} />
            </button>
            <button type="button" className="pill pill--outline" onClick={() => setAdding((value) => !value)}>
              <IconPlus size={15} /> Tambah lagu
            </button>
            {!editing ? <button type="button" className="pill pill--outline" onClick={() => { setDraftName(selected.name); setEditing(true); }}><IconEdit size={15} /> Edit detail</button> : null}
            <button type="button" className="playlist-delete" onClick={removeCurrentPlaylist} aria-label="Hapus playlist" title="Hapus playlist"><IconTrash size={18} /></button>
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
          {notice ? <p className="playlist-message" role="status">{notice}</p> : null}
          {localMatches.length > 0 ? (
            <div className="playlist-search-results">
              <h3>Lagu lokal</h3>
              {localMatches.map((track) => (
                <div className="playlist-track-row" key={track.id}>
                  <Artwork className="playlist-track-row__art" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
                  <span className="playlist-track-row__meta"><strong>{track.title}</strong><span>{track.artist} · Lagu lokal</span></span>
                  <button type="button" className="link-btn" onClick={() => addTrack(track)} disabled={selected.tracks.some((item) => item.id === track.id)}><IconPlus size={15} /> Tambah</button>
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
                  <button type="button" className="link-btn" onClick={() => addTrack(track)} disabled={selected.tracks.some((item) => item.id === track.id)}><IconPlus size={15} /> Tambah</button>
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
        {selected.tracks.length > 0 ? selected.tracks.map((track, index) => (
          <div className="playlist-track-row" role="row" key={`${track.id}-${index}`}>
            <span className="playlist-track-row__number" role="cell">{index + 1}</span>
            <button type="button" className="playlist-track-row__main" role="cell" onClick={() => onPlay(selected.tracks, index)}>
              <Artwork className="playlist-track-row__art" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
              <span className="playlist-track-row__meta"><strong>{track.title}</strong><span>{track.artist}</span></span>
            </button>
            <span className="playlist-track-row__album" role="cell">{displayAlbum(track.album) || 'Single'}</span>
            <span className="playlist-track-row__duration" role="cell">{formatTime(track.durationMs)}</span>
            <button type="button" className="playlist-track-row__remove" onClick={() => removeTrackFromPlaylist(selected.id, track.id)} aria-label={`Hapus ${track.title} dari playlist`} title="Hapus lagu"><IconClose size={16} /></button>
          </div>
        )) : (
          <div className="empty empty--tall"><span className="empty__title">Playlist ini masih kosong</span><span>Tekan Tambah lagu untuk mencari musik dari Spotify.</span></div>
        )}
      </div>
      {notice && !adding ? <p className="playlist-message" role="status">{notice}</p> : null}
    </section>
  );
}

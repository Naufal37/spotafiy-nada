import { useMemo, useState, type ChangeEvent } from 'react';
import type { Playlist, Track } from '../types';
import { useLibrary } from '../lib/library';
import { TrackGrid } from '../components/TrackGrid';
import { Artwork } from '../components/Artwork';
import { IconClose, IconPlay, IconPlaylist, IconPlus, IconSearch, IconTrash } from '../components/Icons';

interface LibraryViewProps {
  queue: Track[];
  availableTracks: Track[];
  onPlay: (tracks: Track[], index: number) => void;
  onOpenSearch: () => void;
  onOpenTrack: (track: Track) => void;
}

async function prepareCover(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 640 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Cover tidak bisa diproses di browser ini.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

export function LibraryView({ queue, availableTracks, onPlay, onOpenSearch, onOpenTrack }: LibraryViewProps) {
  const {
    favorites,
    recent,
    playlists,
    createPlaylist,
    updatePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    deletePlaylist,
  } = useLibrary();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [trackQuery, setTrackQuery] = useState('');
  const [message, setMessage] = useState('');

  const selectedPlaylist = playlists.find((playlist) => playlist.id === selectedPlaylistId) ?? null;
  const availableToAdd = useMemo(() => {
    if (!selectedPlaylist) return [];
    const query = trackQuery.trim().toLocaleLowerCase();
    return availableTracks
      .filter((track) => !selectedPlaylist.tracks.some((item) => item.id === track.id))
      .filter((track) => !query || `${track.title} ${track.artist}`.toLocaleLowerCase().includes(query))
      .slice(0, 10);
  }, [availableTracks, selectedPlaylist, trackQuery]);

  const submitPlaylist = () => {
    const playlist = createPlaylist(name || `Playlist ${playlists.length + 1}`);
    setName('');
    setCreating(false);
    setSelectedPlaylistId(playlist.id);
    setTrackQuery('');
    setMessage('Playlist dibuat. Tambahkan lagu dari katalog yang tersedia.');
  };

  const saveQueueAsPlaylist = () => {
    if (queue.length === 0) return;
    const playlist = createPlaylist(`Playlist ${playlists.length + 1}`, queue);
    setName('');
    setCreating(false);
    setSelectedPlaylistId(playlist.id);
    setMessage(`${queue.length} lagu dari antrean disimpan ke playlist.`);
  };

  const savePlaylistName = () => {
    if (!selectedPlaylist) return;
    updatePlaylist(selectedPlaylist.id, { name });
    setMessage('Nama playlist diperbarui.');
  };

  const changeCover = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !selectedPlaylist) return;
    if (!file.type.startsWith('image/')) {
      setMessage('Pilih file gambar untuk cover playlist.');
      return;
    }
    try {
      const cover = await prepareCover(file);
      updatePlaylist(selectedPlaylist.id, { cover });
      setMessage('Cover playlist diperbarui.');
    } catch {
      setMessage('Cover gagal diproses. Coba pilih gambar lain.');
    }
  };

  const removeSelectedPlaylist = () => {
    if (!selectedPlaylist) return;
    if (!window.confirm(`Hapus playlist “${selectedPlaylist.name}”?`)) return;
    deletePlaylist(selectedPlaylist.id);
    setSelectedPlaylistId(null);
    setMessage('Playlist dihapus.');
  };

  return (
    <div className="view">
      <div className="section-head">
        <div>
          <h2 className="section-title">Koleksi</h2>
          <p className="section-sub">Favorit, riwayat, dan playlist tersimpan di browser ini.</p>
        </div>
        <button type="button" className="link-btn" onClick={onOpenSearch}>
          <IconSearch size={14} /> Cari lagu baru
        </button>
      </div>

      <section className="content-section">
        <div className="section-head section-head--tight">
          <div>
            <h3 className="section-title section-title--sm">Favorit</h3>
            <p className="section-sub">{favorites.length} lagu disimpan</p>
          </div>
        </div>
        {favorites.length > 0 ? (
          <TrackGrid tracks={favorites} onPlay={(index) => onPlay(favorites, index)} onOpenTrack={onOpenTrack} />
        ) : (
          <div className="empty empty--tall">
            <span className="empty__icon" aria-hidden="true">♡</span>
            <span className="empty__title">Belum ada favorit</span>
            <span>Tekan ikon hati di bilah pemutar untuk menyimpan lagu.</span>
          </div>
        )}
      </section>

      <section className="content-section">
        <div className="section-head section-head--tight">
          <div>
            <h3 className="section-title section-title--sm">Playlist saya</h3>
            <p className="section-sub">{playlists.length} playlist</p>
          </div>
          <div className="playlist-actions">
            <button type="button" className="link-btn" onClick={() => { setCreating((value) => !value); setName(''); }}>
              <IconPlus size={14} /> Buat playlist
            </button>
            {queue.length > 0 ? (
              <button type="button" className="link-btn" onClick={saveQueueAsPlaylist}>
                Simpan antrean
              </button>
            ) : null}
          </div>
        </div>

        {creating ? (
          <form className="playlist-create" onSubmit={(event) => { event.preventDefault(); submitPlaylist(); }}>
            <input
              className="playlist-input"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={`Playlist ${playlists.length + 1}`}
              aria-label="Nama playlist baru"
            />
            <button type="submit" className="pill pill--primary">Buat</button>
            <button type="button" className="link-btn" onClick={() => setCreating(false)}>Batal</button>
          </form>
        ) : null}

        {playlists.length > 0 ? (
          <div className="playlist-list">
            {playlists.map((playlist) => (
              <button
                key={playlist.id}
                type="button"
                className={`playlist-card${playlist.id === selectedPlaylistId ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedPlaylistId(playlist.id);
                  setName(playlist.name);
                  setTrackQuery('');
                  setMessage('');
                }}
                aria-pressed={playlist.id === selectedPlaylistId}
              >
                <Artwork
                  className="playlist-card__cover"
                  src={playlist.cover ?? playlist.tracks[0]?.artwork ?? null}
                  seed={playlist.id}
                  alt={`Cover ${playlist.name}`}
                />
                <span className="playlist-row__body">
                  <span className="playlist-row__title">{playlist.name}</span>
                  <span className="playlist-row__sub">{playlist.tracks.length} lagu</span>
                </span>
                <IconPlaylist size={18} />
              </button>
            ))}
          </div>
        ) : !creating ? (
          <div className="empty empty--tall">
            <span className="empty__icon" aria-hidden="true"><IconPlaylist size={18} /></span>
            <span className="empty__title">Belum ada playlist</span>
            <span>Buat playlist, lalu tambahkan lagu yang kamu suka.</span>
          </div>
        ) : null}

        {selectedPlaylist ? (
          <section className="playlist-detail" aria-label={`Kelola playlist ${selectedPlaylist.name}`}>
            <div className="playlist-detail__header">
              <Artwork
                className="playlist-detail__cover"
                src={selectedPlaylist.cover ?? selectedPlaylist.tracks[0]?.artwork ?? null}
                seed={selectedPlaylist.id}
                alt={`Cover ${selectedPlaylist.name}`}
              />
              <div className="playlist-detail__meta">
                <span className="eyebrow">Playlist</span>
                <label className="playlist-detail__name-label">
                  Nama playlist
                  <input className="playlist-input" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} />
                </label>
                <div className="playlist-detail__controls">
                  <button type="button" className="pill pill--primary" onClick={savePlaylistName}>Simpan nama</button>
                  <label className="link-btn playlist-cover-upload">
                    Ganti cover
                    <input type="file" accept="image/*" onChange={changeCover} />
                  </label>
                  {selectedPlaylist.cover ? (
                    <button type="button" className="link-btn" onClick={() => updatePlaylist(selectedPlaylist.id, { cover: null })}>
                      Reset cover
                    </button>
                  ) : null}
                  <button type="button" className="link-btn link-btn--danger" onClick={removeSelectedPlaylist}>
                    <IconTrash size={14} /> Hapus playlist
                  </button>
                  <button type="button" className="link-btn" onClick={() => setSelectedPlaylistId(null)} aria-label="Tutup detail playlist">
                    <IconClose size={14} />
                  </button>
                </div>
              </div>
            </div>

            <div className="playlist-detail__section">
              <div className="section-head section-head--tight">
                <div><h4 className="section-title section-title--sm">Tambah lagu</h4>
                  <p className="section-sub">Pilih dari lagu yang sudah dimuat, diputar, atau disimpan.</p></div>
                <label className="playlist-search">
                  <IconSearch size={15} />
                  <input value={trackQuery} onChange={(event) => setTrackQuery(event.target.value)} placeholder="Cari lagu" />
                </label>
              </div>
              {availableToAdd.length > 0 ? (
                <div className="playlist-picker">
                  {availableToAdd.map((track) => (
                    <div className="playlist-picker__row" key={track.id}>
                      <Artwork className="queue-item__thumb" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
                      <span className="playlist-row__body">
                        <span className="playlist-row__title">{track.title}</span>
                        <span className="playlist-row__sub">{track.artist}</span>
                      </span>
                      <button type="button" className="link-btn" onClick={() => addTrackToPlaylist(selectedPlaylist.id, track)}>
                        <IconPlus size={14} /> Tambahkan
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="section-sub">Tidak ada lagu yang cocok. Putar atau simpan lagu terlebih dahulu, lalu lagu itu akan muncul di sini.</p>
              )}
            </div>

            <div className="playlist-detail__section">
              <div className="section-head section-head--tight">
                <div><h4 className="section-title section-title--sm">Isi playlist</h4>
                  <p className="section-sub">{selectedPlaylist.tracks.length} lagu</p></div>
                <button type="button" className="pill pill--primary" onClick={() => onPlay(selectedPlaylist.tracks, 0)} disabled={!selectedPlaylist.tracks.length}>
                  <IconPlay size={14} /> Putar playlist
                </button>
              </div>
              {selectedPlaylist.tracks.length > 0 ? (
                <div className="playlist-picker">
                  {selectedPlaylist.tracks.map((track, index) => (
                    <div className="playlist-picker__row" key={track.id}>
                      <button type="button" className="playlist-picker__track" onClick={() => onPlay(selectedPlaylist.tracks, index)}>
                        <Artwork className="queue-item__thumb" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
                        <span className="playlist-row__body">
                          <span className="playlist-row__title">{track.title}</span>
                          <span className="playlist-row__sub">{track.artist}</span>
                        </span>
                      </button>
                      <button type="button" className="link-btn link-btn--danger" onClick={() => removeTrackFromPlaylist(selectedPlaylist.id, track.id)} aria-label={`Hapus ${track.title} dari playlist`}>
                        <IconClose size={15} /> Hapus
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty"><span className="empty__title">Playlist ini masih kosong</span><span>Tambahkan lagu dari daftar di atas.</span></div>
              )}
            </div>
            {message ? <p className="playlist-message" role="status">{message}</p> : null}
          </section>
        ) : null}
      </section>

      <section className="content-section">
        <div className="section-head section-head--tight">
          <div><h3 className="section-title section-title--sm">Terakhir diputar</h3><p className="section-sub">{recent.length} lagu</p></div>
        </div>
        {recent.length > 0 ? (
          <div className="queue">
            {recent.slice(0, 8).map((track, index) => (
              <div key={track.id} className="queue-item">
                <button type="button" className="queue-item__play" onClick={() => onPlay(recent, index)} aria-label={`Putar ${track.title}`}>
                  <Artwork className="queue-item__thumb" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
                  <span className="queue-item__body"><span className="queue-item__title">{track.title}</span><span className="queue-item__sub">{track.artist}</span></span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty empty--tall"><span className="empty__title">Belum ada riwayat</span><span>Lagu yang kamu putar akan muncul di sini.</span></div>
        )}
      </section>
    </div>
  );
}

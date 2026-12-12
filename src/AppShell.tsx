import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Track, ViewId } from './types';
import { useAuth } from './lib/auth-context';
import { useLibrary } from './lib/library';
import { usePlayer } from './lib/player';
import { loadLocalTracks } from './lib/localMusic';
import { loadSupabaseTracks, mergeTracks } from './lib/supabaseTracks';
import { loadDiscovery, SpotifyApiError } from './lib/spotify';
import { displayAlbum } from './lib/format';
import { Sidebar } from './components/Sidebar';
import { PlayerBar } from './components/PlayerBar';
import { SearchOverlay } from './components/SearchOverlay';
import { SidePanel, type SideTab } from './components/SidePanel';
import { NowPlayingVideo } from './components/NowPlayingVideo';
import { Artwork } from './components/Artwork';
import { IconClose, IconMenu, IconSearch, IconSpotify } from './components/Icons';
import { HomeView } from './views/HomeView';
import { LibraryView } from './views/LibraryView';
import { SearchResultsView } from './views/SearchResultsView';
import { TrackDetailOverlay } from './components/TrackDetailOverlay';
import { AdminView } from './components/AdminView';
import { PlaylistView } from './views/PlaylistView';

export function AppShell() {
  const auth = useAuth();
  const library = useLibrary();
  const player = usePlayer();

  const [view, setView] = useState<ViewId>('listen');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sideTab, setSideTab] = useState<SideTab>('lyrics');
  const [toast, setToast] = useState<string | null>(null);
  const [setupDismissed, setSetupDismissed] = useState(false);
  const [sdkHintDismissed, setSdkHintDismissed] = useState(false);
  const [videoTrackId, setVideoTrackId] = useState<string | null>(null);
  const [searchPageQuery, setSearchPageQuery] = useState<string | null>(null);
  const [detailTrack, setDetailTrack] = useState<Track | null>(null);
  const [drawerWidth, setDrawerWidth] = useState(380);
  const [resizingDrawer, setResizingDrawer] = useState(false);
  const resizeOrigin = useRef({ x: 0, width: 380 });

  const [localTracks, setLocalTracks] = useState<Track[]>([]);
  const [discovery, setDiscovery] = useState<Track[]>([]);
  const [discoveryLoading, setDiscoveryLoading] = useState(true);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);

  const current = player.current;
  const playlistTrackSource = useMemo(() => {
    const tracks = [
      ...localTracks,
      ...discovery,
      ...library.favorites,
      ...library.recent,
      ...player.queue,
      ...(current ? [current] : []),
    ];
    return [...new Map(tracks.map((track) => [track.id, track])).values()];
  }, [localTracks, discovery, library.favorites, library.recent, player.queue, current]);
  const isMobileViewport = window.matchMedia('(max-width: 1023px)').matches;
  useEffect(() => {
    if (!resizingDrawer) return;
    const onMove = (event: PointerEvent) => {
      const delta = resizeOrigin.current.x - event.clientX;
      setDrawerWidth(Math.max(300, Math.min(620, resizeOrigin.current.width + delta)));
    };
    const onUp = () => setResizingDrawer(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [resizingDrawer]);
  const videoTrack =
    videoTrackId && current?.id === videoTrackId && current.mvUrl ? current : null;

  const notify = useCallback((message: string) => setToast(message), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const lastAuthError = useRef<string | null>(null);

  useEffect(() => {
    if (auth.error && auth.error !== lastAuthError.current) {
      lastAuthError.current = auth.error;
      notify(auth.error);
    }
  }, [auth.error, notify]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!player.error) return;
    setToast(player.error);
    player.clearError();
  }, [player]);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const [remote, local] = await Promise.all([
        loadSupabaseTracks().catch(() => null),
        loadLocalTracks(),
      ]);
      const tracks = remote ? mergeTracks(local, remote) : local;
      if (alive) setLocalTracks(tracks);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Ganti lagu = tutup MV supaya gambar tidak tertinggal dari lagunya.
  useEffect(() => {
    if (videoTrackId && current?.id !== videoTrackId) setVideoTrackId(null);
  }, [current?.id, videoTrackId]);

  useEffect(() => {
    if (!auth.ready) return;
    if (!auth.spotifyConfigured) {
      setDiscoveryLoading(false);
      return;
    }

    let alive = true;
    setDiscoveryLoading(true);
    setDiscoveryError(null);

    void loadDiscovery()
      .then((tracks) => {
        if (alive) setDiscovery(tracks);
      })
      .catch((error: unknown) => {
        if (!alive) return;
        setDiscovery([]);
        setDiscoveryError(
          error instanceof SpotifyApiError
            ? error.message
            : 'Tidak bisa memuat katalog Spotify. Cek Client ID/Secret atau kuota API.',
        );
      })
      .finally(() => {
        if (alive) setDiscoveryLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [auth.ready, auth.spotifyConfigured]);

  const changeView = (next: ViewId) => {
    setView(next);
    setAdminOpen(false);
    if (next === 'listen') setSearchPageQuery(null);
    setMobileNavOpen(false);
  };

  const openPanel = (tab: SideTab) => {
    setSideTab(tab);
    setDrawerOpen(true);
  };

  const handleWatch = (track: Track) => {
    if (!track.mvUrl) return;
    if (videoTrackId === track.id && current?.id === track.id) {
      setVideoTrackId(null);
      return;
    }

    // Satu sumber suara: lagu. Kalau MV dibuka dari lagu lain, lagunya ikut
    // dipilih dan diputar; video mengikuti posisi lagu tanpa suara sendiri.
    if (current?.id !== track.id) {
      const index = localTracks.findIndex((item) => item.id === track.id);
      if (index >= 0) player.playQueue(localTracks, index);
    }
    setVideoTrackId(track.id);
    setSideTab('lyrics');
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setVideoTrackId(null);
  };

  const handleShare = async () => {
    if (!current) return;
    const url = current.uri
      ? `https://open.spotify.com/track/${current.id}`
      : window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${current.title} — ${current.artist}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify('Link lagu disalin ke clipboard.');
    } catch {
      notify(`Link: ${url}`);
    }
  };

  const handleQueueCurrent = () => {
    if (!current) return;
    const added = player.addToQueue(current);
    notify(added ? 'Lagu ditambahkan ke antrean.' : 'Lagu ini sudah ada di antrean.');
  };

  const handleToggleTrackFavorite = (track: Track) => {
    const wasFavorite = library.isFavorite(track.id);
    library.toggleFavorite(track);
    notify(wasFavorite ? 'Dihapus dari favorit.' : 'Disimpan ke favorit.');
  };

  const handleSearchSubmit = (query: string) => {
    setSearchPageQuery(query);
    setView('listen');
    setSearchOpen(false);
  };

  const handleToggleFavorite = () => {
    if (!current) return;
    const wasFavorite = library.isFavorite(current.id);
    library.toggleFavorite(current);
    notify(wasFavorite ? 'Dihapus dari favorit.' : 'Disimpan ke favorit.');
  };

  const handleLogin = async () => {
    if (!auth.clientId) {
      notify('SPOTIFY_CLIENT_ID belum diisi di server.');
      return;
    }
    try {
      await auth.login();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memulai login Spotify.');
    }
  };

  const handleLogout = () => {
    auth.logout();
    notify('Keluar dari Spotify. Katalog tetap bisa dipakai.');
  };

  return (
    <div
      className={`app-shell${drawerOpen ? ' has-drawer' : ''}${current ? ' has-player' : ''}${resizingDrawer ? ' is-resizing-drawer' : ''}${sidebarCollapsed ? ' is-sidebar-collapsed' : ''}`}
      style={{ '--drawer-width': `${drawerWidth}px` } as CSSProperties}
    >
      <Sidebar
        view={view}
        onViewChange={changeView}
        onOpenSearch={() => setSearchOpen(true)}
        searchOpen={searchOpen}
        playlists={library.playlists}
        selectedPlaylistId={selectedPlaylistId}
        onSelectPlaylist={setSelectedPlaylistId}
        me={auth.me}
        canLogin={Boolean(auth.clientId)}
        onLogin={handleLogin}
        onLogout={handleLogout}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        onOpenAdmin={() => setAdminOpen(true)}
        adminActive={adminOpen}
      />

      <div className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn topbar__menu"
            onClick={() => {
              if (window.matchMedia('(max-width: 1023px)').matches) {
                setMobileNavOpen((open) => !open);
              } else {
                setSidebarCollapsed((collapsed) => !collapsed);
              }
            }}
            aria-expanded={isMobileViewport ? mobileNavOpen : !sidebarCollapsed}
            aria-label={(isMobileViewport ? mobileNavOpen : !sidebarCollapsed) ? 'Tutup navigasi' : 'Buka navigasi'}
            title={(isMobileViewport ? mobileNavOpen : !sidebarCollapsed) ? 'Tutup navigasi' : 'Buka navigasi'}
          >
            <IconMenu size={20} />
          </button>

          <button type="button" className="search-pill" onClick={() => setSearchOpen(true)}>
            <IconSearch size={18} />
            <span>Cari lagu, artis, atau album</span>
          </button>

          <div className="topbar__right">
            {auth.premium ? (
              <span
                className="premium-badge"
                title={
                  player.sdkStatus === 'ready'
                    ? 'Pemutar Spotify siap'
                    : player.sdkStatus === 'loading'
                      ? 'Menyiapkan pemutar Spotify…'
                      : player.sdkStatus === 'no-premium'
                        ? 'Akun ini tidak bisa memakai pemutar langsung di browser'
                        : player.sdkStatus === 'error'
                          ? 'Pemutar Spotify bermasalah — cek pesan di bawah'
                          : 'Pemutar Spotify belum aktif'
                }
              >
                <IconSpotify size={15} />
                Premium
              </span>
            ) : null}
            {auth.me ? (
              <button
                type="button"
                className="avatar-button"
                onClick={handleLogout}
                title={`${auth.me.display_name ?? auth.me.id} — klik untuk keluar`}
                aria-label="Keluar dari Spotify"
              >
                {auth.me.images?.[0]?.url ? (
                  <img className="avatar" src={auth.me.images[0].url} alt="" />
                ) : (
                  <IconSpotify size={18} />
                )}
              </button>
            ) : (
              <button type="button" className="pill pill--outline" onClick={handleLogin}>
                Login
              </button>
            )}
          </div>
        </header>

        <main id="main" className="content">
          {adminOpen ? (
            <AdminView
              onDone={() => setAdminOpen(false)}
              onTracksChanged={() => {
                void Promise.all([loadSupabaseTracks().catch(() => null), loadLocalTracks()]).then(([remote, local]) => {
                  setLocalTracks(remote ? mergeTracks(local, remote) : local);
                });
              }}
            />
          ) : null}
          {!adminOpen && !auth.spotifyConfigured && !setupDismissed ? (
            <div className="banner" role="status">
              <div>
                <strong>Spotify belum tersambung.</strong> Isi <code>SPOTIFY_CLIENT_ID</code> dan{' '}
                <code>SPOTIFY_CLIENT_SECRET</code> di <code>.env.local</code> (lokal) atau Environment
                Variables Vercel, lalu restart. Tanpa itu katalog belum bisa dimuat.
              </div>
              <button
                type="button"
                className="banner__close"
                onClick={() => setSetupDismissed(true)}
                aria-label="Tutup pemberitahuan"
              >
                <IconClose size={14} />
              </button>
            </div>
          ) : null}

          {!adminOpen && auth.loggedIn &&
          !sdkHintDismissed &&
          (player.sdkStatus === 'no-premium' || player.sdkStatus === 'error') ? (
            <div className="banner" role="status">
              <div>
                <strong>Pemutar langsung belum aktif.</strong>{' '}
                {player.sdkStatus === 'no-premium'
                  ? 'Spotify menolak pemutar browser untuk akun ini. Paket Premium mobile-only tidak didukung — coba Premium Individual/Duo/Family, atau putar lewat aplikasi Spotify.'
                  : 'Muat ulang halaman, coba Chrome/Edge, dan matikan pemblokir iklan. Kalau tetap gagal, login ulang Spotify.'}
              </div>
              <button
                type="button"
                className="banner__close"
                onClick={() => setSdkHintDismissed(true)}
                aria-label="Tutup pemberitahuan"
              >
                <IconClose size={14} />
              </button>
            </div>
          ) : null}

          {!adminOpen && view === 'listen' && !searchPageQuery ? (
            <HomeView
              localTracks={localTracks}
              onPlayLocal={(index) => player.playQueue(localTracks, index)}
              discovery={discovery}
              loading={discoveryLoading}
              error={discoveryError}
              recent={library.recent}
              current={current}
              onPlayDiscovery={(index) => player.playQueue(discovery, index)}
              onPlayRecent={(index) => player.playQueue(library.recent, index)}
              onPlayFeatured={() => {
                if (discovery.length > 0) player.playQueue(discovery, 0);
                else if (localTracks.length > 0) player.playQueue(localTracks, 0);
                else if (current) player.toggle();
              }}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenTrack={setDetailTrack}
              onRetry={() => {
                setDiscoveryLoading(true);
                setDiscoveryError(null);
                void loadDiscovery()
                  .then(setDiscovery)
                  .catch((error: unknown) => {
                    setDiscovery([]);
                    setDiscoveryError(
                      error instanceof SpotifyApiError
                        ? error.message
                        : 'Tidak bisa memuat katalog Spotify.',
                    );
                  })
                  .finally(() => setDiscoveryLoading(false));
              }}
            />
          ) : null}

          {!adminOpen && view === 'library' ? (
            <LibraryView
              onPlay={(tracks, index) => player.playQueue(tracks, index)}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenTrack={setDetailTrack}
            />
          ) : null}
          {!adminOpen && view === 'playlists' ? (
            <PlaylistView
              queue={player.queue}
              availableTracks={playlistTrackSource}
              ownerName={auth.me?.display_name ?? 'Pengguna Nada'}
              ownerImage={auth.me?.images?.[0]?.url ?? null}
              selectedPlaylistId={selectedPlaylistId}
              onSelectPlaylist={setSelectedPlaylistId}
              currentTrack={current}
              isPlaying={player.isPlaying}
              onToggle={player.toggle}
              onPlay={(tracks, index) => player.playQueue(tracks, index)}
            />
          ) : null}
          {!adminOpen && view === 'listen' && searchPageQuery ? (
            <SearchResultsView
              query={searchPageQuery}
              onPlay={(tracks, index) => player.playQueue(tracks, index)}
              onOpenTrack={setDetailTrack}
            />
          ) : null}
        </main>
      </div>

      {drawerOpen && current ? (
        <aside className="now-playing-drawer" aria-label="Detail lagu">
          <div
            className="drawer__resize-handle"
            role="separator"
            aria-label="Ubah lebar panel lagu"
            aria-orientation="vertical"
            aria-valuemin={300}
            aria-valuemax={620}
            aria-valuenow={drawerWidth}
            tabIndex={0}
            onPointerDown={(event) => {
              if (window.innerWidth <= 1080) return;
              event.preventDefault();
              resizeOrigin.current = { x: event.clientX, width: drawerWidth };
              setResizingDrawer(true);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft') setDrawerWidth((width) => Math.min(620, width + 20));
              if (event.key === 'ArrowRight') setDrawerWidth((width) => Math.max(300, width - 20));
            }}
          />
          <div className="drawer__head">
            <div className="drawer__track">
              <Artwork
                className="drawer__art"
                src={current?.artworkSmall ?? current?.artwork ?? null}
                seed={current?.id ?? 'empty'}
                alt={current?.album ?? 'Sampul lagu'}
              />
              <div className="drawer__meta">
                <span className="eyebrow">Sedang diputar</span>
                <h2 className="drawer__title">{current.title}</h2>
                <p className="drawer__artist">{current.artist}</p>
                {displayAlbum(current.album) ? (
                  <p className="drawer__album">{displayAlbum(current.album)}</p>
                ) : null}
              </div>
            </div>
            <div className="drawer__actions">
              <button
                type="button"
                className="ctrl-btn"
                onClick={closeDrawer}
                aria-label="Tutup panel lagu"
              >
                <IconClose size={18} />
              </button>
            </div>
          </div>

          <div className="drawer__body">
            {videoTrack ? (
              <NowPlayingVideo
                key={videoTrack.id}
                track={videoTrack}
                isPlaying={player.isPlaying}
                positionMs={player.positionMs}
                onToggle={player.toggle}
              />
            ) : null}

            <SidePanel
              track={current}
              queue={player.queue}
              index={player.index}
              positionMs={player.positionMs}
              activeTab={sideTab}
              onTabChange={setSideTab}
              onPlayAt={player.playAt}
              onRemoveFromQueue={player.removeFromQueue}
              onWatchVideo={handleWatch}
            />
          </div>
        </aside>
      ) : null}

      {current ? <PlayerBar
        track={current}
        isPlaying={player.isPlaying}
        positionMs={player.positionMs}
        durationMs={player.durationMs}
        volume={player.volume}
        engine={player.engine}
        sdkStatus={player.sdkStatus}
        favorite={current ? library.isFavorite(current.id) : false}
        onToggle={player.toggle}
        onPrevious={player.previous}
        onNext={player.next}
        onSeek={player.seek}
        onVolume={player.setVolume}
        onToggleFavorite={handleToggleFavorite}
        onShare={() => void handleShare()}
        onAddToQueue={handleQueueCurrent}
        onOpenPanel={openPanel}
        hasVideo={Boolean(current?.mvUrl)}
        onWatchVideo={() => {
          if (current) handleWatch(current);
        }}
      /> : null}

      <SearchOverlay
        open={searchOpen}
        onClose={closeSearch}
        onSubmit={handleSearchSubmit}
        onPlay={(_track, results, index) => {
          player.playQueue(results, index);
          setSearchOpen(false);
        }}
        onQueue={(track) => {
          const added = player.addToQueue(track);
          notify(added ? 'Lagu ditambahkan ke antrean.' : 'Lagu ini sudah ada di antrean.');
        }}
      />

      {detailTrack ? (
        <TrackDetailOverlay
          track={detailTrack}
          favorite={library.isFavorite(detailTrack.id)}
          playlists={library.playlists}
          onClose={() => setDetailTrack(null)}
          onPlay={(track) => {
            player.playQueue([track], 0);
            setDetailTrack(null);
          }}
          onQueue={(track) => {
            const added = player.addToQueue(track);
            notify(added ? 'Lagu ditambahkan ke antrean.' : 'Lagu ini sudah ada di antrean.');
          }}
          onToggleFavorite={handleToggleTrackFavorite}
          onAddToPlaylist={(track, playlistId) => {
            const playlist = library.playlists.find((item) => item.id === playlistId);
            if (playlist?.tracks.some((item) => item.id === track.id)) {
              notify(`Lagu sudah ada di ${playlist.name}.`);
              return;
            }
            library.addTrackToPlaylist(playlistId, track);
            notify(playlist ? `Ditambahkan ke ${playlist.name}.` : 'Lagu ditambahkan ke playlist.');
          }}
        />
      ) : null}

      {toast ? (
        <div className="toast" role="status">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Tutup pesan">
            <IconClose size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

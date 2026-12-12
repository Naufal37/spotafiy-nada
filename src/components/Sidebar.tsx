import type { ViewId } from '../types';
import type { SpotifyMe } from '../lib/auth';
import { IconListen, IconPlaylist, IconQueue, IconSearch, IconSpotify, IconShield } from './Icons';

interface SidebarProps {
  view: ViewId;
  onViewChange: (view: ViewId) => void;
  onOpenSearch: () => void;
  searchOpen: boolean;
  playlists: { id: string; name: string; tracks: unknown[] }[];
  me: SpotifyMe | null;
  canLogin: boolean;
  onLogin: () => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAdmin: () => void;
  adminActive: boolean;
}

const NAV_ITEMS: { id: ViewId; label: string; icon: typeof IconListen }[] = [
  { id: 'listen', label: 'Beranda', icon: IconListen },
  { id: 'library', label: 'Koleksi', icon: IconPlaylist },
  { id: 'playlists', label: 'Playlist', icon: IconQueue },
];

export function Sidebar({
  view,
  onViewChange,
  onOpenSearch,
  searchOpen,
  playlists,
  me,
  canLogin,
  onLogin,
  onLogout,
  mobileOpen,
  onCloseMobile,
  onOpenAdmin,
  adminActive,
}: SidebarProps) {
  const changeView = (next: ViewId) => {
    onViewChange(next);
    onCloseMobile();
  };

  const openSearch = () => {
    onCloseMobile();
    onOpenSearch();
  };

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          className="sidebar__scrim"
          onClick={onCloseMobile}
          aria-label="Tutup navigasi"
        />
      ) : null}

      <aside className={`sidebar${mobileOpen ? ' is-open' : ''}`} aria-label="Navigasi utama">
        <div className="sidebar__top">
          <button
            type="button"
            className="brand"
            onClick={() => changeView('listen')}
            aria-label="Nada - beranda"
          >
            <img className="brand__mark" src="/nada-mark.svg" alt="" />
            <span>Nada</span>
          </button>
        </div>

        <nav className="sidebar__nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item${active ? ' is-active' : ''}`}
                onClick={() => changeView(item.id)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={22} />
                <span>{item.label}</span>
                {item.id === 'playlists' && playlists.length > 0 ? (
                  <span className="nav-item__badge">{playlists.length}</span>
                ) : null}
              </button>
            );
          })}
          <button
            type="button"
            className={`nav-item${searchOpen ? ' is-active' : ''}`}
            onClick={openSearch}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            aria-controls="search-dialog"
            title="Cari lagu, artis, atau album"
          >
            <IconSearch size={22} />
            <span>Cari lagu</span>
          </button>
        </nav>

        <div className="sidebar__bottom">
          <button
            type="button"
            className={`nav-item admin-nav-item${adminActive ? ' is-active' : ''}`}
            onClick={() => { onCloseMobile(); onOpenAdmin(); }}
            aria-current={adminActive ? 'page' : undefined}
          >
            <IconShield size={20} />
            <span>Admin Nada</span>
          </button>
          {me ? (
            <button
              type="button"
              className="account-btn"
              onClick={onLogout}
              title={`Terhubung sebagai ${me.display_name ?? me.id} — klik untuk keluar`}
            >
              {me.images?.[0]?.url ? (
                <img className="avatar" src={me.images[0].url} alt="" />
              ) : (
                <IconSpotify size={18} />
              )}
              <span className="account-btn__body">
                <strong>{me.display_name ?? 'Akun Spotify'}</strong>
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="account-btn"
              onClick={onLogin}
              disabled={!canLogin}
              title={
                canLogin
                  ? 'Login Spotify Premium untuk memutar lagu utuh'
                  : 'Isi SPOTIFY_CLIENT_ID dulu untuk mengaktifkan login'
              }
            >
              <IconSpotify size={18} />
              <span className="account-btn__body">
                <strong>Login Spotify</strong>
                <small>{canLogin ? 'Putar lagu utuh' : 'Belum dikonfigurasi'}</small>
              </span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { getSupabase } from '../lib/supabase';

interface AdminViewProps {
  onDone: () => void;
  onTracksChanged: () => void;
}

export function AdminView({ onDone, onTracksChanged }: AdminViewProps) {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [duration, setDuration] = useState('');
  const [audio, setAudio] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const acceptDroppedFiles = (files: FileList | File[]) => {
    const list = Array.from(files);
    const isAudio = (file: File) => file.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(file.name);
    const isImage = (file: File) => file.type.startsWith('image/') || /\.(png|jpe?g|webp|avif)$/i.test(file.name);
    const isVideo = (file: File) => file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    const audioFile = list.find(isAudio);
    const imageFile = list.find(isImage);
    const videoFile = list.find(isVideo);
    if (audioFile) setAudio(audioFile);
    if (imageFile) setCover(imageFile);
    if (videoFile) setVideo(videoFile);
    if (list.length > 0) {
      const selectedCount = Number(Boolean(audioFile)) + Number(Boolean(imageFile)) + Number(Boolean(videoFile));
      setMessage(selectedCount
        ? `${selectedCount} file dikenali. Audio pertama dipakai untuk lagu ini.`
        : 'Format file tidak dikenali. Taruh file audio, gambar, atau video.');
    }
  };

  useEffect(() => {
    let alive = true;
    void (async () => {
      const client = await getSupabase();
      if (!client) {
        if (alive) {
          setMessage('Supabase belum dikonfigurasi untuk aplikasi ini.');
          setChecking(false);
        }
        return;
      }
      const { data } = await client.auth.getSession();
      if (!data.session) {
        if (alive) setChecking(false);
        return;
      }
      const { data: admin, error } = await client
        .from('admin_users')
        .select('user_id')
        .eq('user_id', data.session.user.id)
        .maybeSingle();
      if (alive) {
        setAllowed(Boolean(admin) && !error);
        if (error) setMessage('Akses admin belum disiapkan. Jalankan SQL setup dari README.');
        else if (!admin) setMessage('Akun ini tidak memiliki izin admin.');
        setChecking(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const client = await getSupabase();
      if (!client) throw new Error('Supabase belum dikonfigurasi.');
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: admin, error: accessError } = await client
        .from('admin_users')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle();
      if (accessError) {
        await client.auth.signOut();
        throw new Error('Akses Admin belum disiapkan. Jalankan SQL setup dari README.');
      }
      if (!admin) {
        await client.auth.signOut();
        throw new Error('Akun ini tidak terdaftar sebagai admin Nada.');
      }
      setAllowed(true);
      setPassword('');
      setMessage('Login admin berhasil.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Login admin gagal.');
    } finally {
      setBusy(false);
    }
  };

  const uploadFile = async (client: NonNullable<Awaited<ReturnType<typeof getSupabase>>>, file: File, folder: string) => {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
    const { error } = await client.storage.from('media').upload(path, file, { upsert: false });
    if (error) throw error;
    return client.storage.from('media').getPublicUrl(path).data.publicUrl;
  };

  const addTrack = async (event: FormEvent) => {
    event.preventDefault();
    if (!audio) {
      setMessage('Pilih file audio terlebih dahulu.');
      return;
    }
    setBusy(true);
    setMessage('Mengunggah lagu…');
    try {
      const client = await getSupabase();
      if (!client || !allowed) throw new Error('Sesi admin tidak tersedia. Login kembali.');
      const audioUrl = await uploadFile(client, audio, 'audio');
      const coverUrl = cover ? await uploadFile(client, cover, 'covers') : null;
      const mvUrl = video ? await uploadFile(client, video, 'mv') : null;
      const { error } = await client.from('tracks').insert({
        id: crypto.randomUUID(),
        title: title.trim(),
        artist: artist.trim(),
        album: album.trim() || 'Single',
        audio_url: audioUrl,
        cover_url: coverUrl,
        mv_url: mvUrl,
        duration_ms: Math.max(0, Math.round(Number(duration || 0) * 1000)),
        preserve_effects: false,
        active: true,
      });
      if (error) throw error;
      setTitle(''); setArtist(''); setAlbum(''); setDuration('');
      setAudio(null); setCover(null); setVideo(null);
      setMessage('Lagu berhasil ditambahkan ke katalog Nada.');
      onTracksChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Lagu gagal ditambahkan.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    const client = await getSupabase();
    await client?.auth.signOut();
    setAllowed(false);
    setMessage('Kamu sudah keluar dari Admin Nada.');
  };

  if (checking) return <section className="admin-view"><p>Memeriksa akses admin…</p></section>;

  return (
    <section className="admin-view">
      <div className="admin-view__heading">
        <div><span className="eyebrow">Khusus pengelola</span><h1>Admin Nada</h1>
          <p>Kelola lagu lokal yang tersedia untuk semua pendengar Nada.</p></div>
        <button className="pill pill--outline" type="button" onClick={onDone}>Kembali</button>
      </div>
      {!allowed ? (
        <form className="admin-card" onSubmit={signIn}>
          <h2>Login admin</h2>
          <p>Gunakan akun admin Supabase yang sudah didaftarkan untuk Nada.</p>
          <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button className="pill" type="submit" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk sebagai admin'}</button>
          {message ? <p className="admin-message" role="status">{message}</p> : null}
        </form>
      ) : (
        <form className="admin-card admin-card--form" onSubmit={addTrack}>
          <div className="admin-card__top"><div><h2>Tambah lagu lokal</h2><p>File audio wajib. Cover dan MV boleh ditambahkan belakangan.</p></div>
            <button className="pill pill--outline" type="button" onClick={() => void signOut()}>Keluar admin</button></div>
          <div
            className={`admin-dropzone${draggingFiles ? ' is-dragging' : ''}`}
            onDragEnter={(event) => { event.preventDefault(); setDraggingFiles(true); }}
            onDragOver={(event) => { event.preventDefault(); setDraggingFiles(true); }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDraggingFiles(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDraggingFiles(false);
              acceptDroppedFiles(event.dataTransfer.files);
            }}
          >
            <span className="admin-dropzone__icon" aria-hidden="true">↓</span>
            <strong>{draggingFiles ? 'Lepaskan file di sini' : 'Seret file ke sini'}</strong>
            <span>Taruh audio, cover, dan video sekaligus. Jenis file akan dikenali otomatis.</span>
            <div className="admin-dropzone__files" aria-live="polite">
              <span className={audio ? 'has-file' : ''}>Audio · {audio?.name ?? 'belum dipilih'}</span>
              <span className={cover ? 'has-file' : ''}>Cover · {cover?.name ?? 'opsional'}</span>
              <span className={video ? 'has-file' : ''}>MV · {video?.name ?? 'opsional'}</span>
            </div>
          </div>
          <div className="admin-fields">
            <label>Judul lagu<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
            <label>Artis<input required value={artist} onChange={(event) => setArtist(event.target.value)} /></label>
            <label>Album <span className="admin-muted">(opsional)</span><input value={album} onChange={(event) => setAlbum(event.target.value)} /></label>
            <label>Durasi dalam detik <span className="admin-muted">(opsional)</span><input type="number" min="0" step="1" value={duration} onChange={(event) => setDuration(event.target.value)} /></label>
            <label>File audio<input type="file" accept="audio/*" onChange={(event) => setAudio(event.target.files?.[0] ?? null)} /></label>
            <label>Cover lagu <span className="admin-muted">(opsional)</span><input type="file" accept="image/*" onChange={(event) => setCover(event.target.files?.[0] ?? null)} /></label>
            <label>Video musik <span className="admin-muted">(opsional)</span><input type="file" accept="video/*" onChange={(event) => setVideo(event.target.files?.[0] ?? null)} /></label>
          </div>
          <button className="pill" type="submit" disabled={busy}>{busy ? 'Mengunggah…' : 'Simpan ke katalog'}</button>
          {message ? <p className="admin-message" role="status">{message}</p> : null}
        </form>
      )}
      <p className="admin-view__footnote">Lagu yang disimpan tampil di katalog untuk semua pengguna. Hak untuk menambah lagu tetap dibatasi oleh Supabase.</p>
    </section>
  );
}

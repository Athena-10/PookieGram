import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import { postApi, userApi } from '../services/api';
import { useAuth } from '../App';

/* ─── Story circle ─── */
function StoryCircle({ username, avatarUrl, isOwn, onClick }) {
  const src = avatarUrl || `https://api.dicebear.com/8.x/thumbs/svg?seed=${username}&backgroundColor=ff6b9d,c084fc`;
  return (
    <div
      onClick={onClick}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', cursor: 'pointer', flexShrink: 0 }}
    >
      <div style={{
        width: '64px', height: '64px',
        borderRadius: '50%',
        padding: '3px',
        background: isOwn ? 'var(--pink-pale)' : 'linear-gradient(135deg,#FF6B9D,#C084FC,#FF8B64)',
        boxShadow: isOwn ? 'none' : '0 2px 12px rgba(255,107,157,0.35)',
      }}>
        <img
          src={src} alt={username}
          style={{ width: '100%', height: '100%', borderRadius: '50%', border: '3px solid white', objectFit: 'cover' }}
        />
        {isOwn && (
          <div style={{
            position: 'absolute', bottom: '-2px', right: '-2px',
            width: '22px', height: '22px',
            background: 'linear-gradient(135deg,#FF6B9D,#C084FC)',
            borderRadius: '50%',
            border: '2px solid white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '12px', color: 'white', fontWeight: 900,
          }}>+</div>
        )}
      </div>
      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-medium)', maxWidth: '64px', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {isOwn ? 'Your story' : username}
      </span>
    </div>
  );
}

/* ─── Suggested user card ─── */
function SuggestedUser({ suggested, onFollow }) {
  const navigate = useNavigate();
  const [following, setFollowing] = useState(false);
  const src = suggested.avatarUrl || `https://api.dicebear.com/8.x/thumbs/svg?seed=${suggested.username}&backgroundColor=ff6b9d,c084fc`;

  const handleFollow = async () => {
    setFollowing(true);
    try {
      await userApi.follow(suggested.username);
      onFollow?.(suggested.username);
    } catch { setFollowing(false); }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <img
        src={src} alt={suggested.username}
        className="avatar avatar-md"
        style={{ border: '2px solid var(--pink-light)', cursor: 'pointer', flexShrink: 0 }}
        onClick={() => navigate(`/profile/${suggested.username}`)}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{ fontWeight: 800, fontSize: '13px', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          onClick={() => navigate(`/profile/${suggested.username}`)}
        >
          {suggested.fullName || suggested.username}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-soft)' }}>@{suggested.username}</div>
      </div>
      <button
        onClick={handleFollow}
        className="btn btn-primary"
        style={{ padding: '6px 14px', fontSize: '12px', flexShrink: 0, opacity: following ? 0.5 : 1 }}
        disabled={following}
      >
        {following ? 'Following ✓' : 'Follow'}
      </button>
    </div>
  );
}

/* ════════════════════════════════════════════
   HOME PAGE
════════════════════════════════════════════ */
function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [posts,      setPosts]      = useState([]);
  const [suggested,  setSuggested]  = useState([]);
  const [page,       setPage]       = useState(0);
  const [hasMore,    setHasMore]    = useState(true);
  const [loading,    setLoading]    = useState(false);
  const [modalOpen,  setModalOpen]  = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  /* ─── Load feed ─── */
  const loadFeed = useCallback(async (pg = 0) => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await postApi.getFeed(pg, 6);
      const newPosts = res.data?.content || res.data || [];
      if (pg === 0) {
        setPosts(newPosts);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
      }
      setHasMore(newPosts.length === 6);
      setPage(pg);
    } catch {
      if (pg === 0) setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  /* ─── Load suggested users ─── */
  const loadSuggested = async () => {
    try {
      const res = await userApi.getSuggested();
      setSuggested(res.data?.slice(0, 5) || []);
    } catch { /* silent */ }
  };

  useEffect(() => {
    loadFeed(0);
    loadSuggested();
  }, []); // eslint-disable-line

  /* ─── Handlers ─── */
  const handleCreateSuccess = (newPost, isEdit) => {
    if (isEdit) {
      setPosts(prev => prev.map(p => p.id === newPost.id ? newPost : p));
    } else {
      setPosts(prev => [newPost, ...prev]);
    }
  };

  const handleEditPost = (post) => {
    setEditTarget(post);
    setModalOpen(true);
  };

  const handleDeletePost = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const openCreate = () => {
    setEditTarget(null);
    setModalOpen(true);
  };

  /* ─── Story usernames (own + following) ─── */
  const storyUsers = [
    { username: user?.username, avatarUrl: user?.avatarUrl, isOwn: true },
    ...suggested.slice(0, 6).map(s => ({ username: s.username, avatarUrl: s.avatarUrl })),
  ];

  return (
    <>
      <Navbar onCreatePost={openCreate} />

      <div style={{
        marginLeft: '240px',
        minHeight: '100vh',
        display: 'flex',
        gap: '28px',
        maxWidth: '1100px',
        padding: '28px 28px 80px',
      }}>

        {/* ── Main feed column ── */}
        <main style={{ flex: 1, maxWidth: '600px' }}>

          {/* Stories bar */}
          <div className="card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
            <div className="scroll-row">
              {storyUsers.map((s, i) => (
                <div key={i} style={{ position: 'relative' }}>
                  <StoryCircle
                    username={s.username}
                    avatarUrl={s.avatarUrl}
                    isOwn={s.isOwn}
                    onClick={s.isOwn ? openCreate : () => navigate(`/profile/${s.username}`)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Feed */}
          {loading && posts.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[1, 2, 3].map(i => (
                <div key={i} className="card" style={{ padding: '16px', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'center' }}>
                    <div className="skeleton" style={{ width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="skeleton" style={{ height: '14px', width: '55%' }} />
                      <div className="skeleton" style={{ height: '11px', width: '35%' }} />
                    </div>
                  </div>
                  <div className="skeleton" style={{ width: '100%', aspectRatio: '1/1', borderRadius: 'var(--r-lg)' }} />
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-icon">🌸</div>
                <h3>Your feed is empty!</h3>
                <p>Follow some pookies or create your first post to get started.</p>
                <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={openCreate}>
                  ✨ Create your first post
                </button>
              </div>
            </div>
          ) : (
            <>
              {posts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  onEdit={handleEditPost}
                  onDelete={handleDeletePost}
                />
              ))}

              {/* Load more */}
              {hasMore && (
                <div style={{ textAlign: 'center', marginTop: '8px' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => loadFeed(page + 1)}
                    disabled={loading}
                  >
                    {loading ? <><div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} /> Loading…</> : '✨ Load more'}
                  </button>
                </div>
              )}

              {!hasMore && posts.length > 0 && (
                <p style={{ textAlign: 'center', color: 'var(--text-soft)', fontSize: '13px', marginTop: '16px', fontWeight: 700 }}>
                  🌸 You've seen all the pookie posts!
                </p>
              )}
            </>
          )}
        </main>

        {/* ── Right sidebar ── */}
        <aside style={{ width: '280px', flexShrink: 0, position: 'sticky', top: '28px', alignSelf: 'flex-start' }}>
          {/* My profile mini */}
          <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <img
                src={user?.avatarUrl || `https://api.dicebear.com/8.x/thumbs/svg?seed=${user?.username}&backgroundColor=ff6b9d,c084fc`}
                alt={user?.username}
                className="avatar avatar-md"
                style={{ border: '2px solid var(--pink-light)', cursor: 'pointer' }}
                onClick={() => navigate(`/profile/${user?.username}`)}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: '14px' }}>{user?.fullName || user?.username}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-soft)' }}>@{user?.username}</div>
              </div>
            </div>
          </div>

          {/* Suggested for you */}
          {suggested.length > 0 && (
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontWeight: 800, fontSize: '13px', color: 'var(--text-medium)', letterSpacing: '0.3px' }}>
                  Suggested Pookies ✨
                </span>
                <span
                  style={{ fontSize: '12px', color: 'var(--pink)', fontWeight: 700, cursor: 'pointer' }}
                  onClick={() => navigate('/explore')}
                >
                  See all
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {suggested.map(s => (
                  <SuggestedUser
                    key={s.id}
                    suggested={s}
                    onFollow={un => setSuggested(prev => prev.filter(u => u.username !== un))}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <p style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '20px', lineHeight: 1.6, textAlign: 'center' }}>
            PookieGram © 2025 · Made with 💖 for CSE 472
          </p>
        </aside>
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <CreatePostModal
          editPost={editTarget}
          onClose={() => { setModalOpen(false); setEditTarget(null); }}
          onSuccess={handleCreateSuccess}
        />
      )}

      <style>{`
        @media (max-width: 1000px) { aside { display: none; } }
        @media (max-width: 768px) { main > div, main > * { margin-left: 0; } }
      `}</style>
    </>
  );
}

export default HomePage;

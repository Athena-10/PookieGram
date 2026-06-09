import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import { postApi, userApi } from '../services/api';

function ExplorePage() {
  const navigate = useNavigate();

  const [query,       setQuery]       = useState('');
  const [filter,      setFilter]      = useState('all');   // 'all' | 'posts' | 'users'
  const [posts,       setPosts]       = useState([]);
  const [users,       setUsers]       = useState([]);
  const [trending,    setTrending]    = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [modalOpen,   setModalOpen]   = useState(false);

  const debounceRef = useRef(null);

  /* ─── Load trending on mount ─── */
  useEffect(() => {
    const load = async () => {
      try {
        const res = await postApi.getAll(0, 12);
        setTrending(res.data?.content || res.data || []);
      } catch { /* silent */ }
    };
    load();
  }, []);

  /* ─── Debounced search ─── */
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setPosts([]); setUsers([]); setHasSearched(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true); setHasSearched(true);
      try {
        const promises = [];
        if (filter === 'all' || filter === 'posts') promises.push(postApi.search(query));
        if (filter === 'all' || filter === 'users') promises.push(userApi.search(query));

        const results = await Promise.all(promises);
        let pi = 0, ui = 0;
        if (filter === 'all' || filter === 'posts') {
          setPosts(results[pi]?.data?.content || results[pi]?.data || []);
          pi++;
        } else setPosts([]);

        if (filter === 'all' || filter === 'users') {
          setUsers(results[pi]?.data?.content || results[pi]?.data || []);
        } else setUsers([]);

      } catch { setPosts([]); setUsers([]); }
      finally { setLoading(false); }
    }, 400);
  }, [query, filter]);

  /* ─── User result card ─── */
  const UserResult = ({ u }) => {
    const [followed, setFollowed] = useState(u.followedByMe || false);
    const src = u.avatarUrl || `https://api.dicebear.com/8.x/thumbs/svg?seed=${u.username}&backgroundColor=ff6b9d,c084fc`;

    const toggle = async (e) => {
      e.stopPropagation();
      const was = followed;
      setFollowed(!was);
      try {
        if (was) await userApi.unfollow(u.username);
        else     await userApi.follow(u.username);
      } catch { setFollowed(was); }
    };

    return (
      <div
        className="card animate-fadeInUp"
        style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
        onClick={() => navigate(`/profile/${u.username}`)}
      >
        <img src={src} alt={u.username} className="avatar avatar-lg" style={{ border: '2px solid var(--pink-light)' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: '15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {u.fullName || u.username}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-soft)', marginBottom: '4px' }}>@{u.username}</div>
          {u.bio && (
            <div style={{ fontSize: '12px', color: 'var(--text-medium)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {u.bio}
            </div>
          )}
        </div>
        <button
          className={followed ? 'btn btn-secondary' : 'btn btn-primary'}
          onClick={toggle}
          style={{ fontSize: '12px', padding: '7px 16px', flexShrink: 0 }}
        >
          {followed ? '✓ Following' : '+ Follow'}
        </button>
      </div>
    );
  };

  const FILTERS = [
    { key: 'all',   label: '🔍 All'   },
    { key: 'posts', label: '📸 Posts' },
    { key: 'users', label: '👥 People' },
  ];

  return (
    <>
      <Navbar onCreatePost={() => setModalOpen(true)} />

      <div style={{ marginLeft: '240px', maxWidth: '900px', padding: '28px 28px 80px' }}>

        {/* ── Search header ── */}
        <div className="card" style={{ padding: '24px 28px', marginBottom: '24px' }}>
          <h1 style={{
            fontFamily: 'Fredoka One, cursive',
            fontSize: '28px',
            background: 'linear-gradient(135deg,#FF6B9D,#C084FC)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '16px',
          }}>
            Explore Pookies 🔍
          </h1>

          {/* Search input */}
          <div style={{ position: 'relative', marginBottom: '14px' }}>
            <span style={{
              position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
              fontSize: '18px', pointerEvents: 'none',
            }}>🔍</span>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search posts, captions, #tags, or @people…"
              className="input"
              style={{ paddingLeft: '42px', fontSize: '15px', padding: '13px 16px 13px 42px' }}
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'var(--text-soft)',
                }}
              >×</button>
            )}
          </div>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: '8px' }}>
            {FILTERS.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                style={{
                  padding: '7px 18px',
                  borderRadius: 'var(--r-full)',
                  border: 'none',
                  fontFamily: 'Nunito, sans-serif',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  background: filter === f.key ? 'linear-gradient(135deg,#FF6B9D,#C084FC)' : 'var(--pink-blush)',
                  color: filter === f.key ? 'white' : 'var(--text-soft)',
                  boxShadow: filter === f.key ? 'var(--shadow-sm)' : 'none',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Results ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <div className="spinner" style={{ margin: '0 auto 16px' }} />
            <p style={{ color: 'var(--text-soft)', fontWeight: 700 }}>Searching the pookie universe…</p>
          </div>
        ) : hasSearched ? (
          <>
            {/* User results */}
            {(filter === 'all' || filter === 'users') && users.length > 0 && (
              <section style={{ marginBottom: '28px' }}>
                <h2 style={{ fontFamily: 'Fredoka One, cursive', fontSize: '18px', color: 'var(--text-medium)', marginBottom: '14px' }}>
                  👥 People ({users.length})
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {users.map(u => <UserResult key={u.id} u={u} />)}
                </div>
              </section>
            )}

            {/* Post results */}
            {(filter === 'all' || filter === 'posts') && posts.length > 0 && (
              <section>
                <h2 style={{ fontFamily: 'Fredoka One, cursive', fontSize: '18px', color: 'var(--text-medium)', marginBottom: '14px' }}>
                  📸 Posts ({posts.length})
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: '20px' }}>
                  {posts.map(post => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onEdit={() => {}}
                      onDelete={() => setPosts(prev => prev.filter(p => p.id !== post.id))}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* No results */}
            {posts.length === 0 && users.length === 0 && (
              <div className="card">
                <div className="empty-state">
                  <div className="empty-icon">🔍</div>
                  <h3>No results for "{query}"</h3>
                  <p>Try a different keyword, hashtag, or username.</p>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Trending (before search) */
          <>
            <h2 style={{ fontFamily: 'Fredoka One, cursive', fontSize: '22px', color: 'var(--text-medium)', marginBottom: '18px' }}>
              🌟 Trending Posts
            </h2>
            {trending.length === 0 ? (
              <div className="card">
                <div className="empty-state">
                  <div className="empty-icon">🌸</div>
                  <h3>Nothing here yet!</h3>
                  <p>Be the first to post something pookie.</p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: '20px' }}>
                {trending.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onEdit={() => {}}
                    onDelete={() => setTrending(prev => prev.filter(p => p.id !== post.id))}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {modalOpen && (
        <CreatePostModal
          onClose={() => setModalOpen(false)}
          onSuccess={() => setModalOpen(false)}
        />
      )}

      <style>{`@media(max-width:768px){div[style*="marginLeft: '240px'"]{margin-left:0!important;}}`}</style>
    </>
  );
}

export default ExplorePage;

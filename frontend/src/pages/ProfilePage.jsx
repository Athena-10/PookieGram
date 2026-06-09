import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import { userApi, postApi } from '../services/api';
import { useAuth } from '../App';

function ProfilePage() {
  const { username } = useParams();
  const { user: me, updateUser } = useAuth();
  const navigate = useNavigate();
  const isOwn = me?.username === username;

  const [profile,    setProfile]    = useState(null);
  const [posts,      setPosts]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [following,  setFollowing]  = useState(false);
  const [modalOpen,  setModalOpen]  = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editingBio, setEditingBio] = useState(false);
  const [bioInput,   setBioInput]   = useState('');
  const [nameInput,  setNameInput]  = useState('');
  const [activeTab,  setActiveTab]  = useState('posts');
  const [error,      setError]      = useState('');

  /* ─── Load profile + posts ─── */
  useEffect(() => {
    const load = async () => {
      setLoading(true); setError('');
      try {
        const [profileRes, postsRes] = await Promise.all([
          userApi.getProfile(username),
          postApi.getByUser(username),
        ]);
        setProfile(profileRes.data);
        setFollowing(profileRes.data?.followedByMe || false);
        const postData = postsRes.data?.content || postsRes.data || [];
        setPosts(postData);
        setBioInput(profileRes.data?.bio || '');
        setNameInput(profileRes.data?.fullName || '');
      } catch {
        setError('Could not load profile.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [username]);

  /* ─── Follow / Unfollow ─── */
  const handleFollowToggle = async () => {
    const wasFollowing = following;
    setFollowing(!wasFollowing);
    setProfile(p => ({
      ...p,
      followerCount: wasFollowing ? p.followerCount - 1 : p.followerCount + 1,
    }));
    try {
      if (wasFollowing) await userApi.unfollow(username);
      else              await userApi.follow(username);
    } catch {
      setFollowing(wasFollowing);
      setProfile(p => ({
        ...p,
        followerCount: wasFollowing ? p.followerCount + 1 : p.followerCount - 1,
      }));
    }
  };

  /* ─── Save bio/name edit ─── */
  const handleSaveBio = async () => {
    try {
      const res = await userApi.updateProfile({ fullName: nameInput, bio: bioInput });
      setProfile(p => ({ ...p, fullName: nameInput, bio: bioInput }));
      updateUser({ fullName: nameInput, bio: bioInput });
      setEditingBio(false);
    } catch {
      alert('Could not save profile.');
    }
  };

  /* ─── Post CRUD callbacks ─── */
  const handleCreateSuccess = (newPost, isEdit) => {
    if (isEdit) {
      setPosts(prev => prev.map(p => p.id === newPost.id ? newPost : p));
    } else {
      setPosts(prev => [newPost, ...prev]);
      setProfile(p => ({ ...p, postCount: (p?.postCount || 0) + 1 }));
    }
  };

  const handleEditPost  = (post) => { setEditTarget(post); setModalOpen(true); };
  const handleDeletePost = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    setProfile(p => ({ ...p, postCount: Math.max(0, (p?.postCount || 1) - 1) }));
  };

  const openCreate = () => { setEditTarget(null); setModalOpen(true); };

  const avatarSrc = profile?.avatarUrl
    || `https://api.dicebear.com/8.x/thumbs/svg?seed=${username}&backgroundColor=ff6b9d,c084fc`;

  /* ─── Stat block ─── */
  const Stat = ({ value, label }) => (
    <div style={{ textAlign: 'center', cursor: 'default' }}>
      <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: '22px', color: 'var(--text-dark)', lineHeight: 1 }}>
        {value ?? '—'}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--text-soft)', fontWeight: 700, marginTop: '2px' }}>{label}</div>
    </div>
  );

  if (loading) return (
    <>
      <Navbar onCreatePost={openCreate} />
      <div style={{ marginLeft: '240px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-soft)', fontWeight: 700 }}>Loading pookie profile…</p>
        </div>
      </div>
    </>
  );

  if (error) return (
    <>
      <Navbar onCreatePost={openCreate} />
      <div style={{ marginLeft: '240px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="empty-state">
          <div className="empty-icon">😿</div>
          <h3>Profile not found</h3>
          <p>{error}</p>
          <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => navigate('/')}>← Go Home</button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Navbar onCreatePost={openCreate} />

      <div style={{ marginLeft: '240px', maxWidth: '900px', padding: '28px 28px 80px' }}>

        {/* ── Profile header card ── */}
        <div className="card" style={{ marginBottom: '24px', overflow: 'hidden' }}>

          {/* Gradient banner */}
          <div style={{
            height: '160px',
            background: `linear-gradient(135deg, #FF6B9D, #C084FC, #FF8B64)`,
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)',
            }} />
            {/* Floating emoji decorations */}
            {['✨','🌸','💫'].map((e, i) => (
              <span key={i} style={{
                position: 'absolute',
                top: `${20 + i * 30}%`,
                right: `${10 + i * 20}%`,
                fontSize: '28px',
                opacity: 0.6,
                animation: `float ${3 + i}s ease-in-out ${i * 0.5}s infinite`,
              }}>{e}</span>
            ))}
          </div>

          <div style={{ padding: '0 24px 24px' }}>
            {/* Avatar + actions row */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '16px', marginTop: '-50px' }}>
              <div style={{
                width: '100px', height: '100px',
                borderRadius: '50%', padding: '4px',
                background: 'linear-gradient(135deg,#FF6B9D,#C084FC)',
                boxShadow: '0 4px 20px rgba(255,107,157,0.4)',
              }}>
                <img
                  src={avatarSrc}
                  alt={username}
                  style={{ width: '100%', height: '100%', borderRadius: '50%', border: '4px solid white', objectFit: 'cover' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', paddingBottom: '4px' }}>
                {isOwn ? (
                  <>
                    <button
                      className="btn btn-secondary"
                      onClick={() => setEditingBio(v => !v)}
                      style={{ fontSize: '13px', padding: '8px 18px' }}
                    >
                      {editingBio ? 'Cancel' : '✏️ Edit Profile'}
                    </button>
                    <button className="btn btn-primary" onClick={openCreate} style={{ fontSize: '13px', padding: '8px 18px' }}>
                      ✨ New Post
                    </button>
                  </>
                ) : (
                  <button
                    className={following ? 'btn btn-secondary' : 'btn btn-primary'}
                    onClick={handleFollowToggle}
                    style={{ fontSize: '13px', padding: '8px 20px' }}
                  >
                    {following ? '✓ Following' : '+ Follow'}
                  </button>
                )}
              </div>
            </div>

            {/* Name + username */}
            {editingBio ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '420px' }}>
                <div className="input-wrap">
                  <label>Full Name</label>
                  <input type="text" value={nameInput} onChange={e => setNameInput(e.target.value)} className="input" maxLength={60} />
                </div>
                <div className="input-wrap">
                  <label>Bio</label>
                  <textarea value={bioInput} onChange={e => setBioInput(e.target.value)} className="textarea" rows={2} maxLength={160} placeholder="Tell the world who you are! 🌸" />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-primary" onClick={handleSaveBio} style={{ fontSize: '13px' }}>💾 Save</button>
                  <button className="btn btn-ghost" onClick={() => setEditingBio(false)} style={{ fontSize: '13px' }}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: '24px', color: 'var(--text-dark)', marginBottom: '2px' }}>
                  {profile?.fullName || username}
                </div>
                <div style={{ fontSize: '14px', color: 'var(--pink)', fontWeight: 700, marginBottom: '8px' }}>@{username}</div>
                {profile?.bio && (
                  <p style={{ fontSize: '14px', color: 'var(--text-medium)', lineHeight: 1.55, marginBottom: '12px', maxWidth: '480px' }}>
                    {profile.bio}
                  </p>
                )}
              </>
            )}

            {/* Stats row */}
            <div style={{ display: 'flex', gap: '32px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--divider)' }}>
              <Stat value={profile?.postCount ?? posts.length} label="Posts" />
              <Stat value={profile?.followerCount ?? 0} label="Followers" />
              <Stat value={profile?.followingCount ?? 0} label="Following" />
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px' }}>
          {['posts', 'liked'].map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              style={{
                padding: '9px 22px',
                borderRadius: 'var(--r-full)',
                border: 'none',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: activeTab === t ? 'linear-gradient(135deg,#FF6B9D,#C084FC)' : 'rgba(255,255,255,0.7)',
                color: activeTab === t ? 'white' : 'var(--text-soft)',
                boxShadow: activeTab === t ? 'var(--shadow-md)' : 'none',
              }}
            >
              {t === 'posts' ? `🌸 Posts (${posts.length})` : '🤩 WOW\'d'}
            </button>
          ))}
        </div>

        {/* ── Posts grid / list ── */}
        {activeTab === 'posts' && (
          posts.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-icon">{isOwn ? '📸' : '🌙'}</div>
                <h3>{isOwn ? 'Share your first moment!' : 'No posts yet'}</h3>
                <p>{isOwn ? 'Click "New Post" to share something pookie with the world.' : `@${username} hasn't posted anything yet.`}</p>
                {isOwn && (
                  <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={openCreate}>
                    ✨ Create Post
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {posts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  onEdit={handleEditPost}
                  onDelete={handleDeletePost}
                />
              ))}
            </div>
          )
        )}

        {activeTab === 'liked' && (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">🤩</div>
              <h3>WOW'd posts</h3>
              <p>Posts you've reacted to with WOW will appear here.</p>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <CreatePostModal
          editPost={editTarget}
          onClose={() => { setModalOpen(false); setEditTarget(null); }}
          onSuccess={handleCreateSuccess}
        />
      )}

      <style>{`@media(max-width:768px){div[style*="marginLeft: '240px'"]{margin-left:0!important;}}`}</style>
    </>
  );
}

export default ProfilePage;

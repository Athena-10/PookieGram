import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { postApi, commentApi } from '../services/api';
import { useAuth } from '../App';

/* ════════════════════════════════════════════
   WOW BUTTON with particle explosion
════════════════════════════════════════════ */
const WOW_EMOJIS = ['✨', '⭐', '💫', '🌟', '✦', '⚡'];

function WowButton({ postId, initialCount = 0, initialWowed = false }) {
  const [wowed,    setWowed]    = useState(initialWowed);
  const [count,    setCount]    = useState(initialCount);
  const [popping,  setPopping]  = useState(false);
  const [particles, setParticles] = useState([]);

  const fire = async () => {
    if (popping) return;

    const nextWowed = !wowed;
    setWowed(nextWowed);
    setCount(c => nextWowed ? c + 1 : Math.max(0, c - 1));
    setPopping(true);

    if (nextWowed) {
      const ps = WOW_EMOJIS.map((emoji, i) => {
        const angle = (i / WOW_EMOJIS.length) * 2 * Math.PI;
        return {
          id:    `${Date.now()}-${i}`,
          emoji,
          tx: Math.cos(angle) * 38,
          ty: Math.sin(angle) * 38,
        };
      });
      setParticles(ps);
      setTimeout(() => setParticles([]), 700);
    }

    setTimeout(() => setPopping(false), 420);

    try {
      await postApi.toggleWow(postId);
    } catch {
      // Revert optimistic update
      setWowed(!nextWowed);
      setCount(c => !nextWowed ? c + 1 : Math.max(0, c - 1));
    }
  };

  return (
    <div className="wow-container">
      {particles.map(p => (
        <span
          key={p.id}
          className="wow-particle"
          style={{ '--tx': `${p.tx}px`, '--ty': `${p.ty}px` }}
        >
          {p.emoji}
        </span>
      ))}
      <button
        className={`wow-btn${wowed ? ' wowed' : ''}${popping ? ' popping' : ''}`}
        onClick={fire}
      >
        <span style={{ fontSize: '17px' }}>{wowed ? '🤩' : '😮'}</span>
        <span>WOW{count > 0 ? ` ${count}` : ''}</span>
      </button>
    </div>
  );
}

/* ════════════════════════════════════════════
   TIME FORMATTER
════════════════════════════════════════════ */
function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/* ════════════════════════════════════════════
   CAPTION with hashtags highlighted
════════════════════════════════════════════ */
function Caption({ text, maxLen = 120 }) {
  const [expanded, setExpanded] = useState(false);
  const display = (!expanded && text?.length > maxLen) ? text.slice(0, maxLen) + '…' : text;

  const parts = display?.split(/(#\w+)/g) || [];
  return (
    <p style={{ fontSize: '14px', lineHeight: 1.55, color: 'var(--text-dark)' }}>
      {parts.map((part, i) =>
        /^#\w+/.test(part)
          ? <span key={i} className="hashtag">{part}</span>
          : part
      )}
      {!expanded && text?.length > maxLen && (
        <button
          onClick={() => setExpanded(true)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-soft)', fontWeight: 700, fontSize: '13px', marginLeft: '4px' }}
        >
          more
        </button>
      )}
    </p>
  );
}

/* ════════════════════════════════════════════
   COMMENT SECTION
════════════════════════════════════════════ */
function Comments({ postId, commentCount }) {
  const { user } = useAuth();
  const [open,     setOpen]     = useState(false);
  const [comments, setComments] = useState([]);
  const [text,     setText]     = useState('');
  const [loading,  setLoading]  = useState(false);
  const inputRef = useRef();

  const load = async () => {
    if (!open) {
      setLoading(true);
      try {
        const res = await commentApi.getAll(postId);
        setComments(res.data || []);
      } catch { /* silent */ }
      finally { setLoading(false); }
    }
    setOpen(v => !v);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await commentApi.add(postId, text.trim());
      setComments(prev => [res.data, ...prev]);
      setText('');
    } catch { /* silent */ }
  };

  const remove = async (commentId) => {
    try {
      await commentApi.delete(postId, commentId);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch { /* silent */ }
  };

  const avatarFor = (username) =>
    `https://api.dicebear.com/8.x/thumbs/svg?seed=${username}&backgroundColor=ff6b9d,c084fc`;

  return (
    <div>
      <button
        onClick={load}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', color: 'var(--text-soft)', fontWeight: 700, padding: '0' }}
      >
        💬 {commentCount > 0 ? `${commentCount} comment${commentCount > 1 ? 's' : ''}` : 'Add a comment…'}
      </button>

      {open && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Input */}
          <form onSubmit={submit} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <img src={avatarFor(user?.username)} alt="" className="avatar avatar-sm" style={{ border: '2px solid var(--pink-light)' }} />
            <input
              ref={inputRef}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Write something pookie… 🌸"
              className="input"
              style={{ flex: 1, padding: '8px 12px', fontSize: '13px' }}
              maxLength={300}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: '8px 14px', fontSize: '13px' }}
              disabled={!text.trim()}
            >
              Post
            </button>
          </form>

          {/* Comment list */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '8px' }}><div className="spinner" style={{ width: '24px', height: '24px', margin: '0 auto' }} /></div>
          ) : comments.length === 0 ? (
            <p style={{ fontSize: '13px', color: 'var(--text-soft)', textAlign: 'center', padding: '8px 0' }}>
              No comments yet. Be the first pookie! 🌸
            </p>
          ) : (
            comments.map(c => (
              <div key={c.id} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <img src={avatarFor(c.username)} alt="" className="avatar avatar-sm" style={{ border: '2px solid var(--pink-light)' }} />
                <div style={{ flex: 1, background: 'var(--pink-blush)', borderRadius: 'var(--r-md)', padding: '8px 12px' }}>
                  <span style={{ fontWeight: 800, fontSize: '12px', color: 'var(--pink)', marginRight: '6px' }}>@{c.username}</span>
                  <span style={{ fontSize: '13px', color: 'var(--text-dark)' }}>{c.text}</span>
                </div>
                {(user?.username === c.username) && (
                  <button
                    onClick={() => remove(c.id)}
                    className="btn-icon"
                    style={{ width: '26px', height: '26px', fontSize: '13px', flexShrink: 0 }}
                    title="Delete"
                  >
                    🗑
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════
   POST CARD (main export)
════════════════════════════════════════════ */
function PostCard({ post, onEdit, onDelete }) {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef();

  const isOwner = user?.username === post.username || user?.id === post.userId;

  // Close menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const avatarSrc = post.authorAvatarUrl
    || `https://api.dicebear.com/8.x/thumbs/svg?seed=${post.username}&backgroundColor=ff6b9d,c084fc`;

  const handleDelete = async () => {
    if (!window.confirm('Delete this post? 🥺')) return;
    try {
      await postApi.delete(post.id);
      onDelete?.(post.id);
    } catch {
      alert('Could not delete post.');
    }
    setMenu(false);
  };

  return (
    <div
      className="card animate-fadeInUp"
      style={{ overflow: 'hidden', marginBottom: '20px' }}
    >
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px 10px' }}>
        <img
          src={avatarSrc}
          alt={post.username}
          className="avatar avatar-md"
          style={{ border: '2px solid var(--pink-light)', cursor: 'pointer' }}
          onClick={() => navigate(`/profile/${post.username}`)}
        />
        <div style={{ flex: 1 }}>
          <div
            style={{ fontWeight: 800, fontSize: '14px', color: 'var(--text-dark)', cursor: 'pointer' }}
            onClick={() => navigate(`/profile/${post.username}`)}
          >
            {post.fullName || post.username}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-soft)' }}>
            @{post.username} · {timeAgo(post.createdAt)}
          </div>
        </div>

        {/* Options menu (owner only) */}
        {isOwner && (
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setMenu(v => !v)}
              className="btn-icon"
              style={{ fontSize: '20px', color: 'var(--text-soft)' }}
            >
              ⋯
            </button>
            {menu && (
              <div style={{
                position: 'absolute', top: '100%', right: 0,
                background: 'white', borderRadius: 'var(--r-lg)',
                boxShadow: 'var(--shadow-lg)', border: 'var(--border)',
                minWidth: '140px', overflow: 'hidden',
                animation: 'fadeInDown 0.18s ease', zIndex: 50,
              }}>
                <button
                  onClick={() => { onEdit?.(post); setMenu(false); }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Nunito', fontWeight: 700, fontSize: '13px', color: 'var(--text-medium)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--pink-pale)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  ✏️ Edit Post
                </button>
                <hr className="divider" />
                <button
                  onClick={handleDelete}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Nunito', fontWeight: 700, fontSize: '13px', color: '#ef4444' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  🗑 Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Image ── */}
      {post.imageUrl && (
        <div className="post-image-wrap">
          <img
            src={post.imageUrl}
            alt={post.caption || 'Post image'}
            loading="lazy"
            onError={e => { e.target.style.display = 'none'; }}
          />
        </div>
      )}

      {/* ── Body ── */}
      <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Actions row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <WowButton
            postId={post.id}
            initialCount={post.wowCount || 0}
            initialWowed={post.wowedByMe || false}
          />
          {/* Tag badges */}
          {post.tags?.slice(0, 3).map(tag => (
            <span key={tag} className="badge badge-lavender">#{tag}</span>
          ))}
        </div>

        {/* Caption */}
        {post.caption && <Caption text={post.caption} />}

        {/* Comments */}
        <Comments postId={post.id} commentCount={post.commentCount || 0} />
      </div>
    </div>
  );
}

export default PostCard;

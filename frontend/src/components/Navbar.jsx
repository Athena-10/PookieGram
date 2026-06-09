import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

const NAV_ITEMS = [
  { to: '/',        icon: '🏠', label: 'Home'    },
  { to: '/explore', icon: '🔍', label: 'Explore' },
];

function Navbar({ onCreatePost }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const avatarSrc = user?.avatarUrl
    || `https://api.dicebear.com/8.x/thumbs/svg?seed=${user?.username}&backgroundColor=ff6b9d,c084fc`;

  return (
    <>
      {/* ─── Desktop / Tablet Sidebar ─── */}
      <nav style={{
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        width: '240px',
        background: 'rgba(255,255,255,0.88)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,107,157,0.14)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        gap: '8px',
        zIndex: 100,
        boxShadow: '4px 0 24px rgba(255,107,157,0.08)',
      }}>

        {/* Logo */}
        <div style={{ padding: '8px 12px 24px', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <span style={{
            fontFamily: 'Pacifico, cursive',
            fontSize: '26px',
            background: 'linear-gradient(135deg, #FF6B9D, #C084FC)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            display: 'block',
          }}>
            PookieGram
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-soft)', fontWeight: 700, letterSpacing: '1px', marginTop: '2px', display: 'block' }}>
            ✨ your pookie moments
          </span>
        </div>

        {/* Nav links */}
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '11px 16px',
              borderRadius: 'var(--r-lg)',
              textDecoration: 'none',
              fontWeight: isActive ? 800 : 600,
              fontSize: '15px',
              color: isActive ? 'var(--pink)' : 'var(--text-medium)',
              background: isActive ? 'var(--pink-pale)' : 'transparent',
              transition: 'all 0.2s ease',
            })}
          >
            <span style={{ fontSize: '20px' }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        {/* Profile link */}
        <NavLink
          to={`/profile/${user?.username}`}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '11px 16px',
            borderRadius: 'var(--r-lg)',
            textDecoration: 'none',
            fontWeight: isActive ? 800 : 600,
            fontSize: '15px',
            color: isActive ? 'var(--pink)' : 'var(--text-medium)',
            background: isActive ? 'var(--pink-pale)' : 'transparent',
            transition: 'all 0.2s ease',
          })}
        >
          <span style={{ fontSize: '20px' }}>👤</span>
          Profile
        </NavLink>

        {/* Create post button */}
        <button
          onClick={onCreatePost}
          style={{
            marginTop: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 18px',
            borderRadius: 'var(--r-full)',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'Nunito, sans-serif',
            fontWeight: 800,
            fontSize: '14px',
            color: 'white',
            background: 'linear-gradient(135deg, #FF6B9D, #C084FC)',
            boxShadow: '0 4px 16px rgba(255,107,157,0.35)',
            transition: 'all 0.25s ease',
            letterSpacing: '0.3px',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(255,107,157,0.45)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(255,107,157,0.35)'; }}
        >
          <span style={{ fontSize: '18px' }}>✨</span>
          Create Post
        </button>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* User card at bottom */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px',
          borderRadius: 'var(--r-lg)',
          background: 'var(--pink-blush)',
          border: 'var(--border)',
          position: 'relative',
          cursor: 'pointer',
        }}
          onClick={() => setShowMenu(v => !v)}
        >
          <img
            src={avatarSrc}
            alt={user?.username}
            className="avatar avatar-sm"
            style={{ border: '2px solid var(--pink-light)' }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--text-dark)', truncate: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {user?.fullName || user?.username}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-soft)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              @{user?.username}
            </div>
          </div>
          <span style={{ fontSize: '16px', color: 'var(--text-soft)' }}>⋮</span>

          {/* Dropdown menu */}
          {showMenu && (
            <div style={{
              position: 'absolute',
              bottom: 'calc(100% + 8px)',
              left: 0,
              right: 0,
              background: 'white',
              borderRadius: 'var(--r-lg)',
              boxShadow: 'var(--shadow-lg)',
              border: 'var(--border)',
              overflow: 'hidden',
              animation: 'fadeInDown 0.2s ease',
              zIndex: 200,
            }}>
              <button
                onClick={(e) => { e.stopPropagation(); navigate(`/profile/${user?.username}`); setShowMenu(false); }}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '11px 14px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Nunito', fontWeight: 700, fontSize: '13px', color: 'var(--text-medium)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--pink-pale)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <span>👤</span> View Profile
              </button>
              <hr className="divider" />
              <button
                onClick={(e) => { e.stopPropagation(); handleLogout(); }}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '11px 14px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Nunito', fontWeight: 700, fontSize: '13px', color: '#ef4444' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <span>🚪</span> Log Out
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* ─── Mobile bottom bar ─── */}
      <nav style={{
        display: 'none',
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,107,157,0.14)',
        padding: '8px 12px',
        zIndex: 100,
        justifyContent: 'space-around',
        alignItems: 'center',
      }}
        className="mobile-nav"
      >
        {[
          { to: '/', icon: '🏠', end: true },
          { to: '/explore', icon: '🔍' },
          { action: onCreatePost, icon: '✨', isButton: true },
          { to: `/profile/${user?.username}`, icon: '👤' },
        ].map((item, i) =>
          item.isButton ? (
            <button key={i} onClick={item.action} style={{
              background: 'linear-gradient(135deg,#FF6B9D,#C084FC)',
              border: 'none', borderRadius: '50%',
              width: '44px', height: '44px',
              fontSize: '22px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(255,107,157,0.4)',
              marginTop: '-8px',
            }}>
              {item.icon}
            </button>
          ) : (
            <NavLink key={i} to={item.to} end={item.end} style={{ fontSize: '24px', textDecoration: 'none', padding: '8px' }}>
              {item.icon}
            </NavLink>
          )
        )}
      </nav>

      <style>{`
        @media (max-width: 768px) {
          .mobile-nav { display: flex !important; }
          nav:not(.mobile-nav) { display: none !important; }
        }
      `}</style>
    </>
  );
}

export default Navbar;

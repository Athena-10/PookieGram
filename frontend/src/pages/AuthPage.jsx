import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../App';

/* ─── Floating decoration emojis ─── */
const FLOATERS = [
  { emoji: '🌸', top: '8%',  left: '5%',  delay: '0s',   size: '36px' },
  { emoji: '✨', top: '15%', left: '90%', delay: '0.6s', size: '28px' },
  { emoji: '🦋', top: '40%', left: '3%',  delay: '1s',   size: '32px' },
  { emoji: '💖', top: '60%', left: '92%', delay: '0.3s', size: '30px' },
  { emoji: '🌺', top: '78%', left: '8%',  delay: '0.8s', size: '34px' },
  { emoji: '⭐', top: '85%', left: '88%', delay: '1.2s', size: '26px' },
  { emoji: '🌙', top: '28%', left: '94%', delay: '0.4s', size: '30px' },
  { emoji: '💫', top: '52%', left: '96%', delay: '1.5s', size: '24px' },
  { emoji: '🎀', top: '70%', left: '2%',  delay: '0.2s', size: '32px' },
];

function AuthPage() {
  const navigate = useNavigate();
  const { login }  = useAuth();

  const [tab,      setTab]      = useState('login');   // 'login' | 'register'
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');

  // Login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regUsername,  setRegUsername]  = useState('');
  const [regEmail,     setRegEmail]     = useState('');
  const [regFullName,  setRegFullName]  = useState('');
  const [regPassword,  setRegPassword]  = useState('');
  const [regConfirm,   setRegConfirm]   = useState('');

  const switchTab = (t) => {
    setTab(t);
    setError('');
    setSuccess('');
  };

  /* ─── Login ─── */
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!loginUsername || !loginPassword) { setError('Fill in all fields! 🌸'); return; }

    setLoading(true);
    try {
      const res  = await authApi.login({ username: loginUsername, password: loginPassword });
      const { token, user } = res.data;
      login(user, token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Wrong username or password 🥺');
    } finally {
      setLoading(false);
    }
  };

  /* ─── Register ─── */
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!regUsername || !regEmail || !regFullName || !regPassword || !regConfirm)
      return setError('Please fill in all fields! 🌸');

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(regUsername))
      return setError('Username: 3–20 chars, letters, numbers, underscores only.');

    if (!/\S+@\S+\.\S+/.test(regEmail))
      return setError('Please enter a valid email address.');

    if (regPassword.length < 8)
      return setError('Password must be at least 8 characters.');

    if (regPassword !== regConfirm)
      return setError('Passwords do not match! 🥺');

    setLoading(true);
    try {
      await authApi.register({
        username: regUsername,
        email:    regEmail,
        fullName: regFullName,
        password: regPassword,
      });
      setSuccess('Account created! 🎉 Please log in.');
      setTab('login');
      setLoginUsername(regUsername);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Floating decorations */}
      {FLOATERS.map((f, i) => (
        <div
          key={i}
          style={{
            position: 'fixed',
            top: f.top, left: f.left,
            fontSize: f.size,
            animation: `floatAlt 4s ease-in-out ${f.delay} infinite`,
            pointerEvents: 'none',
            zIndex: 0,
            userSelect: 'none',
          }}
        >
          {f.emoji}
        </div>
      ))}

      {/* Auth card */}
      <div
        className="card animate-fadeInUp"
        style={{
          width: '100%',
          maxWidth: '440px',
          padding: '40px 36px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '44px', marginBottom: '8px', animation: 'float 3s ease-in-out infinite' }}>
            🌸
          </div>
          <h1 style={{
            fontFamily: 'Pacifico, cursive',
            fontSize: '34px',
            lineHeight: 1.1,
            background: 'linear-gradient(135deg, #FF6B9D, #C084FC)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            PookieGram
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-soft)', marginTop: '6px', fontWeight: 600 }}>
            share your pookie moments with the world ✨
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{
          display: 'flex',
          background: 'var(--pink-blush)',
          borderRadius: 'var(--r-full)',
          padding: '4px',
          marginBottom: '28px',
        }}>
          {['login', 'register'].map(t => (
            <button
              key={t}
              onClick={() => switchTab(t)}
              style={{
                flex: 1,
                padding: '9px',
                borderRadius: 'var(--r-full)',
                border: 'none',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                background: tab === t ? 'linear-gradient(135deg,#FF6B9D,#C084FC)' : 'transparent',
                color: tab === t ? 'white' : 'var(--text-soft)',
                boxShadow: tab === t ? '0 2px 12px rgba(255,107,157,0.3)' : 'none',
                letterSpacing: '0.3px',
              }}
            >
              {t === 'login' ? '🔑 Log In' : '🌸 Sign Up'}
            </button>
          ))}
        </div>

        {/* Success alert */}
        {success && (
          <div className="alert alert-success" style={{ marginBottom: '16px' }}>
            🎉 {success}
          </div>
        )}

        {/* Error alert */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: '16px' }}>
            😿 {error}
          </div>
        )}

        {/* ── LOGIN FORM ── */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="input-wrap">
              <label>Username</label>
              <input
                type="text"
                value={loginUsername}
                onChange={e => setLoginUsername(e.target.value)}
                placeholder="your_username"
                className="input"
                autoComplete="username"
                autoFocus
              />
            </div>
            <div className="input-wrap">
              <label>Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="input"
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: '15px', marginTop: '4px' }}
              disabled={loading}
            >
              {loading ? <><div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Logging in…</> : '🌸 Log In'}
            </button>
            <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-soft)' }}>
              No account?{' '}
              <button
                type="button"
                onClick={() => switchTab('register')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--pink)', fontWeight: 800, fontFamily: 'Nunito', fontSize: '13px' }}
              >
                Sign up free! 💖
              </button>
            </p>
          </form>
        )}

        {/* ── REGISTER FORM ── */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="input-wrap">
                <label>Username</label>
                <input
                  type="text"
                  value={regUsername}
                  onChange={e => setRegUsername(e.target.value)}
                  placeholder="pookiegirl99"
                  className="input"
                  autoComplete="username"
                  maxLength={20}
                />
              </div>
              <div className="input-wrap">
                <label>Full Name</label>
                <input
                  type="text"
                  value={regFullName}
                  onChange={e => setRegFullName(e.target.value)}
                  placeholder="Pookie Queen"
                  className="input"
                  autoComplete="name"
                  maxLength={60}
                />
              </div>
            </div>
            <div className="input-wrap">
              <label>Email</label>
              <input
                type="email"
                value={regEmail}
                onChange={e => setRegEmail(e.target.value)}
                placeholder="pookie@email.com"
                className="input"
                autoComplete="email"
              />
            </div>
            <div className="input-wrap">
              <label>Password <span style={{ fontWeight: 400, color: 'var(--text-soft)' }}>(min 8 chars)</span></label>
              <input
                type="password"
                value={regPassword}
                onChange={e => setRegPassword(e.target.value)}
                placeholder="••••••••"
                className="input"
                autoComplete="new-password"
              />
            </div>
            <div className="input-wrap">
              <label>Confirm Password</label>
              <input
                type="password"
                value={regConfirm}
                onChange={e => setRegConfirm(e.target.value)}
                placeholder="••••••••"
                className="input"
                autoComplete="new-password"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: '15px', marginTop: '4px' }}
              disabled={loading}
            >
              {loading ? <><div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Creating…</> : '✨ Create Account'}
            </button>
            <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-soft)' }}>
              Already a pookie?{' '}
              <button
                type="button"
                onClick={() => switchTab('login')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--pink)', fontWeight: 800, fontFamily: 'Nunito', fontSize: '13px' }}
              >
                Log in here! 🔑
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthPage;

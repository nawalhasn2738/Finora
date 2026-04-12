import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { loginUser, registerUser, loginWithGoogle } from '../api/client';

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup' && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      if (mode === 'signup') {
        const data = await registerUser(formData.name || 'New User', formData.email, formData.password);
        localStorage.setItem('finora_user', JSON.stringify(data));
      } else {
        const data = await loginUser(formData.email, formData.password);
        localStorage.setItem('finora_user', JSON.stringify(data));
      }
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Authentication failed. Incorrect email or password.');
    }
  };

  const handleGoogleAuth = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        }).then(res => res.json());
        
        const data = await loginWithGoogle(userInfo);
        localStorage.setItem('finora_user', JSON.stringify(data));
        navigate('/home');
      } catch (err) {
        console.error("Failed to authenticate with Google", err);
        setError("Failed to authenticate with Google.");
      }
    },
    onError: errorResponse => {
      console.error(errorResponse);
      setError("Google Login failed.");
    }
  });

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem',
      background: 'var(--bg-deep)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Blurred Background Blob */}
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        background: 'var(--primary)',
        borderRadius: '50%',
        filter: 'blur(80px)',
        opacity: 0.3,
        zIndex: 0
      }} />

      <div className="card" style={{ 
        width: '100%', 
        maxWidth: '420px', 
        zIndex: 1, 
        padding: '40px',
        borderRadius: '20px',
        boxShadow: 'var(--shadow)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 className="finora-logo" style={{ margin: 0 }}>Finora</h1>
          <div className="finora-tagline" style={{ marginTop: '0.5rem' }}>
            Smart Expense Tracking
          </div>
        </div>

        <h1 style={{ fontWeight: '700', fontSize: '1.8rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h1>

        {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center', fontWeight: 'bold' }}>{error}</div>}
        
        <button 
          onClick={handleGoogleAuth}
          style={{
            width: '100%',
            background: 'white',
            color: '#1A2530',
            border: 'none',
            padding: '1rem',
            borderRadius: '50px',
            fontWeight: '600',
            fontSize: '1rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            transition: 'transform 0.2s',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          Continue with Google
        </button>

        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          margin: '1.5rem 0',
          color: 'var(--text-muted)'
        }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(148, 163, 184, 0.2)' }} />
          <span style={{ padding: '0 1rem', fontSize: '0.9rem' }}>or</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(148, 163, 184, 0.2)' }} />
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="form-group">
              <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
            </div>
          )}
          <div className="form-group">
            <input type="email" name="email" placeholder="Email address" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="form-group" style={{ marginBottom: mode === 'signup' ? '1.2rem' : '2rem' }}>
            <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
          </div>
          {mode === 'signup' && (
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <input type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} required />
              {error && <div style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.5rem' }}>{error}</div>}
            </div>
          )}

          <button type="submit" className="btn-primary">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          {mode === 'login' ? (
            <button 
              onClick={() => { setMode('signup'); setError(''); }} 
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              New here? Create account →
            </button>
          ) : (
            <button 
              onClick={() => { setMode('login'); setError(''); }} 
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              Already have an account? Sign in →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { ApiError } from '../services/api';
import type { LoginRequest } from '../services/api';
import DemoCredentialsInfo from '../components/DemoCredentialsInfo';
import LoadingSpinner from '../components/LoadingSpinner';
import * as Icons from '../components/Icons';

interface LoginPageProps {
  onLogin: (body: LoginRequest) => Promise<unknown>;
  onGoSignup: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onGoSignup }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await onLogin({ username: username.trim(), password });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <form onSubmit={submit} className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: 420, padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div className="animate-float" style={{ width: 56, height: 56, margin: '0 auto 0.75rem', borderRadius: 16, background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icons.Heart size={28} color="white" />
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Welcome back to <span className="text-gradient">Resilience</span></h1>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginTop: '0.25rem' }}>Your calm corner is waiting.</p>
        </div>

        {error && (
          <div className="badge-error animate-fade-in" style={{ padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem', display: 'block' }}>
            {error}
          </div>
        )}

        <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', background: 'hsl(var(--success) / 0.1)', border: '1px solid hsl(var(--success) / 0.3)', marginBottom: '1.5rem', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
          <Icons.Shield size={16} style={{ color: 'hsl(var(--success))', flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: '0.82rem', color: 'hsl(var(--text-primary))', lineHeight: 1.4 }}>Your data is very safe with us. All connections are encrypted and your information is protected.</p>
        </div>

        <label style={labelStyle}>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="judge" autoComplete="username" required style={{ marginBottom: '1rem' }} />

        <label style={labelStyle}>Password</label>
        <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Judge@2026" autoComplete="current-password" required style={{ marginBottom: '1.25rem' }} />

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch' }}>
          <button type="submit" className="btn-primary" disabled={submitting || !username.trim() || !password} style={{ flex: 1, padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            {submitting ? <LoadingSpinner size={16} color="white" /> : <Icons.ArrowRight size={18} />}
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
          <DemoCredentialsInfo />
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.88rem', color: 'hsl(var(--text-secondary))' }}>
          New here?{' '}
          <button type="button" onClick={onGoSignup} style={{ background: 'none', color: 'hsl(var(--primary))', fontWeight: 600, padding: 0 }}>
            Create an account
          </button>
        </p>
      </form>
    </AuthShell>
  );
};

export const AuthShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', background: 'radial-gradient(900px circle at 50% 0%, hsl(var(--primary) / 0.10), transparent 60%)' }}>
    {children}
  </div>
);

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 600,
  color: 'hsl(var(--text-secondary))',
  marginBottom: '0.4rem',
};

export default LoginPage;

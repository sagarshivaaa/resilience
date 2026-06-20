import React, { useState } from 'react';
import { ApiError } from '../services/api';
import type { SignupRequest } from '../services/api';
import { AuthShell } from './LoginPage';
import AvatarPicker from '../components/AvatarPicker';
import LoadingSpinner from '../components/LoadingSpinner';
import { EXAM_TARGETS, INDIAN_REGIONS } from '../constants';
import * as Icons from '../components/Icons';

interface SignupPageProps {
  onSignup: (body: SignupRequest) => Promise<unknown>;
  onGoLogin: () => void;
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 600,
  color: 'hsl(var(--text-secondary))',
  marginBottom: '0.4rem',
};

export const SignupPage: React.FC<SignupPageProps> = ({ onSignup, onGoLogin }) => {
  const [form, setForm] = useState({
    username: '',
    password: '',
    display_name: '',
    avatar: 'avatar-1',
    age: '',
    exam_target: 'NEET',
    region: 'Delhi',
    phone_number: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!form.display_name.trim()) {
      setError('Please tell us your name.');
      return;
    }

    setSubmitting(true);
    try {
      const body: SignupRequest = {
        username: form.username.trim(),
        password: form.password,
        display_name: form.display_name.trim(),
        avatar: form.avatar,
        age: form.age ? Number(form.age) : null,
        exam_target: form.exam_target,
        region: form.region,
        phone_number: form.phone_number.trim() || null,
        emergency_contact_name: form.emergency_contact_name.trim() || null,
        emergency_contact_phone: form.emergency_contact_phone.trim() || null,
      };
      await onSignup(body);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <form onSubmit={submit} className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: 540, padding: '2rem', margin: '2rem 0' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Start your <span className="text-gradient">Resilience</span> journey</h1>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginTop: '0.25rem' }}>Takes under a minute. You can skip anything optional.</p>
        </div>

        {error && (
          <div className="badge-error animate-fade-in" style={{ padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem', display: 'block' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={labelStyle}>Username</label>
            <input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="Choose a username" autoComplete="username" required />
          </div>
          <div>
            <label style={labelStyle}>Password <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 400 }}>(min 8 chars)</span></label>
            <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="••••••••" autoComplete="new-password" required />
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <label style={labelStyle}>Display name</label>
          <input value={form.display_name} onChange={(e) => set('display_name', e.target.value)} placeholder="What should we call you?" required />
        </div>

        <div style={{ marginTop: '1rem' }}>
          <label style={labelStyle}>Pick an avatar</label>
          <AvatarPicker value={form.avatar} onChange={(k) => set('avatar', k)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <label style={labelStyle}>Age <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 400 }}>(optional)</span></label>
            <input type="number" min={10} max={100} value={form.age} onChange={(e) => set('age', e.target.value)} placeholder="18" />
          </div>
          <div>
            <label style={labelStyle}>Exam target</label>
            <select value={form.exam_target} onChange={(e) => set('exam_target', e.target.value)}>
              {EXAM_TARGETS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Region</label>
            <select value={form.region} onChange={(e) => set('region', e.target.value)}>
              {INDIAN_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <label style={labelStyle}>Your phone number <span style={{ color: 'hsl(var(--text-muted))', fontWeight: 400 }}>(optional)</span></label>
          <input value={form.phone_number} onChange={(e) => set('phone_number', e.target.value)} placeholder="For your own quick-dial shortcut" />
        </div>

        <div style={{ marginTop: '1.25rem', padding: '1rem', border: '1px dashed hsl(var(--border-color))', borderRadius: 'var(--radius-md)' }}>
          <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--text-secondary))', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Icons.Shield size={15} style={{ color: 'hsl(var(--primary))' }} /> Emergency contact <span style={{ fontWeight: 400, color: 'hsl(var(--text-muted))' }}>— optional, skippable</span>
          </p>
          <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', marginBottom: '0.75rem' }}>A trusted person we can surface in the Emergency screen. Never used for login or messages.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input value={form.emergency_contact_name} onChange={(e) => set('emergency_contact_name', e.target.value)} placeholder="Contact name" />
            <input value={form.emergency_contact_phone} onChange={(e) => set('emergency_contact_phone', e.target.value)} placeholder="Contact phone" />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%', marginTop: '1.5rem', padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          {submitting ? <LoadingSpinner size={16} color="white" /> : <Icons.ArrowRight size={18} />}
          {submitting ? 'Creating your account…' : 'Create account'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.88rem', color: 'hsl(var(--text-secondary))' }}>
          Already have an account?{' '}
          <button type="button" onClick={onGoLogin} style={{ background: 'none', color: 'hsl(var(--primary))', fontWeight: 600, padding: 0 }}>
            Sign in
          </button>
        </p>
      </form>
    </AuthShell>
  );
};

export default SignupPage;

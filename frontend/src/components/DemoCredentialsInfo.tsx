import React, { useEffect, useRef, useState } from 'react';
import * as Icons from './Icons';

const CREDS = { username: 'judge', password: 'Judge@2026' };

/** Small "i" button next to the login submit; click-to-copy demo creds. */
export const DemoCredentialsInfo: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const copy = async (field: 'username' | 'password') => {
    try {
      await navigator.clipboard.writeText(CREDS[field]);
      setCopied(field);
      setTimeout(() => setCopied((c) => (c === field ? null : c)), 1500);
    } catch {
      /* clipboard blocked — judges can still read the value */
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Demo credentials for judges"
        aria-label="Show demo credentials"
        className="btn-secondary"
        style={{ width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
      >
        <Icons.Info size={20} />
      </button>

      {open && (
        <div
          className="glass-panel animate-scale-in"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 10px)',
            right: 0,
            width: 250,
            padding: '1rem',
            zIndex: 50,
          }}
        >
          <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'hsl(var(--primary))', marginBottom: '0.5rem' }}>
            Judge demo login
          </p>
          {(['username', 'password'] as const).map((field) => (
            <button
              key={field}
              type="button"
              onClick={() => copy(field)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.5rem 0.65rem',
                marginBottom: field === 'username' ? '0.4rem' : 0,
                background: 'hsl(var(--bg-tertiary))',
                border: '1px solid hsl(var(--border-color))',
                borderRadius: 'var(--radius-sm)',
                color: 'hsl(var(--text-primary))',
                fontFamily: 'var(--font-body)',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}>
                <span style={{ fontSize: '0.65rem', color: 'hsl(var(--text-muted))', textTransform: 'capitalize' }}>{field}</span>
                <code style={{ fontSize: '0.85rem', color: 'hsl(var(--text-primary))' }}>{CREDS[field]}</code>
              </span>
              <span style={{ color: copied === field ? 'hsl(var(--success))' : 'hsl(var(--text-muted))', display: 'flex' }}>
                {copied === field ? <Icons.Check size={16} /> : <Icons.Copy size={16} />}
              </span>
            </button>
          ))}
          <p style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))', marginTop: '0.5rem' }}>Click a field to copy.</p>
        </div>
      )}
    </div>
  );
};

export default DemoCredentialsInfo;

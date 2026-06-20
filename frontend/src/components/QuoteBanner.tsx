import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Quote } from '../services/api';
import * as Icons from './Icons';
import Skeleton from './Skeleton';

/** Auto-rotating motivational banner cycling through getQuotes(). */
export const QuoteBanner: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getQuotes()
      .then((q) => active && setQuotes(q))
      .catch(() => active && setQuotes([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (quotes.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % quotes.length), 7000);
    return () => clearInterval(t);
  }, [quotes]);

  if (loading) {
    return (
      <div className="glass-panel" style={{ padding: '1.25rem 1.5rem' }}>
        <Skeleton height={14} width="70%" style={{ marginBottom: 8 }} />
        <Skeleton height={12} width="30%" />
      </div>
    );
  }

  if (quotes.length === 0) return null;
  const q = quotes[idx];

  return (
    <div
      className="glass-panel"
      style={{
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        background: 'linear-gradient(120deg, hsl(var(--primary) / 0.08), hsl(var(--secondary) / 0.06))',
      }}
    >
      <span style={{ color: 'hsl(var(--primary))', flexShrink: 0 }}>
        <Icons.Sparkles size={22} />
      </span>
      <div key={q.id} className="animate-fade-in" style={{ minWidth: 0 }}>
        <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'hsl(var(--text-primary))', fontStyle: 'italic' }}>
          "{q.text}"
        </p>
        {q.author && (
          <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '0.25rem' }}>— {q.author}</p>
        )}
      </div>
    </div>
  );
};

export default QuoteBanner;

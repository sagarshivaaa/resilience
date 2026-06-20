import React from 'react';

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  accent?: string; // an hsl(...) string or var reference
  hint?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent = 'hsl(var(--primary))', hint }) => (
  <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'hsl(var(--text-secondary))', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </span>
      {icon && (
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 34,
            height: 34,
            borderRadius: 'var(--radius-sm)',
            background: 'hsl(var(--primary) / 0.12)',
            color: accent,
          }}
        >
          {icon}
        </span>
      )}
    </div>
    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 800, color: 'hsl(var(--text-primary))', lineHeight: 1.1 }}>
      {value}
    </span>
    {hint && <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>{hint}</span>}
  </div>
);

export default StatCard;

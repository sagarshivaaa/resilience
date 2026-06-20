import React from 'react';
import type { Intervention } from '../services/api';
import * as Icons from './Icons';
import LoadingSpinner from './LoadingSpinner';

interface InterventionCardProps {
  intervention: Intervention;
  onStart?: (intervention: Intervention) => void;
  starting?: boolean;
  disabled?: boolean;
}

const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  mindfulness: { label: 'Mindfulness', icon: <Icons.Wind size={14} />, color: 'hsl(var(--primary))' },
  exercise: { label: 'Exercise', icon: <Icons.Activity size={14} />, color: 'hsl(var(--success))' },
  social: { label: 'Social', icon: <Icons.Users size={14} />, color: 'hsl(var(--secondary))' },
  academic_break: { label: 'Study Break', icon: <Icons.Coffee size={14} />, color: 'hsl(var(--warning))' },
  games: { label: 'Game', icon: <Icons.Sparkles size={14} />, color: 'hsl(var(--warning))' },
};

export const InterventionCard: React.FC<InterventionCardProps> = ({ intervention, onStart, starting, disabled }) => {
  const meta = CATEGORY_META[intervention.category] ?? {
    label: intervention.category,
    icon: <Icons.Sparkles size={14} />,
    color: 'hsl(var(--primary))',
  };

  return (
    <div className="glass-panel" style={{ padding: '1.1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <span
          className="badge"
          style={{ background: 'transparent', color: meta.color, border: `1px solid ${meta.color}`, padding: '0.2rem 0.6rem' }}
        >
          {meta.icon}
          {meta.label}
        </span>
        <span style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Icons.Activity size={13} /> {intervention.duration_minutes} min
        </span>
      </div>
      <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{intervention.name}</h4>
      <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', lineHeight: 1.5 }}>{intervention.description}</p>
      {onStart && (
        intervention.category === 'games' ? (
          <a
            href={intervention.instructions}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ marginTop: '0.25rem', padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', textDecoration: 'none' }}
          >
            <Icons.ArrowRight size={16} />
            Play
          </a>
        ) : (
          <button
            onClick={() => onStart(intervention)}
            className="btn-primary"
            disabled={starting || disabled}
            style={{ marginTop: '0.25rem', padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', opacity: disabled ? 0.6 : 1 }}
          >
            {starting ? <LoadingSpinner size={15} color="white" /> : <Icons.ArrowRight size={16} />}
            {starting ? 'Starting…' : 'Start'}
          </button>
        )
      )}
    </div>
  );
};

export default InterventionCard;

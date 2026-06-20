import React from 'react';
import * as Icons from './Icons';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}

/** Explicit, retry-able error placeholder shown where a skeleton used to be. */
export const ErrorState: React.FC<ErrorStateProps> = ({ message = "Couldn't load your data.", onRetry, compact }) => (
  <div
    style={{
      padding: compact ? '1rem' : '2rem 1.5rem',
      textAlign: 'center',
      border: '1px dashed hsl(var(--error) / 0.4)',
      background: 'hsl(var(--error) / 0.06)',
      borderRadius: 'var(--radius-md)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.75rem',
      color: 'hsl(var(--text-secondary))',
    }}
  >
    <p style={{ fontSize: '0.9rem' }}>{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="btn-secondary"
        style={{ padding: '0.5rem 1rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
      >
        <Icons.Refresh size={15} /> Retry
      </button>
    )}
  </div>
);

export default ErrorState;

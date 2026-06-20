import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message, action }) => (
  <div
    style={{
      padding: '2.5rem 1.5rem',
      textAlign: 'center',
      border: '1px dashed hsl(var(--border-color))',
      borderRadius: 'var(--radius-md)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.5rem',
      color: 'hsl(var(--text-muted))',
    }}
  >
    {icon && <div style={{ opacity: 0.6, marginBottom: '0.25rem' }}>{icon}</div>}
    <p style={{ fontWeight: 600, color: 'hsl(var(--text-secondary))' }}>{title}</p>
    {message && <p style={{ fontSize: '0.85rem', maxWidth: 360 }}>{message}</p>}
    {action && <div style={{ marginTop: '0.75rem' }}>{action}</div>}
  </div>
);

export default EmptyState;
